// Optional executable metadata-only local helper. The launcher must verify
// the reviewed revision, exact local metadata scope and Node permissions.
// Never opens private identity keys, SSH connections or network sockets.
import fs from 'node:fs';
import path from 'node:path';
import {projectTrustProfiles,knownHostCandidates} from './remote-selection.mjs';
const reject=()=>{throw Error('Remote metadata discovery rejected');};
const bounded=1048576;
function boundary(){
 if(!process.permission||process.permission.has('fs.read')||process.permission.has('fs.write')||
   process.permission.has('child')||process.permission.has('worker'))reject();
}
function directory(p){
 const real=fs.realpathSync(p);
 if(path.relative(path.resolve(p),real)!==''||!fs.lstatSync(real).isDirectory())reject();
 return real;
}
function ensureFile(dir,name){
 if(path.basename(name)!==name)reject();
 const file=path.join(dir,name),st=fs.lstatSync(file);
 if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1||st.size>bounded||path.relative(file,fs.realpathSync(file))!=='')reject();
 return {file,st};
}
function readExact(dir,name){
 const {file,st}=ensureFile(dir,name);
 const fd=fs.openSync(file,fs.constants.O_RDONLY|(process.platform==='win32'?0:(fs.constants.O_NOFOLLOW??0)));
 const same=b=>b.isFile()&&b.nlink===1&&b.dev===st.dev&&b.ino===st.ino&&b.size===st.size&&b.mtimeMs===st.mtimeMs;
 try{
   if(!same(fs.fstatSync(fd)))reject();
   const bytes=Buffer.alloc(st.size);let n=0;
   while(n<bytes.length){const c=fs.readSync(fd,bytes,n,bytes.length-n,n);if(!c)reject();n+=c;}
   if(!same(fs.fstatSync(fd))||!same(fs.lstatSync(file)))reject();
   return bytes.toString('utf8');
 }finally{fs.closeSync(fd);}
}
try{
 boundary();
 const [mode,locator,aliasesJson,name]=process.argv.slice(2);
 const aliases=JSON.parse(aliasesJson??'null');
 const dir=mode==='profiles'?directory(locator):path.resolve(locator);
 if(process.permission.has('fs.write',dir)||process.permission.has('fs.write',path.join(dir,'audit-denied-canary')))reject();
 if(mode==='profiles'&&process.argv.length===5){
   const entries=fs.readdirSync(dir,{withFileTypes:true});
   const names=projectTrustProfiles(entries.filter(e=>e.isFile()&&!e.isSymbolicLink()).map(e=>e.name),aliases);
   const profiles=names.filter(n=>{try{ensureFile(dir,n);return true;}catch{return false;}});
   console.log(JSON.stringify({profiles,rejected:names.length-profiles.length,credentialContentsRead:false}));
 }else if(mode==='endpoints'&&process.argv.length===6){
   if(projectTrustProfiles([name],aliases).length!==1)reject();
   const result=knownHostCandidates(readExact(dir,name));
   console.log(JSON.stringify({...result,credentialContentsRead:false,authorizationVerified:false}));
 }else reject();
}catch{console.error('Remote metadata discovery rejected; verify reviewed helper and exact authorized grants.');process.exitCode=1;}
