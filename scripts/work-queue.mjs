// Build a complete, baseline-bound queue from independently verified sanitized
// inventory. No project paths or source text in the queue. No authority grant.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {freezePlan,continuationDecision} from './audit-runner.mjs';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const fail=()=>{throw Error('Invalid or unreconciled work queue');};
const read=name=>JSON.parse(readFileSync(new URL('../references/'+name,import.meta.url),'utf8'));
const sections=read('checklist.json'), controls=read('control-checklist.json');
const ids=xs=>Array.isArray(xs)&&xs.every(id)&&new Set(xs).size===xs.length;
const sorted=xs=>[...xs].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
export function buildQueue(input) {
  if (!input||!id(input.inventoryEvidenceRef)||!hex(input.treeDigest)||
      !Number.isSafeInteger(input.trackedFileCount)||input.trackedFileCount<1||
      !Array.isArray(input.files)||input.files.length!==input.trackedFileCount||
      !Array.isArray(input.tests)||!input.tests.length||!Array.isArray(input.requirements)||
      !input.requirements.length||!id(input.requirementEvidenceRef)) fail();
  const files=sorted(input.files.map(f=>{
    if(!f||!id(f.id)||!hex(f.contentDigest)||!['TEXT','NON_TEXT','WITHHELD'].includes(f.kind)||
      !Number.isSafeInteger(f.lines)||f.lines<0||
      (f.kind!=='TEXT'&&f.lines!==0))fail();
    return {id:f.id,kind:f.kind,lines:f.lines,contentDigest:f.contentDigest};
  }));
  if(!ids(files.map(f=>f.id)))fail();
  const requirements=sorted(input.requirements.map(r=>{
    if(!r||!id(r.id)||!hex(r.binding)||!['REQUIRED','N/A'].includes(r.applicability)||
      (r.applicability==='N/A'&&!id(r.applicabilityRef)))fail();
    return {id:r.id,binding:r.binding,applicability:r.applicability,
      ...(r.applicability==='N/A'?{applicabilityRef:r.applicabilityRef}:{})};
  }));
  if(!ids(requirements.map(r=>r.id)))fail();
  const requirementIds=new Set(requirements.filter(r=>r.applicability==='REQUIRED').map(r=>r.id));
  const mapped=new Set();
  const tests=sorted(input.tests.map(t=>{
    if(!t||!id(t.id)||!hex(t.binding)||!ids(t.requirementIds)||!t.requirementIds.length||
      t.requirementIds.some(x=>!requirementIds.has(x)))fail();
    for(const x of t.requirementIds)mapped.add(x);
    return {id:t.id,binding:t.binding,requirementIds:[...t.requirementIds].sort()};
  }));
  if(!ids(tests.map(t=>t.id))||mapped.size!==requirementIds.size)fail();
  const items=[], locators=[];
  function add(kind,locator){
    // Full SHA-256 avoids collisions and keeps potentially sensitive paths out of records.
    const binding=sha({baseline:input.baseline,skillRevision:input.skillRevision,kind,locator});
    const item={id:kind+'-'+binding,kind,binding};
    items.push(item);locators.push({id:item.id,...locator});
  }
  // Every canonical section and governing block, never a model-supplied subset.
  if(sections.length!==164||!ids(sections.map(x=>x.id))||!ids(controls.map(x=>x.id)))fail();
  for(const r of sections)add('SECTION',{ref:r.id,sourceDigest:r.sha256,start:r.start,end:r.end});
  for(const r of controls)add('CONTROL',{ref:r.id,sourceDigest:r.sha256,start:r.start,end:r.end});
  // Full contiguous line partition, including empty and nontext files.
  for(const f of files){
    if(f.kind==='TEXT'&&f.lines>0){
      for(let start=1;start<=f.lines;start+=200)add('FILE',{ref:f.id,contentDigest:f.contentDigest,kind:f.kind,start,end:Math.min(f.lines,start+199)});
    }else add('FILE',{ref:f.id,contentDigest:f.contentDigest,kind:f.kind,start:0,end:0});
  }
  for(const t of tests)add('TEST',{ref:t.id,testBinding:t.binding,requirements:t.requirementIds});
  const metadata={project:input.project,baseline:input.baseline,skillRevision:input.skillRevision,
    scopeFingerprint:input.scopeFingerprint,permissionFingerprint:input.permissionFingerprint,configFingerprint:input.configFingerprint};
  const inventory={treeDigest:input.treeDigest,trackedFileCount:input.trackedFileCount,inventoryEvidenceRef:input.inventoryEvidenceRef,
    requirementEvidenceRef:input.requirementEvidenceRef,files,requirements,tests};
  const plan=freezePlan({...metadata,items});
  return {formatVersion:1,metadata,inventory,plan,locators,queueDigest:sha({metadata,inventory,plan,locators})};
}
export function verifyQueue(queue){
  if(!queue||queue.formatVersion!==1)fail();
  const built=buildQueue({...queue.metadata,...queue.inventory});
  if(JSON.stringify(built)!==JSON.stringify(queue))fail();
  return built;
}
// Report exact independently queued unit counts, not agent-selected percentages.
export function queueProgress(queue,receipts){
  const q=verifyQueue(queue);
  const decision=continuationDecision(q.plan,receipts);
  const byId=new Map(receipts.map(r=>[r.id,r.status]));
  const count=kind=>{
    const items=q.plan.items.filter(i=>i.kind===kind);
    return {total:items.length,done:items.filter(i=>byId.get(i.id)==='DONE').length,
      blocked:items.filter(i=>byId.get(i.id)==='BLOCKED').length,na:items.filter(i=>byId.get(i.id)==='N/A').length,
      pending:items.filter(i=>!byId.has(i.id)).length};
  };
  const locatorMap=new Map(q.locators.map(l=>[l.id,l]));
  const fileRanges=new Map();
  for(const i of q.plan.items.filter(i=>i.kind==='FILE')){
    const l=locatorMap.get(i.id);
    const a=fileRanges.get(l.ref)??[];a.push(byId.get(i.id));fileRanges.set(l.ref,a);
  }
  const fullyReviewed=[...fileRanges.values()].filter(x=>x.every(s=>s==='DONE')).length;
  const nextItem=q.plan.items.find(i=>i.id===decision.nextId);
  const stage=nextItem?(nextItem.kind==='TEST'?'VERIFICATION':'REVIEW'):'RECONCILIATION';
  return {stage,files:{total:q.inventory.trackedFileCount,fullyReviewed},ranges:count('FILE'),sections:count('SECTION'),
    controls:count('CONTROL'),tests:count('TEST'),next:q.locators.find(l=>l.id===decision.nextId)??null};
}


// Sanitized stdin only. Build a queue or display its exact coverage cursor;
// the caller must still independently verify inventory and requirement evidence.
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const mode=process.argv[2];
    if(process.argv.length!==3||!['build','status'].includes(mode))fail();
    const chunks=[];let bytes=0;
    for await(const chunk of process.stdin){bytes+=chunk.length;if(bytes>64*1024*1024)fail();chunks.push(chunk);}
    const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    console.log(JSON.stringify(mode==='build'?buildQueue(input):queueProgress(input.queue,input.receipts)));
  }catch{console.error('Queue operation rejected: invalid or unreconciled input.');process.exitCode=1;}
}
