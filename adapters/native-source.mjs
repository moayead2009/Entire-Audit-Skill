// Optional TRUSTED HOST adapter. This file is not installed in the passive
// skill runtime. It executes only reviewed native metadata operations and
// must be launched by an authorized host, not treated as an agent sandbox.
// No shell, arbitrary commands, project code, credentials in outputs or
// configuration evaluation. A scope digest binds bytes; it is NOT approval.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolveSource} from '../scripts/source-selection.mjs';
const self=fileURLToPath(import.meta.url), neutral=path.dirname(self);
const maxMeta=16*1024*1024,maxBlob=4*1024*1024,maxTotal=128*1024*1024;
const sha=b=>createHash('sha256').update(b).digest('hex');
const hex=(x,n=64)=>typeof x==='string'&&new RegExp('^[a-f0-9]{'+n+'}$').test(x);
const oid=x=>hex(x,40)||hex(x,64);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const fail=code=>{const e=new Error(code);e.auditCode=code;throw e;};
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
function keys(o,required,optional=[]){
 if(!plain(o)||required.some(k=>!Object.hasOwn(o,k))||Object.keys(o).some(k=>!required.includes(k)&&!optional.includes(k)))fail('INVALID_SCOPE_FIELDS');
}
function canonical(p,kind){
 if(typeof p!=='string'||!path.isAbsolute(p)||p.length>4096||/[\u0000-\u001f*?]/.test(p))fail('INVALID_LOCATOR');
 const resolved=fs.realpathSync(p);
 if(path.relative(path.resolve(p),resolved)!=='')fail('NONCANONICAL_LOCATOR');
 const s=fs.lstatSync(resolved);
 if(s.isSymbolicLink()||(kind==='dir'?!s.isDirectory():!s.isFile()))fail('UNSAFE_LOCATOR');
 return resolved;
}
function contains(parent,child){const r=path.relative(parent,child);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep));}
function read(p,limit=maxMeta){
 const f=canonical(p,'file'),s=fs.lstatSync(f);
 if(s.nlink!==1||s.size>limit)fail('UNSAFE_READ');
 const fd=fs.openSync(f,fs.constants.O_RDONLY|(process.platform==='win32'?0:(fs.constants.O_NOFOLLOW??0)));
 const same=t=>t.isFile()&&t.nlink===1&&t.dev===s.dev&&t.ino===s.ino&&t.size===s.size&&t.mtimeMs===s.mtimeMs;
 try{
   if(!same(fs.fstatSync(fd)))fail('FILE_CHANGED');
   const b=Buffer.alloc(s.size);let n=0;
   while(n<b.length){const k=fs.readSync(fd,b,n,b.length-n,n);if(!k)fail('FILE_CHANGED');n+=k;}
   if(!same(fs.fstatSync(fd))||!same(fs.lstatSync(f)))fail('FILE_CHANGED');
   return b;
 }finally{fs.closeSync(fd);}
}
function refValid(r){return typeof r==='string'&&r.length<=255&&/^[A-Za-z0-9][A-Za-z0-9_.\/-]*$/.test(r)&&!r.includes('..')&&!r.includes('//')&&!r.endsWith('/')&&!r.endsWith('.')&&!r.split('/').some(x=>x.startsWith('.')||x.endsWith('.lock'));}
function entryPath(p){return typeof p==='string'&&p.length<=1024&&!p.startsWith('/')&&!/[\u0000-\u001f\\:]/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..'&&x.toLowerCase()!=='.git'&&!/[. ]$/.test(x)&&! /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(x));}
function validateEntries(entries){
 if(!Array.isArray(entries)||entries.length>20000)fail('TREE_LIMIT');
 const seen=new Set(),prefixes=new Set();
 for(const e of entries){
   if(!entryPath(e.path)||!oid(e.oid)||!['100644','100755','120000','160000'].includes(e.mode))fail('UNSUPPORTED_TREE_ENTRY');
   const p=e.path.normalize('NFC').toLowerCase();if(seen.has(p)||prefixes.has(p))fail('TREE_PATH_COLLISION');seen.add(p);
   const parts=p.split('/');for(let i=1;i<parts.length;i++){const a=parts.slice(0,i).join('/');if(seen.has(a))fail('TREE_PATH_COLLISION');prefixes.add(a);}
 }
 return entries;
}
function json(b){try{return JSON.parse(b.toString('utf8'));}catch{fail('INVALID_NATIVE_RESPONSE');}}
function envFor(scope,kind){
 const out={LANG:'C',LC_ALL:'C',GIT_TERMINAL_PROMPT:'0',GIT_OPTIONAL_LOCKS:'0',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_CONFIG_COUNT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GH_PROMPT_DISABLED:'1',GH_NO_UPDATE_NOTIFIER:'1',GH_NO_EXTENSION_UPDATE_NOTIFIER:'1'};
 // Existing native authentication is resolved only by the reviewed provider
 // client in its approved profile. No token, NODE_OPTIONS, SSH command,
 // proxy, Git override, pager or arbitrary environment is inherited.
 for(const k of ['SystemRoot','WINDIR','TMP','TEMP','TMPDIR'])if(process.env[k])out[k]=process.env[k];
 if(kind==='gh'){out.HOME=scope.authHome;if(process.platform==='win32')out.USERPROFILE=scope.authHome;out.GH_HOST='github.com';if(scope.ghConfig)out.GH_CONFIG_DIR=scope.ghConfig;}
 out.PATH=[...new Set(Object.values(scope.tools).map(x=>path.dirname(x)).concat(process.platform==='win32'?[path.join(out.SystemRoot??'C:\\Windows','System32')]:['/usr/bin','/bin']))].join(path.delimiter);
 return out;
}
function native(scope,kind,args,{input,limit=maxMeta,timeout=30000}={}){
 const binary=scope.tools[kind];
 if(!binary)fail('NATIVE_TOOL_UNAVAILABLE');
 const r=spawnSync(binary,args,{cwd:neutral,env:envFor(scope,kind),input,encoding:null,maxBuffer:limit,timeout,windowsHide:true,shell:false,stdio:['pipe','pipe','pipe']});
 // Never forward command output, paths, remote diagnostics or raw stderr.
 if(r.error)fail(r.error.code==='ETIMEDOUT'?'NATIVE_TIMEOUT':'NATIVE_EXECUTION_FAILED');
 if(r.status!==0)fail('NATIVE_REQUEST_REJECTED');
 return r.stdout;
}
function loadScope(file,digest){
 if(!hex(digest))fail('SCOPE_DIGEST_REQUIRED');
 const bytes=read(file,256*1024);if(sha(bytes)!==digest)fail('SCOPE_DIGEST_MISMATCH');
 const s=json(bytes);
 if(JSON.stringify(s)!==bytes.toString('utf8').trim())fail('NONCANONICAL_SCOPE_JSON');
 keys(s,['project','round','authority','checkouts','tools'],['authHome','ghConfig','workspace','localOnly','skill','sshProfiles']);
 if(!id(s.project)||!id(s.round)||!Array.isArray(s.checkouts)||s.checkouts.length>20)fail('INVALID_SCOPE');
 keys(s.tools,[],['git','gh','node','docker','ssh','ssh-keygen']);
 for(const [k,v] of Object.entries(s.tools)){
   // Trusted launcher supplies canonical executable paths. A path or hash
   // is not itself proof of the binary's trust or host permission.
   s.tools[k]=canonical(v,'file');
 }
 const names=new Set(['authority']);
 for(const c of s.checkouts){keys(c,['id','path']);if(!id(c.id)||names.has(c.id))fail('INVALID_CHECKOUT_ID');names.add(c.id);if(typeof c.path!=='string'||!path.isAbsolute(c.path)||/[\u0000-\u001f*?]/.test(c.path))fail('INVALID_CHECKOUT_LOCATOR');c.path=path.resolve(c.path);}
 if(s.localOnly!==undefined&&s.localOnly!==true)fail('INVALID_SCOPE');
 if(s.authority===null){
   if(s.localOnly!==true||s.checkouts.length!==1)fail('LOCAL_SCOPE_AMBIGUOUS');s.checkouts[0].path=canonical(s.checkouts[0].path,'dir');
 }else{
   keys(s.authority,['kind','locator'],['ref']);
   if(s.authority.ref!==undefined&&!refValid(s.authority.ref))fail('INVALID_REF');
   if(s.authority.kind==='github'){
     if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}\/[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(s.authority.locator)||s.authority.locator.split('/').some(x=>x==='.'||x==='..'))fail('INVALID_REPOSITORY_ID');
     s.authHome=canonical(s.authHome,'dir');if(s.ghConfig)s.ghConfig=canonical(s.ghConfig,'dir');
   }else if(s.authority.kind==='local-bare'){
     s.authority.locator=canonical(s.authority.locator,'dir');
   }else fail('UNSUPPORTED_AUTHORITY');
 }
 if(s.skill!==undefined){keys(s.skill,['root','manifestSha']);s.skill.root=canonical(s.skill.root,'dir');if(!hex(s.skill.manifestSha))fail('INVALID_SKILL_DIGEST');}
 if(s.workspace!==undefined){
   keys(s.workspace,['parent','name']);
   s.workspace.parent=canonical(s.workspace.parent,'dir');
   if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(s.workspace.name))fail('INVALID_DESTINATION');
   const target=path.join(s.workspace.parent,s.workspace.name);
   const roots=s.checkouts.map(x=>x.path);
   if(s.authority?.kind==='local-bare')roots.push(s.authority.locator);
   roots.push(neutral);if(s.skill)roots.push(s.skill.root);
   if(roots.some(r=>contains(r,target)||contains(target,r)))fail('OVERLAPPING_DESTINATION');
 }
 const prohibited=s.checkouts.map(x=>x.path);if(s.authority?.kind==='local-bare')prohibited.push(s.authority.locator);if(s.workspace)prohibited.push(path.join(s.workspace.parent,s.workspace.name));
 for(const [kind,binary] of Object.entries(s.tools)){
   if(prohibited.some(root=>contains(root,binary)))fail('PROJECT_CONTROLLED_TOOL');
   const basename=path.basename(binary).toLowerCase().replace(/\.exe$/,'');
   if(basename!==kind)fail('UNEXPECTED_TOOL_IDENTITY');
   if(process.platform!=='win32'&&(fs.lstatSync(binary).mode&0o022)!==0)fail('UNTRUSTED_TOOL_PERMISSIONS');
 }
 return s;
}
// No git process is ever started in an existing project checkout. The only
// Git subprocess route uses an explicitly approved bare authority, whose
// simple local config and object store are checked before native commands.
function simpleConfig(raw){
 const map=new Map();let section='';
 for(const line of raw.toString('utf8').split(/\r?\n/)){
   const t=line.trim();if(!t||t.startsWith('#')||t.startsWith(';'))continue;
   const header=/^\[([A-Za-z][A-Za-z0-9.-]*)(?: "([A-Za-z0-9_.-]+)")?\]$/.exec(t);
   if(header){section=header[1].toLowerCase()+(header[2]?' '+header[2]:'');continue;}
   const field=/^([A-Za-z][A-Za-z0-9-]*)\s*=\s*(.*?)\s*$/.exec(t);
   if(!section||!field||/[\u0000-\u001f]/.test(field[2]))fail('UNSUPPORTED_GIT_CONFIG');
   const k=section+'.'+field[1].toLowerCase();if(map.has(k))fail('AMBIGUOUS_GIT_CONFIG');
   let value=field[2];
   // Git for Windows serializes literal local path separators as doubled
   // backslashes. Decode only that exact inert origin-URL metadata subset.
   // No config expansion, shell evaluation, includes, or other escape forms.
   if(process.platform==='win32'&&k==='remote origin.url'){
     if(value.startsWith('"')&&value.endsWith('"'))value=value.slice(1,-1);
     if(/["#;]/.test(value)||/\\(?!\\)/.test(value.replace(/\\\\/g,'')))fail('UNSUPPORTED_GIT_CONFIG');
     value=value.replace(/\\\\/g,'\\');
   }else if(value.includes('\\'))fail('UNSUPPORTED_GIT_CONFIG');
   map.set(k,value);
 }
 return map;
}
function verifyBare(g){
 const c=simpleConfig(read(path.join(g,'config'),65536));
 const allowed=new Set(['core.repositoryformatversion','core.filemode','core.bare','core.logallrefupdates','core.ignorecase','core.precomposeunicode','core.symlinks','core.protectntfs','core.protecthfs','extensions.objectformat']);
 if([...c.keys()].some(k=>!allowed.has(k))||c.get('core.bare')!=='true'||!['0','1'].includes(c.get('core.repositoryformatversion'))||
    (c.has('extensions.objectformat')&&!['sha1','sha256'].includes(c.get('extensions.objectformat'))))fail('UNSAFE_BARE_CONFIGURATION');
 for(const name of ['objects/info/alternates','objects/info/http-alternates','info/grafts','refs/replace','config.worktree','commondir','shallow']){
   if(fs.existsSync(path.join(g,name)))fail('UNSUPPORTED_OBJECT_STORE');
 }
 let count=0;
 function walk(dir,depth=0){
   if(depth>16)fail('OBJECT_STORE_DEPTH');
   for(const e of fs.readdirSync(dir,{withFileTypes:true})){
     if(++count>100000)fail('OBJECT_STORE_LIMIT');
     const f=path.join(dir,e.name);if(path.relative(f,fs.realpathSync(f))!=='')fail('OBJECT_STORE_LINK');
     if(e.isDirectory())walk(f,depth+1);
     else if(!e.isFile()||e.name.endsWith('.promisor'))fail('UNSUPPORTED_OBJECT_STORE');
   }
 }
 canonical(path.join(g,'objects'),'dir');walk(path.join(g,'objects'));
 read(path.join(g,'HEAD'),1024);
 if(fs.existsSync(path.join(g,'packed-refs')))read(path.join(g,'packed-refs'),maxMeta);
 if(fs.existsSync(path.join(g,'refs'))){canonical(path.join(g,'refs'),'dir');walk(path.join(g,'refs'));}
}
function git(scope,args,options){
 return native(scope,'git',['--no-pager','--git-dir='+scope.authority.locator,...args],options);
}
function bareAuthority(scope){
 const g=scope.authority.locator;verifyBare(g);
 let ref=scope.authority.ref;
 if(!ref){const head=read(path.join(g,'HEAD'),1024).toString('utf8').trim();if(!head.startsWith('ref: refs/heads/'))fail('UNVERIFIED_DEFAULT_REF');ref=head.slice(16);}
 if(!refValid(ref))fail('INVALID_REF');
 const revision=git(scope,['rev-parse','--verify','refs/heads/'+ref+'^{commit}']).toString('ascii').trim();
 if(!oid(revision))fail('INVALID_REVISION');
 const tree=git(scope,['rev-parse','--verify',revision+'^{tree}']).toString('ascii').trim();
 if(!oid(tree))fail('INVALID_TREE');
 const raw=git(scope,['ls-tree','-r','-z','--full-tree',revision]);
 const strings=new TextDecoder('utf-8',{fatal:true}).decode(raw).split('\0');
 if(strings.pop()!=='')fail('INVALID_TREE_LISTING');
 const entries=strings.map(s=>{const m=/^(\d{6}) (?:blob|commit) ([a-f0-9]+)\t([\s\S]+)$/.exec(s);if(!m)fail('INVALID_TREE_ENTRY');return {mode:m[1],oid:m[2],path:m[3]};});
 return {ref,revision,tree,entries:validateEntries(entries),provider:'local-bare'};
}
function gh(scope,endpoint,limit=maxMeta){
 return native(scope,'gh',['api','--hostname','github.com','--method','GET',endpoint],{limit,timeout:60000});
}
function githubAuthority(scope){
 const name=scope.authority.locator,base='repos/'+name;
 const repo=json(gh(scope,base));
 if(typeof repo.full_name!=='string'||repo.full_name.toLowerCase()!==name.toLowerCase()||!refValid(repo.default_branch))fail('AUTHORITY_IDENTITY_MISMATCH');
 const ref=scope.authority.ref??repo.default_branch;
 const b=json(gh(scope,base+'/branches/'+encodeURIComponent(ref)));
 if(b.name!==ref||!oid(b.commit?.sha)||!oid(b.commit?.commit?.tree?.sha))fail('AUTHORITY_REF_MISMATCH');
 const revision=b.commit.sha,tree=b.commit.commit.tree.sha;
 const data=json(gh(scope,base+'/git/trees/'+tree+'?recursive=1'));
 if(data.sha!==tree||data.truncated!==false||!Array.isArray(data.tree))fail('INCOMPLETE_AUTHORITY_TREE');
 const entries=data.tree.filter(x=>x.type!=='tree').map(x=>({mode:x.mode,oid:x.sha,path:x.path,size:x.size}));
 return {ref,revision,tree,entries:validateEntries(entries),provider:'github'};
}
function authority(scope){
 if(!scope.authority)fail('LOCAL_ONLY');
 return scope.authority.kind==='github'?githubAuthority(scope):bareAuthority(scope);
}
function originMatches(scope,value){
 if(typeof value!=='string')return false;
 if(scope.authority.kind==='github'){
   const name=scope.authority.locator.toLowerCase();
   return ['https://github.com/'+name,'https://github.com/'+name+'.git','git@github.com:'+name,'git@github.com:'+name+'.git','ssh://git@github.com/'+name,'ssh://git@github.com/'+name+'.git'].includes(value.toLowerCase());
 }
 // No remote URL parsing or network contact for the local fixture adapter.
 return path.isAbsolute(value)&&path.relative(scope.authority.locator,path.resolve(value))==='';
}
function checkout(scope,c,a){
 const base={id:c.id,project:scope.project,round:scope.round,kind:'checkout',evidenceRef:'metadata-'+c.id};
 try{
   canonical(c.path,'dir');const dir=canonical(path.join(c.path,'.git'),'dir'),cfg=simpleConfig(read(path.join(dir,'config'),262144));
   // Read config as inert text; never evaluate Include, fsmonitor, filter,
   // credential-helper, alias, pager or remote command directives.
   if([...cfg.keys()].some(k=>k.startsWith('include.')||k.startsWith('includeif ')||k==='core.worktree'||k==='extensions.worktreeconfig')||cfg.get('core.bare')==='true')return {...base,outcome:'UNVERIFIED',reason:'CONFIG_INCLUDE_UNRESOLVED'};
   if(!originMatches(scope,cfg.get('remote origin.url')))return {...base,outcome:'UNVERIFIED',reason:'WRONG_ORIGIN'};
   const head=read(path.join(dir,'HEAD'),1024).toString('ascii').trim();
   if(!head.startsWith('ref: refs/heads/'))return {...base,outcome:'UNVERIFIED',reason:'DETACHED_OR_UNSUPPORTED_HEAD'};
   const branch=head.slice(16);if(!refValid(branch))fail('INVALID_REF');
   const refPath=path.join(dir,'refs','heads',...branch.split('/'));
   let revision;
   if(fs.existsSync(refPath))revision=read(refPath,1024).toString('ascii').trim();
   else{
     const packed=read(path.join(dir,'packed-refs'),maxMeta).toString('ascii').split(/\r?\n/);
     const found=packed.filter(x=>x.endsWith(' refs/heads/'+branch));
     if(found.length!==1)fail('REF_UNRESOLVED');revision=found[0].split(' ')[0];
   }
   if(!oid(revision))fail('INVALID_REVISION');
   if(branch!==a.ref)return {...base,outcome:'UNVERIFIED',reason:'WRONG_REF',revision};
   if(revision!==a.revision)return {...base,outcome:'UNVERIFIED',reason:'STALE_OR_DIVERGENT',revision};
   if(!verifyCleanCheckout(c,a,dir))return {...base,outcome:'UNVERIFIED',reason:'CURRENT_HEAD_DIRTY_OR_UNSUPPORTED',revision};
   return {...base,outcome:'VERIFIED',identity:'selected-repository',ref:'selected-ref',revision,tree:a.tree,dirty:false};
 }catch(e){return {...base,outcome:'UNVERIFIED',reason:e.auditCode??'CHECKOUT_METADATA_UNAVAILABLE'};}
}
function resolve(scope){
 if(!scope.authority)return {status:'LOCAL_FREEZE_REQUIRED',selected:scope.checkouts[0].id,baseline:null,dispositions:[],metadata_only:true,read_only_scope_verified:false};
 let a;
 try{a=authority(scope);}catch(e){return {status:'AUTHORITY_UNVERIFIED',selected:null,baseline:null,dispositions:[{id:'authority',status:'BLOCKED',reason:e.auditCode??'AUTHORITY_PROBE_FAILED'}],metadata_only:true,read_only_scope_verified:false};}
 const common={project:scope.project,round:scope.round,identity:'selected-repository',ref:'selected-ref'};
 const probes=[{...common,id:'authority',kind:'authority',outcome:'VERIFIED',evidenceRef:'native-authority',revision:a.revision,tree:a.tree},...scope.checkouts.map(c=>checkout(scope,c,a))];
 const decision=resolveSource({project:scope.project,round:scope.round,intent:'current',identity:common.identity,ref:common.ref,candidateIds:probes.map(p=>p.id),probes});
 return {status:decision.status,selected:decision.selected,baseline:{ref:a.ref,revision:a.revision,tree:a.tree},provider:a.provider,tracked_entries:a.entries.length,
   dispositions:decision.dispositions.map(d=>({...d,...(probes.find(p=>p.id===d.id)?.reason?{reason:probes.find(p=>p.id===d.id).reason}:{})})),metadata_only:true,read_only_scope_verified:false};
}
function plan(scope,digest,decision){
 if(!scope.workspace||!scope.skill||!scope.tools.node||(!decision.baseline&&decision.status!=='LOCAL_FREEZE_REQUIRED'))return null;
 const p={format_version:1,scope_sha256:digest,project:scope.project,round:scope.round,baseline:decision.baseline,selected:decision.selected,destination_id:scope.workspace.name,actions:decision.baseline?['verify-synthetic-boundary','acquire-immutable-source','restricted-screening','restricted-inspection','tracked-inventory-reconciliation']:['verify-synthetic-boundary','select-explicit-local-root','restricted-screening','restricted-inspection'],production_changes:false,dependency_installation:false,application_execution:false};
 return {...p,plan_sha256:sha(JSON.stringify(p))};
}
export {loadScope,resolve,plan,authority,native,read,canonical,contains,validateEntries,entryPath,sha,hex,fail,envFor,neutral,git,gh,blobHash,maxBlob,maxTotal};

function blobHash(bytes,length){return createHash(length===40?'sha1':'sha256').update('blob '+bytes.length+'\0').update(bytes).digest('hex');}
function verifyCleanCheckout(c,a,dir){
 // Conservative exact-index and worktree verification; unsupported index
 // variants, links, extra paths and large files stay unverified.
 const index=read(path.join(dir,'index'),maxMeta),n=a.revision.length/2;
 if(index.length<12+n||index.toString('ascii',0,4)!=='DIRC'||index.readUInt32BE(4)!==2)return false;
 const end=index.length-n;
 if(createHash(n===20?'sha1':'sha256').update(index.subarray(0,end)).digest('hex')!==index.subarray(end).toString('hex'))return false;
 const count=index.readUInt32BE(8);
 if(count!==a.entries.length||count>20000)return false;
 const expected=new Map(a.entries.map(e=>[e.path,e]));let pos=12,total=0;
 for(let i=0;i<count;i++){
   const start=pos,header=40+n+2;
   if(pos+header>=end)return false;
   const mode=index.readUInt32BE(pos+24).toString(8).padStart(6,'0'),object=index.subarray(pos+40,pos+40+n).toString('hex'),flags=index.readUInt16BE(pos+40+n);
   if((flags&0xf000)!==0)return false;
   pos+=header;const z=index.indexOf(0,pos);if(z<pos||z>=end)return false;
   const name=new TextDecoder('utf-8',{fatal:true}).decode(index.subarray(pos,z));
   if((flags&0xfff)!==Math.min(z-pos,4095)||!entryPath(name))return false;
   pos=start+Math.ceil((z+1-start)/8)*8;
   const e=expected.get(name);if(!e||e.mode!==mode||e.oid!==object||!['100644','100755'].includes(mode))return false;
   const f=path.join(c.path,...name.split('/'));if(!contains(c.path,f))return false;
   const bytes=read(f,maxBlob);total+=bytes.length;
   if(total>maxTotal||blobHash(bytes,e.oid.length)!==e.oid)return false;
   if(process.platform!=='win32'&&Boolean(fs.lstatSync(f).mode&0o111)!==(mode==='100755'))return false;
   expected.delete(name);
 }
 if(expected.size)return false;
 // Only recognized optional Git index extensions; split/sparse index and
 // unknown mandatory extensions cannot establish a clean checkout.
 while(pos<end){
   if(pos+8>end)return false;
   const tag=index.toString('ascii',pos,pos+4),size=index.readUInt32BE(pos+4);
   if(!['TREE','REUC','UNTR','FSMN','EOIE','IEOT'].includes(tag)||pos+8+size>end)return false;
   pos+=8+size;
 }
 const paths=new Set(a.entries.map(e=>e.path)),directories=new Set();
 for(const name of paths){const pieces=name.split('/');for(let i=1;i<pieces.length;i++)directories.add(pieces.slice(0,i).join('/'));}
 let visited=0;
 function walk(base,prefix='',depth=0){
   if(depth>64)return false;
   for(const item of fs.readdirSync(base,{withFileTypes:true})){
     if(++visited>50000)return false;
     if(!prefix&&item.name==='.git')continue;
     const rel=prefix+item.name,f=path.join(base,item.name);
     if(path.relative(f,fs.realpathSync(f))!=='')return false;
     if(item.isDirectory()){if(!directories.has(rel)||!walk(f,rel+'/',depth+1))return false;}
     else if(!item.isFile()||!paths.has(rel))return false;
   }
   return true;
 }
 return walk(c.path);
}
