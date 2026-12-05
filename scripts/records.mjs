import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {reportSkeleton} from './report-skeleton.mjs';
export function canonical(value) {
 if(value===null||typeof value==='boolean'||typeof value==='string')return JSON.stringify(value);
 if(typeof value==='number'&&Number.isFinite(value))return JSON.stringify(value);
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value&&typeof value==='object'&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null))return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
 throw Error('Unsupported canonical JSON value');
}
export const fingerprint=value=>createHash('sha256').update(canonical(value),'utf8').digest('hex');
const setFields={scope:['targets','environments'],permissions:['resources','operations','allowance_ids'],configuration:[]};
export function normalizeForFingerprint(kind,value){
 if(!Object.hasOwn(setFields,kind)||!value||Array.isArray(value)||typeof value!=='object')throw Error('Invalid fingerprint kind or record');
 const copy={...value};
 for(const field of setFields[kind])if(Object.hasOwn(copy,field)){
   if(!Array.isArray(copy[field]))throw Error('Expected set array');
   copy[field]=[...new Map(copy[field].map(item=>[canonical(item),item])).entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,item])=>item);
 }
 return copy;
}
export const recordFingerprint=(kind,value)=>fingerprint(normalizeForFingerprint(kind,value));
export function findingKey({kind,unitIds,requirementIds,rootCauseCode}){
 const normalize=values=>[...new Set(values.map(v=>String(v).normalize('NFC').trim()))].sort();
 return fingerprint({kind,unitIds:normalize(unitIds),requirementIds:normalize(requirementIds),rootCauseCode:String(rootCauseCode).normalize('NFC').trim()});
}
const statuses=['Pass','Fail','Blocked','Not Run','N/A'];
export function reconcile({inventory,tests,evidence,findings,suggestions=[],stages=[],history=[],unchecked=[]}) {
 const errors=[];
 const indexed=(name,rows)=>{const m=new Map();for(const r of rows){if(!r.id||m.has(r.id))errors.push(name+' duplicate/missing ID: '+r.id);m.set(r.id,r)}return m};
 const u=indexed('inventory',inventory),t=indexed('tests',tests),e=indexed('evidence',evidence),f=indexed('findings',findings),s=indexed('suggestions',suggestions);
 const counts=Object.fromEntries(statuses.map(k=>[k,0])); const categories=Object.create(null),coveredUnits=new Set();
 for(const row of tests){
  if(!statuses.includes(row.status)){errors.push('invalid test status '+row.id);continue}
  counts[row.status]++;if(!row.category)errors.push('missing category '+row.id);
  const cat=categories[row.category]??=Object.fromEntries(statuses.map(k=>[k,0]));cat[row.status]++;
  for(const id of row.unit_ids??[])if(!u.has(id))errors.push('unknown unit '+id);else coveredUnits.add(id);
  if(['Pass','Fail'].includes(row.status)&&!row.evidence_ids?.length)errors.push('missing execution evidence '+row.id);
  if(['Blocked','Not Run','N/A'].includes(row.status)&&!row.reason)errors.push('missing reason '+row.id);
  for(const id of row.evidence_ids??[]){const ev=e.get(id);if(!ev||!(ev.test_id===row.id||ev.shared_test_ids?.includes(row.id))||ev.baseline!==row.baseline)errors.push('invalid evidence binding '+id)}
  if(row.status==='Fail'&&!findings.some(x=>x.test_ids?.includes(row.id)))errors.push('Fail must map to at least one finding '+row.id);
 }
 for(const id of u.keys())if(!coveredUnits.has(id))errors.push('unmapped inventory unit '+id);
 for(const row of evidence)if(!t.has(row.test_id)||row.shared_test_ids?.some(id=>!t.has(id)))errors.push('orphan evidence '+row.id);
 for(const row of findings){
  for(const id of row.affected_units??[])if(!u.has(id))errors.push('unknown finding unit '+id);
  const related=(row.test_ids??[]).map(id=>t.get(id));
  if(related.some(x=>!x))errors.push('unknown finding test '+row.id);
  for(const id of row.evidence_ids??[]){
   const ev=e.get(id);
   if(!ev||!related.some(test=>test&&(ev.test_id===test.id||ev.shared_test_ids?.includes(test.id))&&ev.baseline===test.baseline))errors.push('invalid finding evidence binding '+id);
  }
  if(row.status==='Verified-Closed'){
   const closure=(row.closure_test_ids??[]).map(id=>t.get(id));
   if(!row.closure_baseline||!closure.length||closure.some(test=>!test||test.status!=='Pass'||test.baseline!==row.closure_baseline||!test.evidence_ids?.length))errors.push('unverified closure '+row.id);
  }
  if(s.has(row.id))errors.push('suggestion collision '+row.id);
 }
 for(const row of suggestions)for(const id of row.evidence_ids??[])if(!e.has(id))errors.push('unknown suggestion evidence '+id);
 const roadmap=stages.flatMap(x=>x.ids??[]), archive=history.flatMap(x=>x.ids??[]);
 const launch=findings.filter(x=>x.severity!=='P4').map(x=>x.id);
 const all=[...roadmap,...archive];
 const held=new Set(['Verified-Closed','Deferred','Accepted Risk','Owner Decision','Blocked']);
 if(new Set(all).size!==all.length||all.length!==launch.length||launch.some(id=>!all.includes(id)))errors.push('roadmap mismatch');
 if(roadmap.some(id=>held.has(f.get(id)?.status))||archive.some(id=>!held.has(f.get(id)?.status)))errors.push('active/history status mismatch');
 if(new Set(unchecked).size!==unchecked.length)errors.push('duplicate unchecked obligation');
 const required=counts.Pass+counts.Fail+counts.Blocked+counts['Not Run'],executed=counts.Pass+counts.Fail;
 return {errors,counts,categories,required,total:required+counts['N/A'],executed,coverage:required?Number((100*executed/required).toFixed(1)):null,unchecked:unchecked.length,findings:f.size,suggestions:s.size};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [mode,file]=process.argv.slice(2);if(!file||!['fingerprint','reconcile','report','scope-fingerprint','permissions-fingerprint','configuration-fingerprint'].includes(mode))throw Error('Usage: node scripts/records.mjs fingerprint|scope-fingerprint|permissions-fingerprint|configuration-fingerprint|reconcile|report private-file.json');
 const x=JSON.parse(fs.readFileSync(file,'utf8'));const result=mode==='fingerprint'?fingerprint(x):mode.endsWith('-fingerprint')?recordFingerprint(mode.replace('-fingerprint',''),x):reconcile(x);
 if(mode==='report'&&!result.errors.length)console.log(reportSkeleton(x,result));else console.log(JSON.stringify(result,null,2));
 if(result.errors?.length)process.exitCode=1;
}
