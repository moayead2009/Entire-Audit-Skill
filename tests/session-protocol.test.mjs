import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {auditProgress,buildPortableManifest,verifyPortableManifest,requiredPortableRecords} from '../scripts/session-protocol.mjs';
const fixture=()=>JSON.parse(fs.readFileSync(new URL('./record-fixture.json',import.meta.url),'utf8'));
const records=()=>new Map(requiredPortableRecords.map(name=>[name,Buffer.from('{}\n')]));
test('portable generation includes all required records in stable order',()=>{
  const r=records(), manifest=buildPortableManifest('generation-1',r);
  assert.equal(manifest.files.length,requiredPortableRecords.length);
  assert.equal(verifyPortableManifest(manifest,r),true);
  assert.equal(verifyPortableManifest(manifest,new Map([...r].reverse())),true);
});
test('portable verification rejects changed bytes, missing and added files',()=>{
  const r=records(), manifest=buildPortableManifest('generation-1',r);
  for(const change of [m=>m.set('ledger.json',Buffer.from('[]')),m=>m.delete('checkpoint.json'),m=>m.set('evidence/EV-001.txt',Buffer.from('synthetic'))]){
    const modified=new Map(r);change(modified);
    assert.equal(verifyPortableManifest(manifest,modified),false);
  }
});
test('portable manifest rejects incompatible versions, duplicate and malformed entries',()=>{
  const r=records(), manifest=buildPortableManifest('generation-1',r);
  assert.equal(verifyPortableManifest({...manifest,format_version:2},r),false);
  assert.equal(verifyPortableManifest({...manifest,files:[...manifest.files,manifest.files[0]]},r),false);
  assert.equal(verifyPortableManifest({...manifest,files:[null,...manifest.files.slice(1)]},r),false);
});
test('portable record names reject path traversal, absolute names, and nonrecord names',()=>{
  for(const name of ['../ledger.json','C:/ledger.json','evidence/../EV-001.txt','evidence/EV-001.exe','evidence/EV-001\\test.txt']){
    const r=records();r.set(name,Buffer.from('synthetic'));
    assert.throws(()=>buildPortableManifest('generation-1',r));
  }
  assert.throws(()=>buildPortableManifest('../generation',records()));
});
test('portable records allow explicitly supplied sanitized evidence bytes',()=>{
  const r=records();r.set('evidence/EV-001.txt',Buffer.from('synthetic'));
  assert.equal(verifyPortableManifest(buildPortableManifest('generation-2',r),r),true);
});
test('progress never presents a denominator or percentage while inventory is unreconciled',()=>{
  const p=auditProgress(fixture(),false);
  assert.equal(p.required,null);assert.equal(p.coverage,null);
  assert.equal(p.inventory_reconciled,false);
  assert.ok(p.observed_required>0);
});
test('progress distinguishes execution, passing tests, outstanding tests and unchecked obligations',()=>{
  const p=auditProgress(fixture(),true);
  assert.equal(p.executed,p.counts.Pass+p.counts.Fail);
  assert.equal(p.outstanding,p.counts.Blocked+p.counts['Not Run']);
  assert.equal(p.required,p.executed+p.outstanding);
  assert.equal(p.coverage,Number((100*p.executed/p.required).toFixed(1)));
  assert.equal(p.inventory_reconciled,true);
});
test('progress fails closed on invalid or unreconciled ledger',()=>{
  assert.throws(()=>auditProgress({},true));
  const r=fixture();r.tests[0].evidence_ids=[];
  assert.throws(()=>auditProgress(r,true));
});
