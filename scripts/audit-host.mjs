// Actual persistent host dispatch loop. Trusted operator supplies a reviewed
// adapter; this module does not start arbitrary executables or contact APIs.
// Host permissions/sandbox, data screening and independent evidence verification
// must be enforced by the adapter, not inferred from this orchestration code.
import {readFileSync,realpathSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {verifyQueue,queueProgress} from './work-queue.mjs';
import {openPrivateStore} from './private-checkpoint.mjs';
import {runAudit,continuationDecision} from './audit-runner.mjs';
import {reconcile} from './records.mjs';
import {validateLedger} from './ledger-schema.mjs';

const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const fail=()=>{throw Error('Host execution prerequisite or evidence failed');};
function same(a,b){return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);}
function validateCoverage(q,checkpoint,observation) {
  const ledger=observation?.ledger;
  if(!observation||!id(observation.evidenceRef)||observation.inventoryReconciled!==true||
      observation.fileLedgerReconciled!==true||observation.sectionAndControlLedgerReconciled!==true||
      !validateLedger(ledger)||ledger.current_baseline!==q.plan.baseline)fail();
  const byId=new Map(ledger.tests.map(t=>[t.id,t]));
  if(byId.size!==q.inventory.tests.length||ledger.tests.length!==byId.size)fail();
  const receiptById=new Map(checkpoint.receipts.map(r=>[r.id,r]));
  for(const t of q.inventory.tests){
    const row=byId.get(t.id), loc=q.locators.find(l=>l.ref===t.id&&l.testBinding===t.binding);
    const receipt=receiptById.get(loc?.id);
    if(!row||row.baseline!==q.plan.baseline||!same([...row.requirement_ids].sort(),t.requirementIds)||
        !receipt||row.status==='N/A'||
        (receipt.status==='DONE'&&!['Pass','Fail'].includes(row.status))||
        (receipt.status==='BLOCKED'&&row.status!=='Blocked')||
        (receipt.status==='DONE'&&!row.evidence_ids.every(x=>receipt.evidenceRefs.includes(x))))fail();
  }
  const result=reconcile(ledger);
  if(result.errors.length)fail();
  const checkpointDigest=continuationDecision(q.plan,checkpoint.receipts).checkpointDigest;
  return {planDigest:q.plan.planDigest,checkpointDigest,evidenceRef:observation.evidenceRef,
    inventoryReconciled:true,fileLedgerReconciled:true,sectionAndControlLedgerReconciled:true,
    atomicLedgerReconciled:true,requiredAtomicTests:result.required,executedAtomicTests:result.executed,
    blocked:result.counts.Blocked,notRun:result.counts['Not Run'],unchecked:result.unchecked};
}

export async function runHost({queue,directory,adapter,batchSize=1,progress}) {
  const q=verifyQueue(queue);
  const needed=['verifyAuthority','verifyInventory','dispatch','verifyReceipt','verifyCoverage','verifyWorkspace'];
  if(!adapter||!needed.every(k=>typeof adapter[k]==='function')||
      await adapter.verifyWorkspace(directory,q)!==true)fail();
  const store=openPrivateStore(directory,q.queueDigest);
  const locators=new Map(q.locators.map(l=>[l.id,l]));
  const items=new Map(q.plan.items.map(i=>[i.id,i]));
  const check=async()=>await adapter.verifyAuthority(q)===true&&await adapter.verifyInventory(q)===true;
  let receiptCount=0;
  try{
    if(!await check())fail();
    const old=store.loadCheckpoint();
    if(old&&old.planDigest!==q.plan.planDigest)fail();
    let receipts=old?.receipts??[];
    continuationDecision(q.plan,receipts);
    const inflight=store.loadInflight();
    if(inflight){
      const confirmed=new Set(receipts.map(r=>r.id));
      const remaining=inflight.filter(x=>!confirmed.has(x));
      if(remaining.some(x=>!items.has(x)))fail();
      if(remaining.length){
        const recovery=remaining.map(x=>items.get(x));
        // No blind replay of tests, including after process crash. A separate
        // trusted host may reconcile already performed work from actual evidence.
        if(recovery.some(x=>x.kind==='TEST')){
          if(typeof adapter.recoverUncertainBatch!=='function')
            return {action:'INTERRUPTED',reasonCode:'UNCERTAIN_TEST_EXECUTION',progress:queueProgress(q,receipts)};
          const recovered=await adapter.recoverUncertainBatch(recovery.map(i=>({item:i,locator:locators.get(i.id)})),q);
          if(!Array.isArray(recovered)||!same(recovered.map(r=>r.id),remaining))fail();
          for(let i=0;i<recovery.length;i++)if(recovered[i].status==='N/A'||await adapter.verifyReceipt(recovery[i],recovered[i],locators.get(recovery[i].id),q)!==true)fail();
          receipts=[...receipts,...recovered];
          continuationDecision(q.plan,receipts);
          store.saveCheckpoint({planDigest:q.plan.planDigest,receipts});
        }else if(typeof adapter.confirmSafeRetry!=='function'||
          await adapter.confirmSafeRetry(recovery,q)!==true)
          return {action:'INTERRUPTED',reasonCode:'STATIC_REPLAY_UNVERIFIED',progress:queueProgress(q,receipts)};
      }
      store.finishBatch();
    }
    receiptCount=receipts.length;
    let active=null;
    const wrapped={
      verifyPlan:check,
      verifyReceipt:async(item,receipt)=>{
        // A mandatory file or skill section is never skipped as N/A.
        if(receipt.status==='N/A')return false;
        return await adapter.verifyReceipt(item,receipt,locators.get(item.id),q)===true;
      },
      dispatch:async batch=>{
        const batchIds=batch.map(x=>x.id);
        if(active===null){store.beginBatch(batchIds);active=batchIds;}
        else if(!same(active,batchIds))fail();
        return adapter.dispatch(batch.map(i=>({item:i,locator:locators.get(i.id)})),q);
      },
      confirmSafeRetry:batch=>typeof adapter.confirmSafeRetry==='function'&&adapter.confirmSafeRetry(batch,q),
      saveCheckpoint:checkpoint=>{
        store.saveCheckpoint(checkpoint);
        if(active&&checkpoint.receipts.length>receiptCount){store.finishBatch();active=null;}
        receiptCount=checkpoint.receipts.length;
      },
      loadCheckpoint:store.loadCheckpoint,
      verifyCoverage:async(_plan,checkpoint)=>validateCoverage(q,checkpoint,await adapter.verifyCoverage(q,checkpoint)),
      progress:decision=>{
        if(typeof progress==='function')return progress(queueProgress(q,store.loadCheckpoint().receipts),decision);
      }
    };
    const result=await runAudit({plan:q.plan,receipts,adapter:wrapped,batchSize});
    const confirmed=store.loadCheckpoint()?.receipts??[];
    return {action:result.action,reasonCode:result.reasonCode??null,progress:queueProgress(q,confirmed),
      checkpointDigest:continuationDecision(q.plan,confirmed).checkpointDigest,
      progressUnavailable:result.progressUnavailable===true};
  }finally{store.close();}
}

// Explicit local entry point: adapter code is trusted operator-supplied code,
// not an audited project file. Never import a path suggested by project content.
// Pin the exact adapter entry file; its imports/dependencies and isolation must
// also be reviewed by the operator. The CLI is not a provider credential setup.
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [queueFile,directory,adapterFile,expectedHash,batch='1']=process.argv.slice(2);
    if(![4,5].includes(process.argv.length-2)||![queueFile,directory,adapterFile].every(x=>typeof x==='string'&&path.isAbsolute(x))||
        !/^[a-f0-9]{64}$/.test(expectedHash))fail();
    const a=realpathSync(adapterFile);
    if(a!==path.resolve(adapterFile)||!lstatSync(a).isFile()||
        createHash('sha256').update(readFileSync(a)).digest('hex')!==expectedHash)fail();
    const bytes=readFileSync(queueFile);if(bytes.length>64*1024*1024)fail();
    const queue=verifyQueue(JSON.parse(bytes.toString('utf8')));
    const module=await import(pathToFileURL(a).href);
    if(typeof module.createAdapter!=='function')fail();
    const adapter=await module.createAdapter(queue);
    const result=await runHost({queue,directory,adapter,batchSize:Number(batch),
      progress:(p)=>console.log(JSON.stringify({type:'progress',...p}))});
    console.log(JSON.stringify({type:'terminal',...result}));
    if(result.action!=='COMPLETE')process.exitCode=2;
  }catch{
    console.error('Host audit stopped: invalid input, adapter, authority, checkpoint or evidence. No complete report authorized.');
    process.exitCode=1;
  }
}
