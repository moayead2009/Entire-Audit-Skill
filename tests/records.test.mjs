import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fingerprint,canonical,reconcile} from '../scripts/records.mjs';
const fixture=()=>JSON.parse(fs.readFileSync(new URL('./record-fixture.json',import.meta.url)));
test('canonical fingerprints stable across object key order; drift detected',()=>{
 assert.equal(canonical({z:[2,1],a:{d:true,c:null}}),'{"a":{"c":null,"d":true},"z":[2,1]}');
 assert.equal(fingerprint({b:2,a:1}),fingerprint({a:1,b:2}));assert.notEqual(fingerprint({a:[1,2]}),fingerprint({a:[2,1]}));assert.throws(()=>fingerprint({a:undefined}));
});
test('reconciles ledger counts and categories',()=>{const x=reconcile(fixture());assert.deepEqual(x.errors,[]);assert.equal(x.required,1);assert.equal(x.executed,1);assert.equal(x.coverage,100);assert.equal(x.categories.Security.Fail,1)});
test('rejects duplicate IDs, stale evidence, unmapped failures and invalid stages',()=>{
 const x=fixture();x.tests.push({...x.tests[0]});x.evidence[0].baseline='stale';x.findings=[];assert(reconcile(x).errors.length>=4);
});
test('large ledger reconciles without guessing counts',()=>{
 const x=fixture();x.tests=[];x.evidence=[];x.findings=[];x.stages=[];x.suggestions=[];
 for(let i=0;i<1000;i++){const id='T-'+i;const pass=i%5===0;x.tests.push({id,unit_ids:['U-001'],baseline:'s',category:i%2?'Security':'API',status:pass?'Pass':'Not Run',reason:pass?'':'pending',evidence_ids:pass?['E-'+i]:[]});if(pass)x.evidence.push({id:'E-'+i,test_id:id,baseline:'s'})}
 const r=reconcile(x);assert.deepEqual(r.errors,[]);assert.equal(r.required,1000);assert.equal(r.executed,200);assert.equal(r.coverage,20)
});
test('zero denominator is N/A; unchecked separate',()=>{const x=fixture();x.tests=[];x.evidence=[];x.findings=[];x.stages=[];x.suggestions=[];x.unchecked=['REQ-X'];const r=reconcile(x);assert.equal(r.coverage,null);assert.equal(r.unchecked,1)});
import {recordFingerprint,findingKey} from '../scripts/records.mjs';
import {reportSkeleton} from '../scripts/report-skeleton.mjs';
test('set-valued scopes normalized but ordered lists preserved',()=>{
 assert.equal(recordFingerprint('scope',{targets:['B','A','A']}),recordFingerprint('scope',{targets:['A','B']}));
 assert.notEqual(recordFingerprint('configuration',{steps:['A','B']}),recordFingerprint('configuration',{steps:['B','A']}));
 assert.equal(findingKey({kind:'ISSUE',unitIds:['B','A'],requirementIds:['R'],rootCauseCode:'ownership'}),findingKey({kind:'ISSUE',unitIds:['A','B'],requirementIds:['R'],rootCauseCode:'ownership'}));
});
test('one failure can link to distinct findings; held items go to history',()=>{
 const x=fixture();x.findings.push({...x.findings[0],id:'ISSUE-002',root_cause:'distinct defect',status:'Owner Decision'});
 x.history=[{ids:['ISSUE-002']}];assert.deepEqual(reconcile(x).errors,[]);
 x.findings[1].status='Verified-Closed';assert(reconcile(x).errors.some(e=>e.includes('unverified closure')));
});
test('explicit same-baseline evidence sharing and finding parity',()=>{
 const x=fixture();x.tests.push({...x.tests[0],id:'T-002',status:'Pass'});x.evidence[0].shared_test_ids=['T-002'];assert.deepEqual(reconcile(x).errors,[]);
 x.tests[1].baseline='different';assert(reconcile(x).errors.some(e=>e.includes('binding')));
});
test('report skeleton contains 18 numbered sections',()=>{
 const x=fixture();const s=reportSkeleton(x,reconcile(x));assert.equal([...s.matchAll(/^## \d+\./gm)].length,18);assert(s.includes('NOT a completed audit'));
});
