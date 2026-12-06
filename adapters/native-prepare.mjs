// Optional trusted preparation adapter. Do not install/execute automatically
// from a project. No arbitrary subprocess arguments or project execution.
import fs from 'node:fs';
import path from 'node:path';
import {inflateRawSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import {reconcileTrackedInventory} from '../scripts/inventory-reconcile.mjs';
import {verifyRuntime} from '../scripts/verify-runtime.mjs';
import {structuralPage} from '../scripts/structural-projection.mjs';
import {authority,resolve,plan,native,read,canonical,contains,entryPath,sha,hex,fail,git,gh,blobHash,maxBlob,maxTotal,neutral} from './native-source.mjs';
const write=(p,b)=>fs.writeFileSync(p,b,{flag:'wx',mode:0o600});
function privateDir(p){
 const s=fs.lstatSync(canonical(p,'dir'));
 if(process.platform==='win32')fail('NATIVE_WINDOWS_ACL_ADAPTER_REQUIRED');
 if(s.uid!==process.getuid()||(s.mode&0o077)!==0)fail('PRIVATE_DIRECTORY_REQUIRED');
 if(process.platform==='darwin'){
   const r=spawnSync('/bin/ls',['-lde',p],{cwd:neutral,env:{PATH:'/usr/bin:/bin',LC_ALL:'C'},encoding:'utf8',timeout:5000,maxBuffer:8192,windowsHide:true,shell:false});
   // Reject an extended ACL, unknown output or unexpected extra lines.
   if(r.status!==0||r.stdout.trimEnd().split('\n').length!==1||!/^d[rwx-]{9}(?:@)?\s/.test(r.stdout))fail('PRIVATE_ACL_UNVERIFIED');
 }
 return p;
}
function makeDir(p){fs.mkdirSync(p,{mode:0o700});return privateDir(p);}
function ensureParents(root,parts){
 let here=root;for(const part of parts){here=path.join(here,part);if(!contains(root,here))fail('PATH_ESCAPE');if(!fs.existsSync(here))makeDir(here);else privateDir(here);}
 return here;
}
function writeBlob(root,e,b){
 if(!entryPath(e.path)||b.length>maxBlob||blobHash(b,e.oid.length)!==e.oid)fail('ACQUIRED_BLOB_MISMATCH');
 const parts=e.path.split('/'),name=parts.pop(),parent=ensureParents(root,parts);
 write(path.join(parent,name),b); // deliberately never mark a project file executable
}
function batchBlobs(scope,a,writeOne){
 const entries=a.entries.filter(e=>['100644','100755'].includes(e.mode));
 const unique=[...new Set(entries.map(e=>e.oid))];
 const input=Buffer.from(unique.join('\n')+(unique.length?'\n':''));
 if(!unique.length)return;
 const result=git(scope,['cat-file','--batch'],{input,limit:maxTotal+4*1024*1024,timeout:120000});
 let offset=0,total=0;const objects=new Map();
 for(const object of unique){
   const newline=result.indexOf(10,offset);if(newline<0||newline-offset>200)fail('INVALID_BLOB_RESPONSE');
   const fields=result.toString('ascii',offset,newline).split(' ');
   if(fields.length!==3||fields[0]!==object||fields[1]!=='blob'||!/^\d+$/.test(fields[2]))fail('INVALID_BLOB_RESPONSE');
   const size=Number(fields[2]);if(!Number.isSafeInteger(size)||size>maxBlob||newline+1+size>=result.length)fail('BLOB_SIZE_LIMIT');
   const bytes=result.subarray(newline+1,newline+1+size);
   offset=newline+1+size;if(result[offset++]!==10||blobHash(bytes,object.length)!==object)fail('ACQUIRED_BLOB_MISMATCH');
   objects.set(object,bytes);
 }
 if(offset!==result.length)fail('EXTRA_BLOB_RESPONSE');
 for(const e of entries){const bytes=objects.get(e.oid);total+=bytes.length;if(total>maxTotal)fail('ACQUISITION_SIZE_LIMIT');writeOne(e,bytes);}
}
// Parse the central directory of a bounded ordinary ZIP archive in memory.
// Reject ZIP64, encryption, duplicate/colliding paths, invalid sizes,
// unsupported compression, traversal, extra or missing tracked regular
// files. Never extract executable/link metadata; verify each Git blob.
export function zipBlobs(buffer,a,writeOne){
 if(!Buffer.isBuffer(buffer)||buffer.length>maxTotal||buffer.length<22)fail('ZIP_SIZE_LIMIT');
 let end=-1;
 for(let p=buffer.length-22;p>=Math.max(0,buffer.length-65557);p--){
   if(buffer.readUInt32LE(p)===0x06054b50&&p+22+buffer.readUInt16LE(p+20)===buffer.length){end=p;break;}
 }
 if(end<0||buffer.readUInt16LE(end+4)!==0||buffer.readUInt16LE(end+6)!==0)fail('UNSUPPORTED_ZIP');
 const count=buffer.readUInt16LE(end+10),size=buffer.readUInt32LE(end+12),start=buffer.readUInt32LE(end+16);
 if(count!==buffer.readUInt16LE(end+8)||count===65535||count>50000||start+size!==end)fail('UNSUPPORTED_ZIP');
 const tracked=new Map(a.entries.map(e=>[e.path,e])),written=new Set(),names=new Set();
 let p=start,total=0,root=null;
 for(let i=0;i<count;i++){
   if(p+46>end||buffer.readUInt32LE(p)!==0x02014b50)fail('INVALID_ZIP_DIRECTORY');
   const flags=buffer.readUInt16LE(p+8),method=buffer.readUInt16LE(p+10),packed=buffer.readUInt32LE(p+20),length=buffer.readUInt32LE(p+24),nameLength=buffer.readUInt16LE(p+28),extra=buffer.readUInt16LE(p+30),comment=buffer.readUInt16LE(p+32),local=buffer.readUInt32LE(p+42);
   if(flags&1||flags&0x40||!nameLength||p+46+nameLength+extra+comment>end||buffer.readUInt16LE(p+34)!==0)fail('UNSUPPORTED_ZIP_ENTRY');
   const name=new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(p+46,p+46+nameLength));
   p+=46+nameLength+extra+comment;
   const slash=name.indexOf('/');if(slash<1||!entryPath(name.slice(0,slash)))fail('ZIP_ROOT_MISMATCH');
   if(root===null)root=name.slice(0,slash);else if(root!==name.slice(0,slash))fail('ZIP_ROOT_MISMATCH');
   const rel=name.slice(slash+1),directory=name.endsWith('/');
   if(directory&&rel==='')continue;
   const normalized=directory?rel.slice(0,-1):rel;
   if(!entryPath(normalized)||names.has(normalized.normalize('NFC').toLowerCase()))fail('ZIP_PATH_COLLISION');
   names.add(normalized.normalize('NFC').toLowerCase());
   if(directory){
     if(length!==0||!a.entries.some(e=>e.path===normalized&&e.mode==='160000'||e.path.startsWith(normalized+'/')))fail('EXTRA_ZIP_DIRECTORY');
     continue;
   }
   const e=tracked.get(rel);
   if(!e)fail('EXTRA_ZIP_ENTRY');
   if(!['100644','100755'].includes(e.mode)){continue;} // metadata-only special entry
   if(length>maxBlob||packed>maxTotal||local+30>start||buffer.readUInt32LE(local)!==0x04034b50)fail('ZIP_ENTRY_LIMIT');
   const localFlags=buffer.readUInt16LE(local+6),localMethod=buffer.readUInt16LE(local+8),localNameLength=buffer.readUInt16LE(local+26),localExtra=buffer.readUInt16LE(local+28);
   const dataStart=local+30+localNameLength+localExtra;
   if(localFlags!==flags||localMethod!==method||dataStart+packed>start||
      !buffer.subarray(local+30,local+30+localNameLength).equals(Buffer.from(name,'utf8')))fail('ZIP_HEADER_MISMATCH');
   const compressed=buffer.subarray(dataStart,dataStart+packed);
   let b;if(method===0)b=compressed;else if(method===8)b=inflateRawSync(compressed,{maxOutputLength:Math.max(1,length)});else fail('UNSUPPORTED_ZIP_COMPRESSION');
   if(b.length!==length||blobHash(b,e.oid.length)!==e.oid)fail('ACQUIRED_BLOB_MISMATCH');
   total+=b.length;if(total>maxTotal)fail('ACQUISITION_SIZE_LIMIT');
   writeOne(e,b);written.add(rel);
 }
 if(p!==end||a.entries.some(e=>['100644','100755'].includes(e.mode)&&!written.has(e.path)))fail('INCOMPLETE_ARCHIVE');
 return written.size;
}
function acquire(scope,a,root,decision){
 let count=0;
 const put=(e,b)=>{writeBlob(root,e,b);count++;};
 if(decision.status==='CURRENT_LOCAL'){
   const c=scope.checkouts.find(c=>c.id===decision.selected);let total=0;
   if(!c)fail('CHECKOUT_NOT_SELECTED');
   for(const e of a.entries){
     if(!['100644','100755'].includes(e.mode))continue;
     const b=read(path.join(c.path,...e.path.split('/')),maxBlob);total+=b.length;if(total>maxTotal)fail('ACQUISITION_SIZE_LIMIT');put(e,b);
   }
 }else if(a.provider==='local-bare')batchBlobs(scope,a,put);
 else if(a.provider==='github'){
   const bytes=gh(scope,'repos/'+scope.authority.locator+'/zipball/'+a.revision,maxTotal);
   zipBlobs(bytes,a,put);
 }else fail('UNSUPPORTED_ACQUISITION');
 return count;
}
const helperPath=scope=>path.join(scope.skill.root,'scripts','prepare-static.mjs');
function callNode(scope,args,limit=8*1024*1024){
 const out=native(scope,'node',args,{limit,timeout:120000});
 let v;try{v=JSON.parse(out.toString('utf8'));}catch{fail('INVALID_HELPER_RECEIPT');}
 return v;
}
function grants(reads,writes=[]){
 return ['--permission',...reads.map(p=>'--allow-fs-read='+p),...writes.map(p=>'--allow-fs-write='+p)];
}
function verifySyntheticBoundary(scope,root){
 const src=makeDir(path.join(root,'boundary-source')),dest=makeDir(path.join(root,'boundary-dest')),outside=makeDir(path.join(root,'boundary-outside'));
 const a=path.join(src,'canary'),b=path.join(outside,'canary');write(a,'fixture-source');write(b,'fixture-outside');
 const code="import fs from 'node:fs';import {spawnSync} from 'node:child_process';import path from 'node:path';const [s,d,o]=process.argv.slice(1);const denied=f=>{try{f();return false}catch(e){return e.code==='ERR_ACCESS_DENIED'}};const r={read:fs.readFileSync(path.join(s,'canary'),'utf8')==='fixture-source',write:(fs.writeFileSync(path.join(d,'canary'),'fixture-dest'),true),source_write_denied:denied(()=>fs.writeFileSync(path.join(s,'deny'),'fixture')),outside_read_denied:denied(()=>fs.readFileSync(path.join(o,'canary'))),outside_write_denied:denied(()=>fs.writeFileSync(path.join(o,'deny'),'fixture')),child_denied:denied(()=>spawnSync(process.execPath,['--version']))};console.log(JSON.stringify(r));";
 const r=callNode(scope,[...grants([src,dest],[dest]),'--input-type=module','-e',code,src,dest,outside]);
 if(Object.keys(r).length!==6||!Object.values(r).every(v=>v===true))fail('SYNTHETIC_BOUNDARY_FAILED');
 if(fs.existsSync(path.join(src,'deny'))||fs.existsSync(path.join(outside,'deny')))fail('SYNTHETIC_BOUNDARY_FAILED');
 return r;
}
function inspect(scope,work,baseline){
 const helper=helperPath(scope);
 return callNode(scope,[...grants([helper,work]),helper,'inspect',work,baseline]);
}
function screen(scope,source,work){
 const helper=helperPath(scope);
 return callNode(scope,[...grants([helper,source,work],[work]),helper,'prepare',source,work]);
}
function setup(scope,digest,approvedPlan){
 if(!hex(approvedPlan)||!scope.skill||!scope.workspace)fail('EXACT_APPROVAL_REQUIRED');
 verifyRuntime(scope.skill.root,scope.skill.manifestSha);
 const decision=resolve(scope),p=plan(scope,digest,decision);
 if(!p||p.plan_sha256!==approvedPlan)fail('APPROVED_PLAN_CHANGED');
 privateDir(scope.workspace.parent);
 const target=makeDir(path.join(scope.workspace.parent,scope.workspace.name));
 const actions=[];let phase='verify-synthetic-boundary';
 try{
   const boundary=verifySyntheticBoundary(scope,target);actions.push({action:phase,status:'COMPLETED'});
   const work=makeDir(path.join(target,'screened'));
   let source,tree=null,acquired=null;
   if(decision.baseline){
     phase='acquire-immutable-source';tree=authority(scope);
     if(tree.ref!==decision.baseline.ref||tree.revision!==decision.baseline.revision||tree.tree!==decision.baseline.tree)fail('AUTHORITY_DRIFT');
     source=makeDir(path.join(target,'acquired'));
     acquired=acquire(scope,tree,source,decision);
     actions.push({action:phase,status:'COMPLETED',regular_files:acquired});
   }else{phase='select-explicit-local-root';source=scope.checkouts[0].path;actions.push({action:phase,status:'COMPLETED'});}
   phase='restricted-screening';const prepared=screen(scope,source,work);
   if(!hex(prepared.baseline))fail('INVALID_HELPER_RECEIPT');actions.push({action:phase,status:'COMPLETED'});
   phase='restricted-inspection';const checked=inspect(scope,work,prepared.baseline);
   if(checked.baseline!==prepared.baseline||checked.read_only_process!==true||checked.semantic_review_complete!==false)fail('INVALID_HELPER_RECEIPT');
   actions.push({action:phase,status:'COMPLETED'});
   const manifest=read(path.join(work,'inventory.json'),maxTotal),inventory=JSON.parse(manifest);
   let counts=null,treeSha=null;
   if(tree){
     phase='tracked-inventory-reconciliation';
     const privateTree={revision:tree.revision,tree:tree.tree,entries:tree.entries.map(e=>({path:e.path,mode:e.mode,oid:e.oid}))};
     const bytes=Buffer.from(JSON.stringify(privateTree));
     write(path.join(target,'tracked-tree.json'),bytes);treeSha=sha(bytes);
     counts=reconcileTrackedInventory(privateTree,inventory,{...decision.baseline,baseline:prepared.baseline});
     // Links and submodules are deliberately not materialized. Missing
     // special entries remain explicit outstanding inventory obligations.
     actions.push({action:phase,status:'COMPLETED',reconciled:counts.reconciled});
   }
   const receipt={format_version:1,scope_sha256:digest,plan_sha256:approvedPlan,baseline:prepared.baseline,source_baseline:decision.baseline,
     manifest_sha256:sha(manifest),tracked_tree_sha256:treeSha,acquired_regular_files:acquired,screened_files:prepared.screened_files,screened_lines:prepared.screened_lines,
     blocked_units:prepared.blocked_units,synthetic_boundary:boundary,inspection_read_only:true,semantic_review_complete:false,runtime_tests_executed:0};
   const bytes=Buffer.from(JSON.stringify(receipt));write(path.join(target,'preparation-receipt.json'),bytes);
   return {status:'PREPARED_PARTIAL',actions,receipt_sha256:sha(bytes),...receipt,inventory:counts,ready:false,verified_whole_agent_isolation:false};
 }catch(e){
   actions.push({action:phase,status:'BLOCKED',reason:e.auditCode??'PREPARATION_FAILED'});
   return {status:'PREPARATION_PARTIAL_OR_BLOCKED',actions,ready:false,semantic_review_complete:false,remaining_plan_actions:p.actions.filter(x=>!actions.some(a=>a.action===x)),workspace_created:true};
 }
}
function recheck(scope,digest,receiptSha){
 if(!hex(receiptSha)||!scope.skill||!scope.workspace)fail('EXTERNAL_RECEIPT_REQUIRED');
 verifyRuntime(scope.skill.root,scope.skill.manifestSha);
 const target=privateDir(path.join(scope.workspace.parent,scope.workspace.name)),work=privateDir(path.join(target,'screened'));
 const bytes=read(path.join(target,'preparation-receipt.json'),65536);
 if(sha(bytes)!==receiptSha)fail('PREPARATION_RECEIPT_MISMATCH');
 const receipt=JSON.parse(bytes);
 if(receipt.scope_sha256!==digest||!hex(receipt.baseline))fail('PREPARATION_SCOPE_MISMATCH');
 const checked=inspect(scope,work,receipt.baseline);
 const manifest=read(path.join(work,'inventory.json'),maxTotal);
 if(sha(manifest)!==receipt.manifest_sha256||checked.baseline!==receipt.baseline)fail('SNAPSHOT_MANIFEST_MISMATCH');
 let counts=null,trackedTree=null;
 if(receipt.tracked_tree_sha256){
   const tree=read(path.join(target,'tracked-tree.json'),maxTotal);
   if(sha(tree)!==receipt.tracked_tree_sha256)fail('TRACKED_TREE_MISMATCH');
   trackedTree=JSON.parse(tree);
   counts=reconcileTrackedInventory(trackedTree,JSON.parse(manifest),{...receipt.source_baseline,baseline:receipt.baseline});
 }
 return {target,work,receipt,checked,counts,tree:trackedTree,manifest:JSON.parse(manifest)};
}
function reconcile(scope,digest,receiptSha){
 const x=recheck(scope,digest,receiptSha);
 return {status:'PREPARATION_REVERIFIED',inventory:x.counts,screened_files:x.checked.screened_files,screened_lines:x.checked.screened_lines,
   semantic_review_complete:false,semantic_review_verified_files:0,runtime_tests_executed:0,ready:false};
}
function detectRuntime(scope,digest,receiptSha){
 const x=recheck(scope,digest,receiptSha),byPath=new Map(x.manifest.entries.filter(r=>r.status==='SCREENED_COPY').map(r=>[r.relative,r]));
 const root=path.join(x.work,'snapshot'),stack=new Set(),services=new Set(),locks=[],scripts=[];
 const known=['next','react','vue','express','fastify','nestjs','@nestjs/core','drizzle-orm','@prisma/client','prisma','pg','postgres','mysql2','sqlite3','better-sqlite3','redis','ioredis','playwright','@playwright/test','puppeteer','nodemailer'];
 function get(name){const row=byPath.get(name);if(!row)return null;const bytes=read(path.join(root,name),maxBlob);if(sha(bytes)!==row.sha256)fail('SNAPSHOT_FILE_MISMATCH');return bytes;}
 const pkg=get('package.json');if(pkg){
   const data=JSON.parse(pkg),dep={...data.dependencies,...data.devDependencies};
   stack.add('node');for(const k of known)if(Object.hasOwn(dep,k))stack.add(k);
   if(Object.hasOwn(dep,'pg')||Object.hasOwn(dep,'postgres'))services.add('postgresql');
   if(Object.hasOwn(dep,'mysql2'))services.add('mysql');
   if(Object.hasOwn(dep,'redis')||Object.hasOwn(dep,'ioredis'))services.add('redis');
   if(Object.hasOwn(dep,'nodemailer'))services.add('synthetic-mail-sink');
   for(const k of ['build','start','dev','test','test:e2e','lint'])if(typeof data.scripts?.[k]==='string')scripts.push(k);
 }
 for(const [name,kind] of [['composer.json','php'],['pyproject.toml','python'],['requirements.txt','python'],['go.mod','go'],['Cargo.toml','rust'],['pom.xml','java'],['Gemfile','ruby']])if(byPath.has(name))stack.add(kind);
 for(const name of ['package-lock.json','pnpm-lock.yaml','yarn.lock','composer.lock','poetry.lock','uv.lock','go.sum','Cargo.lock','Gemfile.lock'])if(byPath.has(name))locks.push(name);
 return {status:'RUNTIME_REQUIREMENTS_DISCOVERED',stack:[...stack],synthetic_services:[...services],lock_files:locks,declared_script_names:scripts,dockerfile_screened:byPath.has('Dockerfile'),compose_screened:byPath.has('compose.yaml')||byPath.has('docker-compose.yml'),application_ready:false,runtime_tests_executed:0,requires_reviewed_stack_adapter:true};
}
export {setup,reconcile,detectRuntime};

function inventoryPage(scope,digest,receiptSha,start,count){
 if(!Number.isSafeInteger(start)||start<1||!Number.isSafeInteger(count)||count<1||count>200)fail('INVALID_PAGE');
 const x=recheck(scope,digest,receiptSha),rows=[];
 if(x.tree){
   const byPath=new Map(x.manifest.entries.map(r=>[r.relative,r])),subtrees=new Set(x.manifest.entries.filter(r=>r.status==='BLOCKED_SUBTREE').map(r=>r.relative));
   for(const [i,e] of x.tree.entries.entries()){
     const r=byPath.get(e.path);
     let state=r&&r.status!=='BLOCKED_SUBTREE'?r.status:null;
     if(!state){
       let prefix=e.path,excluded=false;
       while(prefix){if(subtrees.has(prefix)){excluded=true;break;}const at=prefix.lastIndexOf('/');prefix=at<0?'':prefix.slice(0,at);}
       state=excluded?'WITHIN_EXCLUDED_SUBTREE':'MISSING_TRACKED_ENTRY';
     }
     rows.push({tracked_id:'T-'+String(i+1).padStart(6,'0'),screening_id:r?.id??null,mode:e.mode,status:state,semantic_review_complete:false});
   }
 }else for(const r of x.manifest.entries)rows.push({screening_id:r.id,status:r.status,kind:r.kind,semantic_review_complete:false});
 if(rows.length&&start>rows.length||!rows.length&&start!==1)fail('INVALID_PAGE');
 const slice=rows.slice(start-1,start-1+count);
 return {status:'INVENTORY_PAGE',denominator:x.tree?'authoritative-tracked-entries':'discovered-inventory-units',total:rows.length,rows:slice,next_start:start-1+slice.length<rows.length?start+slice.length:null,semantic_review_complete:false};
}
function structurePage(scope,digest,receiptSha,fileId,start,count){
 if(typeof fileId!=='string'||!/^F-\d{6}$/.test(fileId))fail('INVALID_SCREENING_ID');
 const x=recheck(scope,digest,receiptSha),row=x.manifest.entries.find(r=>r.id===fileId);
 if(!row||!entryPath(row.relative))fail('UNREVIEWABLE_FILE_ID');
 const allowed=new Set(['.js','.mjs','.cjs','.ts','.tsx','.jsx','.py','.php','.rb','.go','.rs','.java','.cs','.sql','.swift','.kt','.cpp','.c','.h','.sh','.ps1','.vue','.svelte','.prisma','.tf']);
 if(!allowed.has(path.extname(row.relative).toLowerCase()))fail('STRUCTURAL_PROJECTION_TYPE_UNSUPPORTED');
 let bytes;
 if(row.status==='SCREENED_COPY'){
   bytes=read(path.join(x.work,'snapshot',...row.relative.split('/')),maxBlob);
   if(sha(bytes)!==row.sha256)fail('SNAPSHOT_FILE_MISMATCH');
 }else if(row.status==='BLOCKED_SENSITIVE_PATTERN'&&x.tree){
   const e=x.tree.entries.find(e=>e.path===row.relative);
   if(!e||!['100644','100755'].includes(e.mode)||!e.oid)fail('PINNED_FILE_UNAVAILABLE');
   // Only a code file already acquired to the approved private workspace
   // can be structurally projected. Never read withheld credential stores.
   bytes=read(path.join(x.target,'acquired',...row.relative.split('/')),maxBlob);
   if(blobHash(bytes,e.oid.length)!==e.oid)fail('ACQUIRED_BLOB_MISMATCH');
 }else fail('STRUCTURAL_PROJECTION_BLOCKED');
 const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 return {status:'STRUCTURE_PAGE',screening_id:fileId,source_screening_status:row.status,...structuralPage(text,start,count)};
}
export {inventoryPage,structurePage};
