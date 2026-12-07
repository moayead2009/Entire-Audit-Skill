// Optional native host entry point. The trusted host still owns exact source
// authority, actual data containment, canonical evidence and runtime tests.
// No API key, provider selection, credential setup, or background scheduling.
import {runHost} from '../scripts/audit-host.mjs';
import {verifyQueue} from '../scripts/work-queue.mjs';
import {createCodexReviewer,createCodexDispatcher,discoverCodex} from './codex-adapter.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const fail=()=>{throw Error('Native host authorization or integration missing');};
export async function runCodexHost({queue,directory,host,codex,batchSize=1,progress}){
  const q=verifyQueue(queue);
  const required=['verifyWorkspace','verifyAuthority','verifyInventory','verifyReceipt','verifyCoverage',
    'verifyWorkerBoundary','verifyPacket','preparePacket','verifyAndPersistReview','dispatchNonModel'];
  if(!host||!required.every(k=>typeof host[k]==='function')||
      !codex||await host.verifyWorkspace(directory,q)!==true||
      await host.verifyAuthority(q)!==true||await host.verifyInventory(q)!==true)fail();
  // This check covers the actual already-approved provider, scoped data,
  // containment and bounded subscription/cost budget, not merely CLI login.
  if(await host.verifyWorkerBoundary(q,{stage:'PROBE',executable:codex.executable,executableHash:codex.executableHash})!==true)fail();
  const reviewer=await createCodexReviewer({...codex,workspace:directory,authorizedQueue:q,
    verifyBoundary:(queue,info)=>host.verifyWorkerBoundary(queue,info),
    verifyPacket:(entry,packet,queue)=>host.verifyPacket(entry,packet,queue)});
  const adapter={
    verifyWorkspace:(...args)=>host.verifyWorkspace(...args),
    verifyAuthority:(...args)=>host.verifyAuthority(...args),
    verifyInventory:(...args)=>host.verifyInventory(...args),
    verifyReceipt:(...args)=>host.verifyReceipt(...args),
    verifyCoverage:(...args)=>host.verifyCoverage(...args),
    dispatch:createCodexDispatcher({reviewer,preparePacket:(...args)=>host.preparePacket(...args),
      verifyAndPersistReview:(...args)=>host.verifyAndPersistReview(...args),
      dispatchNonModel:(...args)=>host.dispatchNonModel(...args)}),
    ...(typeof host.confirmSafeRetry==='function'?{confirmSafeRetry:(...args)=>host.confirmSafeRetry(...args)}:{}),
    ...(typeof host.recoverUncertainBatch==='function'?{recoverUncertainBatch:(...args)=>host.recoverUncertainBatch(...args)}:{})
  };
  // Actual dispatch starts here. A successful probe is never a completed audit.
  const result=await runHost({queue:q,directory,adapter,batchSize,progress});
  return {...result,executionMode:'HOST_CONTROLLED',worker:'CODEX_CLI',modelCalls:reviewer.calls};
}


// Explicit native launch: use only an independently reviewed, pinned,
// operator-approved host bridge. Never treat an arbitrary project module as
// the bridge or install it implicitly. The bridge owns real authority checks.
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [queueFile,directory,bridgeFile,bridgeHash,maxCallsArg,batchArg='1']=process.argv.slice(2);
    if(![5,6].includes(process.argv.length-2)||
        ![queueFile,directory,bridgeFile].every(x=>typeof x==='string'&&path.isAbsolute(x))||
        !/^[a-f0-9]{64}$/.test(bridgeHash))fail();
    const maxCalls=Number(maxCallsArg),batchSize=Number(batchArg);
    if(!Number.isSafeInteger(maxCalls)||maxCalls<1||!Number.isSafeInteger(batchSize)||batchSize<1||batchSize>100)fail();
    const p=fs.realpathSync(bridgeFile);
    if(p!==path.resolve(bridgeFile)||!fs.lstatSync(p).isFile()||
        createHash('sha256').update(fs.readFileSync(p)).digest('hex')!==bridgeHash)fail();
    const raw=fs.readFileSync(queueFile);if(raw.length>64*1024*1024)fail();
    const queue=verifyQueue(JSON.parse(raw.toString('utf8')));
    const {createHostBridge}=await import(pathToFileURL(p).href);
    if(typeof createHostBridge!=='function')fail();
    const host=await createHostBridge(queue),codex=discoverCodex();
    if(!codex)fail();
    const result=await runCodexHost({queue,directory,host,codex:{...codex,maxCalls},batchSize,
      progress:p=>console.log(JSON.stringify({type:'progress',executionMode:'HOST_CONTROLLED',...p}))});
    console.log(JSON.stringify({type:'terminal',...result}));
    if(result.action!=='COMPLETE')process.exitCode=2;
  }catch{
    console.error('Native Codex launch rejected: missing approved bridge, authority, queue, worker or evidence. No complete audit authorized.');
    process.exitCode=1;
  }
}
