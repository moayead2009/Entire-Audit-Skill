import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createWorkerDispatcher} from '../integrations/stdio-worker.mjs';
test('fresh isolated synthetic worker processes receive only opaque batch and return receipts',async()=>{
 const cwd=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'audit-worker-')));
 try{
  const executable=fs.realpathSync(process.execPath), executableHash=createHash('sha256').update(fs.readFileSync(executable)).digest('hex');
  const script="let s='';for await(const c of process.stdin)s+=c;const p=JSON.parse(s);console.log(JSON.stringify(p.batch.map(x=>({id:x.item.id,pid:process.pid}))));";
  const config={executable,executableHash,args:['--input-type=module','-e',script],cwd,verifyBoundary:async()=>true};
  const dispatch=createWorkerDispatcher(config);
  const q={plan:{planDigest:'a'.repeat(64),baseline:'b'.repeat(40)}};
  const b=[{item:{id:'FILE-fixture'},locator:{ref:'F-1'}}];
  const first=await dispatch(b,q),second=await dispatch(b,q);
  assert.equal(first[0].id,'FILE-fixture');assert.notEqual(first[0].pid,second[0].pid);
  const denied=createWorkerDispatcher({...config,verifyBoundary:async()=>false});
  await assert.rejects(denied(b,q));
  assert.throws(()=>createWorkerDispatcher({...config,executableHash:'0'.repeat(64)}));
  assert.throws(()=>createWorkerDispatcher({...config,env:{OPENAI_API_KEY:'synthetic'}}));
  const prose=createWorkerDispatcher({...config,args:['-e','console.log("Done")']});
  assert.equal(await prose(b,q),null);
 }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});
