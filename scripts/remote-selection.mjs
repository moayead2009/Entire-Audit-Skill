// Pure metadata reconciliation. No filesystem, network, SSH execution, credential
// handling or permission grants. Use only inside a trusted, scoped local probe.
import {isIP} from 'node:net';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const fail=()=>{throw Error('Remote environment metadata rejected');};
const profile=/^[a-z0-9][a-z0-9._-]{0,127}$/i;
// Match only basenames of explicitly selected project aliases. A name match
// supplies a discovery candidate, not authorization or proof of ownership.
export function projectTrustProfiles(names,aliases){
 if(!Array.isArray(names)||names.length>10000||!Array.isArray(aliases)||!aliases.length||aliases.some(a=>!profile.test(a)))fail();
 return [...new Set(names.filter(n=>typeof n==='string'&&profile.test(n)&&aliases.some(a=>{
   const stem=a.toLowerCase(),name=n.toLowerCase();
   return (name.startsWith(stem+'_')||name.startsWith(stem+'-')||name.startsWith(stem+'.'))&&/(?:^|[_.-])known_hosts(?:$|[_.-])/.test(name);
 })))].sort();
}
function endpoint(value){
 let host=value,port=22;
 const bracket=/^\[([^\]]+)\]:(\d{1,5})$/.exec(value);
 if(bracket){host=bracket[1];port=Number(bracket[2]);}
 if(port<1||port>65535||host.length>253||(!isIP(host)&&!host.split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s))))return null;
 if(!isIP(host)&&/^[0-9.]+$/.test(host))return null;
 return {host:host.toLowerCase(),port};
}
// Parse the host field ONLY, never emit keys/comments. The caller must
// authorize the exact project-associated trust file. Hashed/wildcard/marked
// entries are not guessed; use the native verifier for known candidates.
export function knownHostCandidates(text){
 if(typeof text!=='string'||text.length>1048576)fail();
 const rows=[],seen=new Set();let unresolved=0;
 for(const line of text.split(/\r?\n/)){
   const s=line.trim();if(!s||s.startsWith('#'))continue;
   const fields=s.split(/\s+/);
   if(fields.length<3||fields[0].startsWith('@')||fields[0].startsWith('|')){unresolved++;continue;}
   for(const value of fields[0].split(',')){
     const ep=endpoint(value);
     if(!ep){unresolved++;continue;}
     const key=JSON.stringify(ep);if(!seen.has(key)){seen.add(key);rows.push(ep);}
     if(rows.length>512)fail();
   }
 }
 return {candidates:rows,unresolved};
}
const outcomes=new Set(['VERIFIED','BLOCKED','UNVERIFIED','NOT_APPLICABLE']);
const stages=new Set(['CURRENT','HISTORICAL','RESCUE','UNKNOWN']);
// Host/role identity must come from independently verified deployment or
// resource authority, never filename, SSH authentication, timestamp, or path
// existence alone. Restricted access is a separate capability gate.
export function resolveRemoteEnvironment(input){
 if(!input||!id(input.project)||!id(input.round)||!id(input.environment)||!Array.isArray(input.candidateIds)||!Array.isArray(input.probes)||input.candidateIds.some(x=>!id(x))||new Set(input.candidateIds).size!==input.candidateIds.length)fail();
 const rows=new Map();
 for(const row of input.probes){
   if(!row||!id(row.id)||rows.has(row.id)||!input.candidateIds.includes(row.id)||row.project!==input.project||row.round!==input.round||!outcomes.has(row.outcome)||!id(row.evidenceRef))fail();
   if(row.outcome==='VERIFIED'&&(!id(row.resource)||!id(row.environment)||!stages.has(row.role)||typeof row.strictTrust!=='boolean'||typeof row.authenticated!=='boolean'||typeof row.projectMatch!=='boolean'||typeof row.authorityMatch!=='boolean'||(row.authorityMatch&&!id(row.authorityEvidenceRef))))fail();
   rows.set(row.id,row);
 }
 if(rows.size!==input.candidateIds.length)fail();
 const dispositions=[...rows.values()].map(r=>{
   let status=r.outcome;
   if(status==='VERIFIED'){
     if(!r.strictTrust)status='TRUST_UNVERIFIED';
     else if(!r.authenticated)status='AUTHENTICATION_UNVERIFIED';
     else if(!r.projectMatch)status='PROJECT_UNVERIFIED';
     else if(r.environment!==input.environment||r.role==='HISTORICAL'||r.role==='RESCUE')status='WRONG_ENVIRONMENT';
     else if(r.role!=='CURRENT'||!r.authorityMatch)status='AUTHORITY_UNVERIFIED';
     else status='CURRENT_IDENTITY_VERIFIED';
   }
   return {id:r.id,status};
 });
 const eligible=dispositions.filter(r=>r.status==='CURRENT_IDENTITY_VERIFIED').map(r=>rows.get(r.id));
 const identities=[...new Set(eligible.map(r=>r.resource))];
 const status=identities.length>1?'CONFLICT':identities.length===1?'CURRENT_IDENTITY_VERIFIED':'UNRESOLVED';
 return {project:input.project,round:input.round,environment:input.environment,status,resource:identities.length===1?identities[0]:null,eligible:identities.length===1?eligible.map(r=>r.id):[],dispositions};
}
export function remoteBindingMatches(decision,binding){
 return decision?.status==='CURRENT_IDENTITY_VERIFIED'&&!!binding&&binding.environment===decision.environment&&binding.resource===decision.resource&&decision.eligible.includes(binding.candidate);
}
