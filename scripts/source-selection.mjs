// Pure decision helper for trusted metadata-only source discovery.
// No network, filesystem, subprocess, credential or project-content access.
// The host must actually perform and verify the probes; this is not an access grant.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const oid=x=>typeof x==='string'&&/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(x);
const fail=()=>{throw Error('Source selection rejected');};
const statuses=new Set(['VERIFIED','BLOCKED','UNVERIFIED','NOT_APPLICABLE']);
const kinds=new Set(['authority','checkout','local-source']);
const same=(a,b)=>a.revision===b.revision&&a.tree===b.tree;
export function resolveSource(input){
 if(!input||!id(input.project)||!id(input.round)||!['current','explicit-local','non-source'].includes(input.intent)||
    !Array.isArray(input.candidateIds)||!Array.isArray(input.probes)||input.candidateIds.some(x=>!id(x))||
    new Set(input.candidateIds).size!==input.candidateIds.length)fail();
 const rows=new Map();
 for(const r of input.probes){
   if(!r||!id(r.id)||rows.has(r.id)||!input.candidateIds.includes(r.id)||r.project!==input.project||
      r.round!==input.round||!kinds.has(r.kind)||!statuses.has(r.outcome)||!id(r.evidenceRef))fail();
   if(r.outcome==='VERIFIED'){
     if(!id(r.identity)||!id(r.ref)||(r.kind!=='authority'&&typeof r.dirty!=='boolean'))fail();
     if(!(oid(r.revision)&&oid(r.tree))&&!(r.kind==='local-source'&&r.revision===null&&r.tree===null))fail();
   }
   rows.set(r.id,r);
 }
 if(rows.size!==input.candidateIds.length)fail();
 const base={project:input.project,round:input.round,intent:input.intent,selected:null,baseline:null,dispositions:[]};
 const result=(status,extra={})=>({...base,status,...extra});
 if(input.intent==='non-source'){
   if(rows.size||!id(input.nonSourceEvidenceRef))fail();
   return result('NOT_APPLICABLE');
 }
 if(!id(input.identity)||!id(input.ref))fail();
 const verified=[...rows.values()].filter(r=>r.outcome==='VERIFIED');
 const matching=verified.filter(r=>r.identity===input.identity&&r.ref===input.ref);
 const dispositions=[...rows.values()].map(r=>({id:r.id,status:r.outcome==='VERIFIED'?
   (r.identity!==input.identity?'WRONG_IDENTITY':r.ref!==input.ref?'WRONG_REF':'VERIFIED_METADATA'):r.outcome}));
 const set=(r,status)=>{dispositions.find(x=>x.id===r.id).status=status;};
 const chosen=(row,status)=>result(status,{selected:row.id,baseline:{identity:row.identity,ref:row.ref,revision:row.revision,tree:row.tree},dispositions});
 if(input.intent==='explicit-local'){
   // A local working tree/historical revision must be explicitly selected by
   // the owner, not silently substituted for a current repository audit.
   if(!id(input.explicitCandidate)||!id(input.ownerSelectionRef))fail();
   const row=matching.find(r=>r.id===input.explicitCandidate&&r.kind!=='authority');
   if(!row)return result('LOCAL_TARGET_UNVERIFIED',{dispositions});
   if(row.dirty||!row.revision){set(row,'LOCAL_FREEZE_REQUIRED');return result('LOCAL_FREEZE_REQUIRED',{selected:row.id,localTarget:{identity:row.identity,ref:row.ref},dispositions});}
   set(row,'EXPLICIT_LOCAL_BASELINE');
   return chosen(row,'EXPLICIT_LOCAL');
 }
 const authority=matching.filter(r=>r.kind==='authority');
 if(!authority.length){
   for(const r of matching)if(r.kind!=='authority')set(r,'FRESHNESS_UNVERIFIED');
   return result('AUTHORITY_UNVERIFIED',{dispositions});
 }
 if(!authority.every(r=>same(r,authority[0])))return result('AUTHORITY_CONFLICT',{dispositions});
 const current=authority[0];
 for(const r of authority)set(r,'CURRENT_AUTHORITY');
 const local=verified.filter(r=>r.kind!=='authority'&&r.identity===input.identity);
 for(const r of local){
   if(r.dirty)set(r,'DIRTY_CHECKOUT');
   else if(r.ref!==input.ref)set(r,'WRONG_REF');
   else if(!same(r,current))set(r,r.tree===current.tree?'SAME_TREE_DIFFERENT_REVISION':'STALE_OR_DIVERGENT');
   else set(r,'CURRENT_CLEAN_CHECKOUT');
 }
 // Prefer an exact current clean checkout for preparation when available.
 // Otherwise obtain the authoritative revision in a NEW private workspace.
 // Metadata verification does not establish secure source-read or clone access.
 const exact=local.find(r=>r.ref===input.ref&&!r.dirty&&same(r,current));
 return chosen(exact??current,exact?'CURRENT_LOCAL':'FETCH_PINNED_AUTHORITY');
}
export function sourceBindingMatches(decision,binding){
 return !!decision?.baseline&&['CURRENT_LOCAL','FETCH_PINNED_AUTHORITY','EXPLICIT_LOCAL'].includes(decision.status)&&
   !!binding&&binding.candidate===decision.selected&&binding.revision===decision.baseline.revision&&binding.tree===decision.baseline.tree;
}


// Only an explicitly selected local target may be frozen by approved setup.
// No source route is verified by this pending state; the host must re-probe.
export function sourceSetupBindingMatches(decision,binding){
 if(sourceBindingMatches(decision,binding))return true;
 return decision?.status==='LOCAL_FREEZE_REQUIRED'&&binding?.purpose==='freeze-local'&&
   binding.candidate===decision.selected&&binding.identity===decision.localTarget.identity&&binding.ref===decision.localTarget.ref;
}
