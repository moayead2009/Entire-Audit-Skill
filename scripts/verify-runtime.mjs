// Trusted verifier: invoke from a separately authenticated reviewed copy, not
// from the package being checked. A digest stored only in that package is not trust.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const sha=b=>createHash('sha256').update(b).digest('hex');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const safe=x=>typeof x==='string'&&x.length<=512&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(x)&&!x.split('/').some(p=>p==='.'||p==='..');
const fail=code=>{const e=Error(code);e.code=code;throw e;};
function read(root,relative,limit=16*1024*1024){
 if(!safe(relative))fail('UNSAFE_PATH');
 const f=path.join(root,...relative.split('/'));
 if(path.relative(f,fs.realpathSync(f))!=='')fail('LINK_OR_ESCAPE');
 const st=fs.lstatSync(f);
 if(!st.isFile()||st.nlink!==1||st.size>limit)fail('UNSAFE_FILE');
 const fd=fs.openSync(f,fs.constants.O_RDONLY|(process.platform==='win32'?0:(fs.constants.O_NOFOLLOW??0)));
 try{
   const same=s=>s.isFile()&&s.nlink===1&&s.dev===st.dev&&s.ino===st.ino&&s.size===st.size&&s.mtimeMs===st.mtimeMs;
   if(!same(fs.fstatSync(fd)))fail('FILE_CHANGED');
   const b=Buffer.alloc(st.size);let offset=0;
   while(offset<b.length){const n=fs.readSync(fd,b,offset,b.length-offset,offset);if(!n)fail('FILE_CHANGED');offset+=n;}
   if(!same(fs.fstatSync(fd))||!same(fs.lstatSync(f)))fail('FILE_CHANGED');
   return b;
 }finally{fs.closeSync(fd);}
}
export function verifyRuntime(locator,expectedManifestSha){
 if(!digest(expectedManifestSha))fail('EXTERNAL_MANIFEST_DIGEST_REQUIRED');
 const root=fs.realpathSync(locator);
 if(path.relative(path.resolve(locator),root)!==''||!fs.lstatSync(root).isDirectory())fail('UNSAFE_ROOT');
 const raw=read(root,'RUNTIME-MANIFEST.json',2*1024*1024);
 if(sha(raw)!==expectedManifestSha)fail('MANIFEST_DIGEST_MISMATCH');
 const m=JSON.parse(raw);
 if(m.format_version!==1||!Array.isArray(m.files)||m.files.length<100||m.files.length>1000)fail('INCOMPLETE_MANIFEST');
 const records=new Map();
 for(const r of m.files){
   if(!r||!safe(r.path)||r.path==='RUNTIME-MANIFEST.json'||records.has(r.path.toLowerCase())||!safe(r.source)||
     !Number.isSafeInteger(r.bytes)||r.bytes<0||r.bytes>16*1024*1024||!digest(r.sha256)||
     r.path!==(r.source==='runtime-package.json'?'package.json':r.source))fail('INVALID_MANIFEST_RECORD');
   records.set(r.path.toLowerCase(),r);
 }
 const mandatory=['SKILL.md','STARTUP-CONTRACT.md','docs/NATIVE-ADAPTER.md','skill.yaml','LICENSE','NOTICE.md','package.json','package-lock.json','runtime-files.json','scripts/verify-runtime.mjs','references/manifest.json','references/sections-01-42.md','references/sections-43-70.md','references/EXECUTION-PROTOCOL.md','references/OPERATING-RULES.md','references/control-checklist.json'];
 if(mandatory.some(p=>!records.has(p.toLowerCase())))fail('REQUIRED_FILE_MISSING');
 const allowed=JSON.parse(read(root,'runtime-files.json',1024*1024));
 if(!Array.isArray(allowed)||allowed.some(p=>!safe(p))||new Set(allowed).size!==allowed.length||
    allowed.length!==records.size||allowed.some(p=>records.get((p==='runtime-package.json'?'package.json':p).toLowerCase())?.source!==p))fail('ALLOWLIST_MISMATCH');
 if([...records.values()].filter(r=>r.path.startsWith('references/domains/')).length!==82)fail('DOMAIN_FILES_MISSING');
 const seen=new Set();let total=0;
 function walk(dir,depth=0){
   if(depth>16)fail('TREE_DEPTH');
   for(const item of fs.readdirSync(dir,{withFileTypes:true})){
     const f=path.join(dir,item.name),rel=path.relative(root,f).split(path.sep).join('/');
     if(!safe(rel)||path.relative(f,fs.realpathSync(f))!=='')fail('LINK_OR_ESCAPE');
     const st=fs.lstatSync(f);
     if(st.isDirectory()){if(![...records.values()].some(r=>r.path.startsWith(rel+'/')))fail('EXTRA_DIRECTORY');walk(f,depth+1);continue;}
     if(rel==='RUNTIME-MANIFEST.json'){if(!st.isFile()||st.nlink!==1)fail('UNSAFE_FILE');continue;}
     const rec=records.get(rel.toLowerCase());
     if(!rec||rec.path!==rel||seen.has(rel))fail('EXTRA_OR_DUPLICATE_FILE');
     const b=read(root,rel);
     if(b.length!==rec.bytes||sha(b)!==rec.sha256)fail('FILE_DIGEST_MISMATCH');
     total+=b.length;if(total>128*1024*1024)fail('TOTAL_LIMIT');
     seen.add(rel);
   }
 }
 walk(root);
 if(seen.size!==records.size||sha(read(root,'RUNTIME-MANIFEST.json',2*1024*1024))!==expectedManifestSha)fail('INCOMPLETE_OR_CHANGED_PACKAGE');
 const sections=JSON.parse(read(root,'references/manifest.json'));
 if(!Array.isArray(sections)||sections.length!==164||new Set(sections.map(r=>r.heading)).size!==164)fail('SECTION_MANIFEST_MISMATCH');
 return {status:'VERIFIED_BYTES',manifest_sha256:expectedManifestSha,verified_files:seen.size,original_sections:164,authorization_verified:false,native_execution_verified:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
   if(process.argv.length!==4)fail('USAGE');
   console.log(JSON.stringify(verifyRuntime(process.argv[2],process.argv[3])));
 }catch(e){console.log(JSON.stringify({status:'REJECTED',code:/^[A-Z_]+$/.test(e.code??'')?e.code:'READ_OR_PARSE_FAILED'}));process.exitCode=1;}
}
