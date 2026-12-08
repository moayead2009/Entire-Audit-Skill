import test from 'node:test';
import assert from 'node:assert/strict';
import {freezePlan,continuationDecision,runAudit} from '../scripts/audit-runner.mjs';
import {assertCompleteAuditReport} from '../scripts/report-contract.mjs';
const h='a'.repeat(64), b='b'.repeat(40);
const plan=(n=758)=>freezePlan({project:'fixture',baseline:b,skillRevision:b,
  scopeFingerprint:h,permissionFingerprint:h,configFingerprint:h,
  items:[...Array.from({length:n},(_,i)=>({id:'F-'+(i+1),kind:'FILE',binding:h})),
    {id:'SECTION-1',kind:'SECTION',binding:h},{id:'CONTROL-1',kind:'CONTROL',binding:h},{id:'TEST-1',kind:'TEST',binding:h}]});
const receipt=(p,item,status='DONE')=>({id:item.id,binding:item.binding,planDigest:p.planDigest,
  status,evidenceRefs:['EV-'+item.id],...(status==='BLOCKED'?{alternativesExhausted:true,attemptRefs:['ATT-'+item.id]}:{})});
const rows=(p,n)=>p.items.slice(0,n).map(i=>receipt(p,i));
const checkpoint=(p,r)=>continuationDecision(p,r).checkpointDigest;
const coverage=(p,r,extra={})=>({planDigest:p.planDigest,checkpointDigest:checkpoint(p,r),
  inventoryReconciled:true,fileLedgerReconciled:true,sectionAndControlLedgerReconciled:true,
  atomicLedgerReconciled:true,evidenceRef:'EV-RECONCILE',unchecked:0,notRun:0,blocked:0,requiredAtomicTests:1,executedAtomicTests:1,...extra});
const decide=(p,r,c)=>continuationDecision(p,r,{verifiedCheckpointDigest:checkpoint(p,r),coverage:c});
function adapter(p,dispatch,extra={}){
  let saved;
  return {verifyPlan:async()=>true,verifyReceipt:async()=>true,dispatch,
    saveCheckpoint:async x=>{saved=structuredClone(x)},loadCheckpoint:async()=>structuredClone(saved),
    verifyCoverage:async (_p,c)=>coverage(p,c.receipts),...extra};
}
test('City Helpers regression: 1/758 and 757/758 cannot terminate, even with claimed reconciliation',()=>{
  const p=plan();
  for(const n of [1,757]){
    const r=rows(p,n), c=coverage(p,r);
    assert.equal(decide(p,r,c).action,'CONTINUE');
    assert.equal(decide(p,r,c).nextId,'F-'+(n+1));
    assert.throws(()=>assertCompleteAuditReport(p,r,{verifiedCheckpointDigest:checkpoint(p,r),coverage:c}));
  }
});
test('complete source count alone is not complete audit; requires independent reconciliation and checkpoint',()=>{
  const p=plan(2),r=rows(p,p.items.length);
  assert.equal(continuationDecision(p,r).action,'CHECKPOINT');
  assert.equal(decide(p,r).action,'RECONCILE');
  assert.equal(decide(p,r,coverage(p,r,{notRun:1,executedAtomicTests:0})).action,'RECONCILE');
  assert.equal(decide(p,r,coverage(p,r,{unchecked:1})).action,'RECONCILE');
  assert.equal(decide(p,r,coverage(p,r,{sectionAndControlLedgerReconciled:false})).action,'RECONCILE');
  assert.equal(decide(p,r,coverage(p,r)).action,'COMPLETE');
  assert.doesNotThrow(()=>assertCompleteAuditReport(p,r,{verifiedCheckpointDigest:checkpoint(p,r),coverage:coverage(p,r)}));
});
test('blocked runtime unit cannot terminate available static work; all blocked is not complete',()=>{
  const p=plan(2),r=[receipt(p,p.items[0],'BLOCKED')];
  assert.equal(decide(p,r,coverage(p,r)).action,'CONTINUE');
  r.push(...p.items.slice(1).map(i=>receipt(p,i)));
  assert.equal(decide(p,r,coverage(p,r,{blocked:1,executedAtomicTests:0})).action,'BLOCKED');
  assert.throws(()=>assertCompleteAuditReport(p,r,{verifiedCheckpointDigest:checkpoint(p,r),coverage:coverage(p,r,{blocked:1,executedAtomicTests:0})}));
});
test('reject duplicates, wrong baseline/plan binding, and unsubstantiated blockers',()=>{
  const p=plan(2),r=rows(p,1);
  assert.throws(()=>decide(p,[...r,...r]));
  assert.throws(()=>decide(p,[{...r[0],planDigest:h}]));
  assert.throws(()=>decide(p,[{...r[0],status:'BLOCKED'}]));
  assert.throws(()=>decide(p,[{...r[0],status:'N/A'}]));
  assert.throws(()=>continuationDecision({...p,baseline:'c'.repeat(40)},r));
  assert.throws(()=>freezePlan({...p,items:[]}));
});
test('runner dispatches every remaining batch and checkpoints before progress',async()=>{
  const p=plan(758),seen=[],progress=[];
  const result=await runAudit({plan:p,receipts:rows(p,1),batchSize:50,adapter:adapter(p,async batch=>{
    seen.push(...batch.map(i=>i.id));return batch.map(i=>receipt(p,i));
  },{progress:async d=>progress.push(d)})});
  assert.equal(result.action,'COMPLETE');
  assert.equal(seen.length,760);assert.equal(seen[0],'F-2');assert.equal(seen[756],'F-758');assert.equal(seen.at(-1),'TEST-1');
  assert.equal(progress.length,18);assert.equal(progress[0].completed,1);assert.equal(progress.at(-1).action,'RECONCILE');
});
test('agent final prose instead of receipts interrupts with previous checkpoint, then resumes',async()=>{
  const p=plan(3);let calls=0;
  const result=await runAudit({plan:p,adapter:adapter(p,async batch=>{
    if(++calls===2)return 'Audit finished';return batch.map(i=>receipt(p,i));
  })});
  assert.equal(result.action,'INTERRUPTED');assert.equal(result.completed,1);assert.equal(result.nextId,'F-2');
  const resumed=await runAudit({plan:p,receipts:result.receipts,adapter:adapter(p,async batch=>batch.map(i=>receipt(p,i)))});
  assert.equal(resumed.action,'COMPLETE');
});
test('failed checkpoint or evidence validation cannot advance the confirmed cursor',async()=>{
  const p=plan(2);
  const bad=await runAudit({plan:p,adapter:adapter(p,async batch=>batch.map(i=>receipt(p,i)),
    {loadCheckpoint:async()=>null})});
  assert.equal(bad.action,'INTERRUPTED');assert.equal(bad.completed,0);assert.equal(bad.verifiedCheckpointDigest,null);
  const evidence=await runAudit({plan:p,adapter:adapter(p,async batch=>batch.map(i=>receipt(p,i)),
    {verifyReceipt:async()=>false})});
  assert.equal(evidence.action,'INTERRUPTED');assert.equal(evidence.completed,0);
});

test('trusted safe retry automatically resumes premature prose on a static batch',async()=>{
  const p=plan(2);let calls=0;
  const result=await runAudit({plan:p,adapter:adapter(p,async batch=>{
    if(++calls===1)return 'Audit finished';return batch.map(i=>receipt(p,i));
  },{confirmSafeRetry:async()=>true,progress:async()=>{throw Error('display unavailable')}})});
  assert.equal(result.action,'COMPLETE');assert.equal(calls,p.items.length+1);
  assert.equal(result.progressUnavailable,true);
});
test('premature response during executable test is never automatically replayed',async()=>{
  const p=plan(1);let retries=0,calls=0;
  const result=await runAudit({plan:p,receipts:rows(p,p.items.length-1),adapter:adapter(p,async()=>{
    calls++;return 'Done';
  },{confirmSafeRetry:async()=>{retries++;return true}})});
  assert.equal(result.action,'INTERRUPTED');assert.equal(result.nextId,'TEST-1');
  assert.equal(calls,1);assert.equal(retries,0);
});
test('zero atomic tests and a source-only plan cannot authorize complete report',()=>{
  const p=plan(1),r=rows(p,p.items.length);
  assert.equal(decide(p,r,coverage(p,r,{requiredAtomicTests:0,executedAtomicTests:0})).action,'RECONCILE');
  const incomplete=freezePlan({...p,items:p.items.filter(i=>i.kind==='FILE')});
  const rr=rows(incomplete,incomplete.items.length);
  assert.equal(decide(incomplete,rr,coverage(incomplete,rr)).action,'RECONCILE');
});
