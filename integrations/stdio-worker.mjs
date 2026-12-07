// OPTIONAL operator-reviewed host integration, deliberately outside the minimal
// runtime package. This launches a fresh process per batch; it is NOT a sandbox,
// model provider client, or permission grant. The executable, its entire
// dependency chain, fixed argv, destination and containment must be approved.
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync,lstatSync} from 'node:fs';
import path from 'node:path';
const hash=x=>createHash('sha256').update(readFileSync(x)).digest('hex');
const fail=()=>{throw Error('Worker integration prerequisite failed');};
export function createWorkerDispatcher({executable,executableHash,args=[],cwd,env={},
    timeoutMs=120000,maxOutput=1024*1024,verifyBoundary}){
  if(!path.isAbsolute(executable)||realpathSync(executable)!==executable||
      !lstatSync(executable).isFile()||hash(executable)!==executableHash||
      !Array.isArray(args)||args.some(x=>typeof x!=='string'||x.includes('\0')||x.length>4096)||
      !path.isAbsolute(cwd)||realpathSync(cwd)!==cwd||!lstatSync(cwd).isDirectory()||
      typeof verifyBoundary!=='function'||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||
      timeoutMs>600000||!Number.isSafeInteger(maxOutput)||maxOutput<1||maxOutput>16*1024*1024||
      Object.keys(env).some(k=>!['PATH','HOME','TMPDIR','LANG','LC_ALL','SYSTEMROOT','USERPROFILE'].includes(k))||
      Object.values(env).some(v=>typeof v!=='string'||v.includes('\0')))fail();
  const fixedArgs=[...args],fixedEnv={...env};
  return async function dispatch(batch,queue){
    // This hook must prove actual enforced data/authority isolation, not simply
    // approve model-generated arguments. The payload contains only opaque IDs.
    if(await verifyBoundary(queue)!==true||hash(executable)!==executableHash)fail();
    const request=JSON.stringify({formatVersion:1,planDigest:queue.plan.planDigest,
      baseline:queue.plan.baseline,batch});
    if(Buffer.byteLength(request)>16*1024*1024)fail();
    return new Promise((resolve,reject)=>{
      let child,done=false,bytes=0,chunks=[];
      const stop=()=>{if(child&&!child.killed)child.kill('SIGKILL');};
      const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);error?reject(Error(error)):resolve(value);};
      const timer=setTimeout(()=>{stop();finish('WORKER_TIMEOUT');},timeoutMs);
      try{child=spawn(executable,fixedArgs,{cwd,env:fixedEnv,shell:false,stdio:['pipe','pipe','ignore']});}
      catch{finish('WORKER_START_FAILED');return;}
      child.on('error',()=>finish('WORKER_START_FAILED'));
      child.stdin.on('error',()=>{stop();finish('WORKER_INPUT_FAILED');});
      child.stdout.on('data',chunk=>{
        bytes+=chunk.length;
        if(bytes>maxOutput){stop();finish('WORKER_OUTPUT_LIMIT');return;}
        chunks.push(chunk);
      });
      child.on('close',code=>{
        if(code!==0){finish('WORKER_EXIT_NONZERO');return;}
        try{const result=JSON.parse(Buffer.concat(chunks).toString('utf8'));
          // Host validator verifies receipts and never accepts arbitrary prose.
          finish(null,result);
        }catch{finish(null,null);}
      });
      child.stdin.end(request);
    });
  };
}
