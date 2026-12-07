import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {buildQueue,verifyQueue,queueProgress} from '../scripts/work-queue.mjs';
import {runHost} from '../scripts/audit-host.mjs';
import {openPrivateStore} from '../scripts/private-checkpoint.mjs';
const h='a'.repeat(64), baseline='b'.repeat(40);
const input=(n=785)=>({project:'fixture',baseline,skillRevision:'c'.repeat(40),
  scopeFingerprint:h,permissionFingerprint:h,configFingerprint:h,treeDigest:h,
  trackedFileCount:n,inventoryEvidenceRef:'EV-INVENTORY',requirementEvidenceRef:'EV-REQUIREMENTS',
  files:Array.from({length:n},(_,i)=>({id:'F-'+(i+1),kind:i===0?'WITHHELD':i===1?'NON_TEXT':'TEXT',lines:i<2?0:i===2?405:10,contentDigest:h})),
  requirements:[{id:'REQ-001',binding:h,applicability:'REQUIRED'}],
  tests:[{id:'T-001',binding:h,requirementIds:['REQ-001']}]});
const ledger=()=>{const l=JSON.parse(fs.readFileSync(new URL('./record-fixture.json',import.meta.url),'utf8'));l.current_baseline=baseline;l.tests[0].baseline=baseline;l.evidence[0].baseline=baseline;return l;};
const receipt=(q,i)=>({id:i.id,binding:i.binding,planDigest:q.plan.planDigest,status:'DONE',evidenceRefs:['EV-001']});
function adapter(q,extra={}){
  return {verifyAuthority:async()=>true,verifyWorkspace:async()=>true,verifyInventory:async()=>true,
    dispatch:async batch=>batch.map(({item})=>receipt(q,item)),verifyReceipt:async()=>true,
    confirmSafeRetry:async()=>true,verifyCoverage:async()=>({ledger:ledger(),inventoryReconciled:true,
      fileLedgerReconciled:true,sectionAndControlLedgerReconciled:true,evidenceRef:'EV-RECONCILE'}),...extra};
}
async function privateDir(fn){
 const d=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'audit-host-fixture-')));
 try{await fn(d)}finally{fs.rmSync(d,{recursive:true,force:true})}
}
test('full City Helpers size inventory: 785 files plus all sections and controls; no skipped text ranges',()=>{
 const q=buildQueue(input());
 assert.equal(q.inventory.files.length,785);
 const p=queueProgress(q,[]);
 assert.equal(p.sections.total,164);assert.equal(p.controls.total,55);
 assert.equal(p.ranges.total,787);assert.equal(p.files.fullyReviewed,0);
 const l=q.locators.filter(x=>x.ref==='F-3');
 assert.deepEqual(l.map(x=>[x.start,x.end]),[[1,200],[201,400],[401,405]]);
 assert.throws(()=>buildQueue({...input(),files:input().files.slice(0,50)}));
 assert.throws(()=>verifyQueue({...q,locators:q.locators.slice(1)}));
 assert.throws(()=>buildQueue({...input(3),requirements:[...input(3).requirements,{id:'REQ-002',binding:h,applicability:'REQUIRED'}]}));
});
test('50 fully reviewed files do not authorize completion; all 164 section IDs are counted separately',()=>{
 const q=buildQueue(input());
 const refs=new Set(q.inventory.files.slice(0,50).map(x=>x.id));
 const ids=new Set(q.locators.filter(l=>refs.has(l.ref)).map(l=>l.id));
 const r=q.plan.items.filter(i=>ids.has(i.id)).map(i=>receipt(q,i));
 const p=queueProgress(q,r);
 assert.equal(p.files.fullyReviewed,50);assert.equal(p.sections.done,0);assert.equal(p.controls.done,0);
 assert.equal(p.files.total,785);
});
test('real private checkpoint persists, blocks concurrent execution, rejects wrong queue and rollback',async()=>privateDir(async d=>{
 const q=buildQueue(input(3)),s=openPrivateStore(d,q.queueDigest);
 const a={planDigest:q.plan.planDigest,receipts:[]};
 s.saveCheckpoint(a);
 assert.throws(()=>openPrivateStore(d,q.queueDigest));
 const b={...a,receipts:[receipt(q,q.plan.items[0])]};s.saveCheckpoint(b);
 assert.deepEqual(s.loadCheckpoint(),b);assert.deepEqual(s.loadPrevious(),a);
 assert.throws(()=>s.saveCheckpoint(a));s.close();
 const wrong=openPrivateStore(d,'f'.repeat(64));assert.throws(()=>wrong.loadCheckpoint());wrong.close();
 const reopened=openPrivateStore(d,q.queueDigest);assert.deepEqual(reopened.loadCheckpoint(),b);reopened.close();
}));
test('persistent host automatically dispatches all work and restarts malformed static batch',async()=>privateDir(async d=>{
 const q=buildQueue(input(785));let first=true,calls=0,progress=0;
 const a=adapter(q,{dispatch:async batch=>{calls++;if(first){first=false;return 'Finished'}return batch.map(({item})=>receipt(q,item))}});
 const r=await runHost({queue:q,directory:d,adapter:a,batchSize:50,progress:()=>progress++});
 assert.equal(r.action,'COMPLETE');assert.equal(r.progress.files.fullyReviewed,785);assert.equal(r.progress.sections.done,164);
 assert.equal(r.progress.controls.done,55);assert.ok(calls>20);assert.ok(progress>19);
 const s=openPrivateStore(d,q.queueDigest);assert.equal(s.loadCheckpoint().receipts.length,q.plan.items.length);assert.equal(s.loadInflight(),null);s.close();
}));
test('inventory recovery hands off to review, verification and reconciliation in one host run',async()=>privateDir(async d=>{
 const q=buildQueue(input(758));
 const stages=[];
 const dispatched=[];
 const result=await runHost({queue:q,directory:d,batchSize:50,
   adapter:adapter(q,{
     verifyInventory:async queue=>{
       const connectorStatus=404;
       const alternateRead=queue.inventory.inventoryEvidenceRef==='EV-INVENTORY';
       return connectorStatus===404&&alternateRead&&queue.inventory.files.length===758;
     },
     dispatch:async batch=>{
       assert.ok(stages.length>0);
       assert.equal(stages.at(-1),batch[0].item.kind==='TEST'?'VERIFICATION':'REVIEW');
       dispatched.push(...batch.map(({item})=>item.id));
       return batch.map(({item})=>receipt(q,item));
     },
     verifyCoverage:async()=>{
       assert.equal(stages.at(-1),'RECONCILIATION');
       return adapter(q).verifyCoverage();
     }
   }),
   progress:p=>{
     if(stages.length===0){
       assert.equal(p.files.total,758);
       assert.equal(p.files.fullyReviewed,0);
     }
     stages.push(p.stage);
     throw Error('Progress receiver unavailable');
   }
 });
 assert.equal(result.action,'COMPLETE');
 assert.equal(result.progressUnavailable,true);
 assert.equal(result.progress.files.fullyReviewed,758);
 assert.deepEqual([...new Set(stages)],['REVIEW','VERIFICATION','RECONCILIATION']);
 assert.deepEqual(dispatched,q.plan.items.map(item=>item.id));
}));
test('interruption resumes from actual on-disk checkpoint, not prior completed items',async()=>privateDir(async d=>{
 const q=buildQueue(input(3));let calls=0;
 const a=adapter(q,{dispatch:async batch=>{if(++calls===2)throw Error('simulated transport interruption');return batch.map(({item})=>receipt(q,item))}});
 const r=await runHost({queue:q,directory:d,adapter:a,batchSize:10});
 assert.equal(r.action,'INTERRUPTED');assert.equal(r.progress.sections.done,10);
 const seen=[];
 const r2=await runHost({queue:q,directory:d,adapter:adapter(q,{dispatch:async batch=>{seen.push(...batch.map(x=>x.item.id));return batch.map(({item})=>receipt(q,item))}}),batchSize:10});
 assert.equal(r2.action,'COMPLETE');assert.equal(seen[0],q.plan.items[10].id);assert.equal(seen.length,q.plan.items.length-10);
}));
test('uncertain test execution is never replayed on resume',async()=>privateDir(async d=>{
 const q=buildQueue(input(3));let called=0;
 const s=openPrivateStore(d,q.queueDigest);
 const receipts=q.plan.items.slice(0,-1).map(i=>receipt(q,i));
 s.saveCheckpoint({planDigest:q.plan.planDigest,receipts});
 s.beginBatch([q.plan.items.at(-1).id]);s.close();
 const r=await runHost({queue:q,directory:d,adapter:adapter(q,{dispatch:async()=>{called++;return []}})});
 assert.equal(r.reasonCode,'UNCERTAIN_TEST_EXECUTION');assert.equal(called,0);
}));
test('unreconciled ledger and unsupported N/A cannot produce a completed report',async()=>privateDir(async d=>{
 const q=buildQueue(input(3));
 const a=adapter(q,{verifyCoverage:async()=>({ledger:{...ledger(),tests:[]},inventoryReconciled:true,fileLedgerReconciled:true,sectionAndControlLedgerReconciled:true,evidenceRef:'EV-RECONCILE'})});
 const r=await runHost({queue:q,directory:d,adapter:a,batchSize:50});
 assert.notEqual(r.action,'COMPLETE');
}));
test('baseline change does not silently change queue; authority revocation stops work',async()=>privateDir(async d=>{
 const q=buildQueue(input(3));let auth=0;
 const r=await runHost({queue:q,directory:d,adapter:adapter(q,{verifyAuthority:async()=>++auth<4}),batchSize:10});
 assert.equal(r.action,'INTERRUPTED');assert.equal(r.progress.sections.done,10);
 const newq=buildQueue({...input(3),baseline:'d'.repeat(40)});
 await assert.rejects(runHost({queue:newq,directory:d,adapter:adapter(newq)}));
}));
test('world-readable directory and symlink are rejected',async()=>privateDir(async d=>{
 const q=buildQueue(input(3));
 fs.chmodSync(d,0o755);assert.throws(()=>openPrivateStore(d,q.queueDigest));fs.chmodSync(d,0o700);
 fs.symlinkSync(d,path.join(d,'link'));assert.throws(()=>openPrivateStore(path.join(d,'link'),q.queueDigest));
}));
