// POSIX-only private local persistence. No network, subprocess or project I/O.
// Host must separately verify this is an authorized audit-owned workspace,
// outside project/webroot, and not shared or synchronized.
import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
const fail=()=>{throw Error('Private checkpoint boundary or integrity failure');};
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const maxBytes=64*1024*1024;
export function openPrivateStore(directory,queueDigest) {
  if(process.platform==='win32'||typeof process.getuid!=='function'||!path.isAbsolute(directory)||
      !/^[a-f0-9]{64}$/.test(queueDigest))fail();
  const dir=fs.realpathSync(directory), st=fs.lstatSync(directory);
  if(dir!==path.resolve(directory)||!st.isDirectory()||st.isSymbolicLink()||
      st.uid!==process.getuid()||(st.mode&0o077)!==0)fail();
  const current=path.join(dir,'continuation.json'), previous=path.join(dir,'continuation.previous.json');
  const lock=path.join(dir,'continuation.lock'), inflight=path.join(dir,'continuation.inflight.json');
  let fd;
  try{fd=fs.openSync(lock,'wx',0o600);fs.writeFileSync(fd,String(process.pid)+'\n');fs.fsyncSync(fd);}
  catch{if(fd!==undefined)fs.closeSync(fd);fail();}
  let closed=false;
  const ensure=()=>{if(closed)fail();};
  function load(file=current){
    ensure();
    let h;try{h=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);}
    catch(e){if(e.code==='ENOENT')return null;fail();}
    try{
      const x=fs.fstatSync(h);
      if(!x.isFile()||x.uid!==process.getuid()||(x.mode&0o077)!==0||x.size>maxBytes||x.nlink!==1)fail();
      const row=JSON.parse(fs.readFileSync(h,'utf8'));
      if(row.queueDigest!==queueDigest||row.digest!==digest(row.checkpoint))fail();
      return row.checkpoint;
    }finally{fs.closeSync(h);}
  }
  function atomic(file,row){
    const data=JSON.stringify(row)+'\n';if(Buffer.byteLength(data)>maxBytes)fail();
    const temp=path.join(dir,'.continuation-'+randomBytes(16).toString('hex'));
    const h=fs.openSync(temp,'wx',0o600);
    try{fs.writeFileSync(h,data);fs.fsyncSync(h);}finally{fs.closeSync(h);}
    try{
      fs.renameSync(temp,file);
      const d=fs.openSync(dir,'r');try{fs.fsyncSync(d);}finally{fs.closeSync(d);}
    }finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}
  }
  return {
    loadCheckpoint:()=>load(),
    loadPrevious:()=>load(previous),
    loadInflight:()=>load(inflight),
    beginBatch:batch=>{
      ensure();if(load(inflight)!==null)fail();
      if(!Array.isArray(batch)||!batch.length||batch.some(x=>typeof x!=='string'||!(/^[A-Z]+-[a-f0-9]{64}$/).test(x)))fail();
      atomic(inflight,{queueDigest,checkpoint:batch,digest:digest(batch)});
    },
    finishBatch:()=>{
      ensure();if(load(inflight)===null)return;
      fs.unlinkSync(inflight);
      const h=fs.openSync(dir,'r');try{fs.fsyncSync(h);}finally{fs.closeSync(h);}
    },
    saveCheckpoint:checkpoint=>{
      ensure();
      const old=load();
      if(old!==null&&digest(old)!==digest(checkpoint)){
        if(old.planDigest!==checkpoint.planDigest||
           !Array.isArray(old.receipts)||!Array.isArray(checkpoint.receipts)||
           old.receipts.length>checkpoint.receipts.length||
           old.receipts.some((r,i)=>digest(r)!==digest(checkpoint.receipts[i])))fail();
        atomic(previous,{queueDigest,checkpoint:old,digest:digest(old)});
      }
      atomic(current,{queueDigest,checkpoint,digest:digest(checkpoint)});
      if(digest(load())!==digest(checkpoint))fail();
    },
    close:()=>{if(!closed){closed=true;fs.closeSync(fd);fs.unlinkSync(lock);}}
  };
}
