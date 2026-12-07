// Portable continuation controller. No project I/O, model API, network, subprocess
// or authority grant. Only a trusted host adapter may dispatch scoped work and
// verify real evidence and private checkpoint persistence.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const id = x => typeof x === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const hash = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const revision = x => typeof x === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(x);
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const kinds = new Set(['FILE','SECTION','CONTROL','TEST']);
const statuses = new Set(['DONE','BLOCKED','N/A']);
const fail = () => { throw Error('Invalid continuation record'); };
const list = (x, required=false) => Array.isArray(x) && (!required || x.length>0) &&
  x.every(id) && new Set(x).size===x.length;

export function freezePlan(input) {
  if (!input || !id(input.project) || !revision(input.baseline) || !revision(input.skillRevision) ||
      !hash(input.scopeFingerprint) || !hash(input.permissionFingerprint) ||
      !hash(input.configFingerprint) || !Array.isArray(input.items) || !input.items.length) fail();
  const items=input.items.map(row=>{
    if (!row || !id(row.id) || !kinds.has(row.kind) || !hash(row.binding)) fail();
    return {id:row.id,kind:row.kind,binding:row.binding};
  });
  if (!list(items.map(x=>x.id),true)) fail();
  const plan={project:input.project,baseline:input.baseline,skillRevision:input.skillRevision,
    scopeFingerprint:input.scopeFingerprint,permissionFingerprint:input.permissionFingerprint,
    configFingerprint:input.configFingerprint,items};
  return {...plan,planDigest:digest(plan)};
}

function state(planInput, receipts) {
  const plan=freezePlan(planInput);
  if (planInput.planDigest!==plan.planDigest || !Array.isArray(receipts)) fail();
  const expected=new Map(plan.items.map(x=>[x.id,x]));
  const seen=new Set();
  const rows=receipts.map(row=>{
    const item=expected.get(row?.id);
    if (!item || seen.has(row.id) || row.binding!==item.binding ||
        row.planDigest!==plan.planDigest || !statuses.has(row.status) ||
        !list(row.evidenceRefs,true)) fail();
    if (row.status==='BLOCKED' &&
        (row.alternativesExhausted!==true || !list(row.attemptRefs,true))) fail();
    if (row.status==='N/A' && !id(row.applicabilityRef)) fail();
    seen.add(row.id);
    return {id:row.id,binding:row.binding,planDigest:row.planDigest,status:row.status,
      evidenceRefs:[...row.evidenceRefs],
      ...(row.status==='BLOCKED'?{alternativesExhausted:true,attemptRefs:[...row.attemptRefs]}:{}),
      ...(row.status==='N/A'?{applicabilityRef:row.applicabilityRef}:{})};
  });
  const pending=plan.items.filter(x=>!seen.has(x.id));
  const blocked=rows.filter(x=>x.status==='BLOCKED').map(x=>x.id);
  const checkpoint={planDigest:plan.planDigest,receipts:rows};
  return {plan,rows,pending,blocked,checkpoint,digest:digest(checkpoint)};
}

// A verified checkpoint digest is an adapter observation, not a storage proof
// in itself. A completed work item is not a passing atomic test.
export function continuationDecision(plan, receipts, {verifiedCheckpointDigest=null,coverage=null}={}) {
  const s=state(plan,receipts);
  const summary={completed:s.rows.length,total:s.plan.items.length,
    blocked:s.blocked.length,nextId:s.pending[0]?.id??null,checkpointDigest:s.digest};
  if (verifiedCheckpointDigest!==s.digest) return {...summary,action:'CHECKPOINT'};
  if (s.pending.length) return {...summary,action:'CONTINUE'};
  const verified=coverage && coverage.planDigest===s.plan.planDigest &&
    coverage.checkpointDigest===s.digest &&
    coverage.inventoryReconciled===true && coverage.fileLedgerReconciled===true &&
    coverage.sectionAndControlLedgerReconciled===true && coverage.atomicLedgerReconciled===true &&
    id(coverage.evidenceRef) &&
    ['unchecked','notRun','blocked','requiredAtomicTests','executedAtomicTests'].every(k=>Number.isSafeInteger(coverage[k])&&coverage[k]>=0) &&
    coverage.requiredAtomicTests>0 && coverage.requiredAtomicTests===coverage.executedAtomicTests+coverage.notRun+coverage.blocked &&
    ['FILE','SECTION','CONTROL','TEST'].every(kind=>s.plan.items.some(item=>item.kind===kind));
  if (!verified || coverage.unchecked!==0 || coverage.notRun!==0) return {...summary,action:'RECONCILE'};
  if (s.blocked.length || coverage.blocked) return {...summary,action:'BLOCKED'};
  return {...summary,action:'COMPLETE'};
}

// The adapter must revalidate actual authority, plan inventory and receipts on
// resume; persist/read back canonical private records atomically. No raw
// project text or credential values are accepted in the continuation records.
// An exception is an interruption, never a completed audit. The previous
// verified generation remains the resume point if a batch fails.
export async function runAudit({plan,receipts=[],adapter,batchSize=1}) {
  if (!adapter || !['verifyPlan','verifyReceipt','dispatch','saveCheckpoint','loadCheckpoint','verifyCoverage']
      .every(k=>typeof adapter[k]==='function') ||
      !Number.isSafeInteger(batchSize)||batchSize<1||batchSize>100) fail();
  let s=state(plan,receipts);
  if (await adapter.verifyPlan(s.plan)!==true) fail();
  for (const receipt of s.rows) {
    if (await adapter.verifyReceipt(s.plan.items.find(x=>x.id===receipt.id),receipt)!==true) fail();
  }
  let verified=null, progressUnavailable=false, stage='INITIAL_CHECKPOINT';
  async function persist(candidate) {
    await adapter.saveCheckpoint(candidate.checkpoint);
    const readback=await adapter.loadCheckpoint();
    if (!readback || readback.planDigest!==candidate.plan.planDigest ||
        state(candidate.plan,readback.receipts).digest!==candidate.digest)
      throw Error('Checkpoint verification failed');
    verified=candidate.digest;
  }
  async function reportProgress() {
    if (typeof adapter.progress==='function') {
      try { await adapter.progress(continuationDecision(s.plan,s.rows,{verifiedCheckpointDigest:verified})); }
      catch { progressUnavailable=true; }
    }
  }
  try {
    await persist(s);
    await reportProgress();
    while (s.pending.length) {
      stage='AUTHORITY_REVALIDATION';
      const first=s.pending[0];
      const batch=s.pending.slice(0,batchSize).filter((x,i,a)=>a.slice(0,i+1).every(y=>(y.kind==='TEST')===(first.kind==='TEST')));
      if (await adapter.verifyPlan(s.plan)!==true) fail();
      const matches=results=>Array.isArray(results)&&results.length===batch.length&&
        results.every((r,i)=>r?.id===batch[i].id);
      stage='BATCH_DISPATCH';
      let results=await adapter.dispatch(batch);
      // A premature narrative reply is not a batch result. Retry once only
      // when the trusted adapter confirms the selected batch is replay-safe
      // (never replay executable tests or uncertain writes automatically).
      if (!matches(results) && batch.every(x=>x.kind!=='TEST') &&
          typeof adapter.confirmSafeRetry==='function' &&
          await adapter.confirmSafeRetry(batch)===true) {
        results=await adapter.dispatch(batch);
      }
      if (!matches(results)) fail();
      stage='RECEIPT_VERIFICATION';
      const candidate=state(s.plan,[...s.rows,...results]);
      for (let i=0;i<results.length;i++) {
        if (await adapter.verifyReceipt(batch[i],candidate.rows[s.rows.length+i])!==true) fail();
      }
      stage='CHECKPOINT_WRITE_OR_READBACK';
      await persist(candidate);
      s=candidate;
      await reportProgress();
      // A progress event or agent final text never breaks the work loop.
    }
    stage='COVERAGE_RECONCILIATION';
    const coverage=await adapter.verifyCoverage(s.plan,s.checkpoint);
    return {...continuationDecision(s.plan,s.rows,{verifiedCheckpointDigest:verified,coverage}),receipts:s.rows,progressUnavailable};
  } catch {
    return {action:'INTERRUPTED',completed:s.rows.length,total:s.plan.items.length,
      nextId:s.pending[0]?.id??null,verifiedCheckpointDigest:verified,
      reasonCode:stage,receipts:s.rows,progressUnavailable};
  }
}

// Optional dependency-free chat/CLI decision helper: sanitized JSON only.
// It does not schedule another AI turn or authenticate caller-supplied claims.
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length!==3||process.argv[2]!=='decision') fail();
    let bytes=0; const chunks=[];
    for await(const chunk of process.stdin){
      bytes+=chunk.length;if(bytes>64*1024*1024)fail();chunks.push(chunk);
    }
    const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    console.log(JSON.stringify(continuationDecision(input.plan,input.receipts,input.observation)));
  } catch {
    console.error('Continuation decision rejected: invalid input or command.');
    process.exitCode=1;
  }
}
