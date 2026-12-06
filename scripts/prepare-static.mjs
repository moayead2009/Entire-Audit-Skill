// Trusted local setup/inspection helper. Never executes project code, resolves
// project imports, reads credentials intentionally, opens network connections,
// installs software, changes source ACLs, or grants an agent general shell access.
// Run with a verified restricted filesystem/process boundary, in a quiescent
// approved workspace. Pattern screening is NOT a general source sanitizer.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {TextDecoder} from 'node:util';
import {pathToFileURL} from 'node:url';

const maxFile=4*1024*1024, maxTotal=128*1024*1024, maxUnits=20000;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const within=(base,p)=>{const r=path.relative(base,p);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep));};
const deny=(code='STATIC_PREPARATION_REJECTED')=>{const e=Error('Static preparation rejected');e.auditCode=code;throw e;};
const safeRelative=p=>typeof p==='string'&&p.length<=512&&/^[A-Za-z0-9_.@ -]+(?:\/[A-Za-z0-9_.@ -]+)*$/.test(p)&&!p.split('/').some(x=>x==='.'||x==='..');
const ignoredDirectories=new Set(['.git','.svn','.hg','node_modules','vendor','storage','uploads','backups','cache','.next','dist','build','coverage','.venv','venv','__pycache__','logs','secrets','credentials']);
const extensions=new Set(['.php','.js','.mjs','.cjs','.ts','.tsx','.jsx','.vue','.svelte','.css','.scss','.html','.htm','.json','.xml','.yaml','.yml','.toml','.ini','.conf','.md','.txt','.sh','.ps1','.py','.rb','.go','.rs','.java','.cs','.sql','.gradle','.properties','.config','.example','.prisma','.tf','.tfvars','.twig','.kt','.kts','.swift','.c','.h','.cpp','.hpp','.cc','.lock','.graphql','.gql','.proto','.toml','.ini']);
const special=new Set(['artisan','dockerfile','makefile','license','readme','.gitignore','.dockerignore','.editorconfig','.htaccess']);
const sensitiveName=n=>/^\.env(?:\.|$)/i.test(n)||/(?:^|[._-])(?:passwords?|credentials?|secrets?|tokens?|id_rsa|id_ed25519|private_key|keystore|session|cookies?)(?:[._-]|$)/i.test(n)||/\.(?:pem|key|pfx|p12|kdbx|sqlite3?|db|bak|dump|log|csv|xlsx?|pdf|zip|gz|tar|7z|docx?|jpe?g|png|gif|webp)$/i.test(n);
const patterns=[
 ['private-key',/-----BEGIN [A-Z ]*PRIVATE KEY-----/],
 ['credential-token',/\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk_(?:live|test)_[A-Za-z0-9]{16,}|sk-(?:proj-)?[A-Za-z0-9_-]{24,}|AKIA[A-Z0-9]{16}|xox[baprs]-[A-Za-z0-9-]{16,}|AIza[A-Za-z0-9_-]{30,})\b/],
 ['credential-url',/[a-z][a-z0-9+.-]{0,20}:\/\/[^/\s:@]{1,256}:[^/\s@]{1,512}@/i],
 ['credential-assignment',/(?:^|[\r\n])\s*(?:export\s+)?[A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|API_KEY|PRIVATE_KEY|APP_KEY)\s*=\s*["']?[^ \t\r\n"'#]{4,}/i],
 ['jwt-like',/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/],
 ['literal-secret',/\b(?:password|secret|api[_-]?key|access[_-]?token|client[_-]?secret)\b\s*[:=]\s*['"][A-Za-z0-9_+/=-]{12,}['"]/i]
];
const categories=[
 ['dynamic-execution',/\b(?:eval|exec|shell_exec|passthru|system|popen|proc_open|child_process)\s*\(/gi],
 ['raw-sql',/\b(?:DB::(?:raw|statement|unprepared|selectRaw)|whereRaw|orderByRaw|selectRaw)\s*\(/g],
 ['unescaped-template',/\{!!/g],
 ['csrf-exception',/(?:validateCsrfTokens|VerifyCsrfToken|withoutMiddleware)\b/g],
 ['authorization-indicator',/\b(?:authorize|can|Gate::allows|Gate::denies|policy|middleware)\s*\(/g],
 ['validation-indicator',/\b(?:validate|validated|Validator::make|FormRequest)\b/g],
 ['external-request-indicator',/\b(?:Http::|curl_exec|file_get_contents|fetch\s*\(|axios\.|GuzzleHttp)\b/g],
 ['route-indicator',/\bRoute::(?:get|post|put|patch|delete|resource|apiResource|group|middleware)\b/g],
 ['todo-indicator',/\b(?:TODO|FIXME|HACK|XXX)\b/g]
];
const stableError='Static setup or inspection rejected; verify scope, approved destination and restricted runtime.';
function directory(p){const resolved=fs.realpathSync(p);if(!fs.lstatSync(p).isDirectory()||path.relative(path.resolve(p),resolved)!=='')deny();return resolved;}
function boundedRead(file,stat){
 if(!stat.isFile()||stat.isSymbolicLink()||stat.size>maxFile||stat.nlink!==1)deny();
 const same=(a,b)=>b.isFile()&&!b.isSymbolicLink()&&a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&b.nlink===1;
 const noFollow=process.platform==='win32'?0:(fs.constants.O_NOFOLLOW??0);
 const fd=fs.openSync(file,fs.constants.O_RDONLY|noFollow);
 try{
   if(!same(stat,fs.fstatSync(fd)))deny();
   const bytes=Buffer.alloc(stat.size);
   let offset=0;
   while(offset<bytes.length){
     const n=fs.readSync(fd,bytes,offset,bytes.length-offset,offset);
     if(n===0)deny();offset+=n;
   }
   if(!same(stat,fs.fstatSync(fd))||!same(stat,fs.lstatSync(file)))deny();
   return bytes;
 }finally{fs.closeSync(fd);}
}
function permittedBoundary(source,workspace,write){
 if(!process.permission||typeof process.permission.has!=='function')deny('RESTRICTED_RUNTIME_REQUIRED');
 if(process.permission.has('child')||process.permission.has('worker')||process.permission.has('fs.write')||process.permission.has('fs.read'))deny();
 if(process.permission.has('fs.write',source)||process.permission.has('fs.write',path.join(source,'audit-denied-canary')))deny();
 if(write&&!process.permission.has('fs.write',path.join(workspace,'audit-output-canary')))deny();
 if(!write&&process.permission.has('fs.write',path.join(workspace,'audit-output-canary')))deny();
}
function inventory(source){
 const rows=[];let total=0,visits=0;
 function visit(dir,blocked=false,depth=0){
   if(depth>64)deny();
   for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
     if(++visits>maxUnits*2||rows.length>=maxUnits)deny();
     const full=path.join(dir,entry.name),relative=path.relative(source,full).split(path.sep).join('/');
     if(!within(source,full))deny();
     const stat=fs.lstatSync(full);
     const excluded=blocked||!safeRelative(relative);
     if(stat.isSymbolicLink()||(!stat.isDirectory()&&!stat.isFile())){
       rows.push({relative,kind:'special',status:'BLOCKED_LINK_OR_SPECIAL'});continue;
     }
     const real=fs.realpathSync(full);
     if(!within(source,real)||path.relative(full,real)!==''){
       rows.push({relative,kind:'special',status:'BLOCKED_LINK_OR_SPECIAL'});continue;
     }
     if(stat.isDirectory()){
       // No traversal into dependency, credential or personal-data stores.
       if(excluded||ignoredDirectories.has(entry.name.toLowerCase())||sensitiveName(entry.name)){
         rows.push({relative,kind:'directory',status:'BLOCKED_SUBTREE'});continue;
       }
       visit(full,excluded,depth+1);continue;
     }
     const row={relative,kind:'file',bytes:stat.size,status:'PENDING'};
     if(excluded||sensitiveName(entry.name))row.status='BLOCKED_SENSITIVE_NAME';
     else if(!extensions.has(path.extname(entry.name).toLowerCase())&&!special.has(entry.name.toLowerCase()))row.status='BLOCKED_UNKNOWN_TYPE';
     else if(stat.size>maxFile||stat.nlink!==1)row.status='BLOCKED_SIZE_OR_LINK';
     else if(total+stat.size>maxTotal)row.status='BLOCKED_BUDGET';
     else total+=stat.size;
     rows.push(row);
   }
 }
 visit(source);
 return rows;
}
// Metadata-only root resolution within one explicitly owner-approved locator.
// No project contents, histories, other accounts or arbitrary disk search.
export function discoverStaticRoot(locator){
 const base=directory(locator);permittedBoundary(base,base,false);
 const markers=['.git','package.json','composer.json','artisan','pyproject.toml','requirements.txt','go.mod','Cargo.toml','pom.xml','build.gradle','Dockerfile','docker-compose.yml','manage.py','index.php','index.html','angular.json','Gemfile','mix.exs','pubspec.yaml','CMakeLists.txt','Makefile'];
 const candidates=[];let visited=0,truncated=false;
 const regular=(dir,name)=>{
   const f=path.join(dir,name);
   try{
     const st=fs.lstatSync(f);
     if(st.isSymbolicLink()||(!st.isFile()&&!(name==='.git'&&st.isDirectory())))return false;
     return path.relative(f,fs.realpathSync(f))==='';
   }catch{return false;}
 };
 function visit(dir,depth){
   if(++visited>1000){truncated=true;return;}
   const hits=markers.filter(m=>regular(dir,m));
   const relative=path.relative(base,dir).split(path.sep).join('/')||'.';
   if(hits.length)candidates.push({relative_root:relative,markers:hits});
   // A recognized root is a candidate, not permission to audit every nested component.
   if(hits.length||depth===3)return;
   for(const e of fs.readdirSync(dir,{withFileTypes:true})){
     if(!e.isDirectory()||e.isSymbolicLink()||ignoredDirectories.has(e.name.toLowerCase())||sensitiveName(e.name)||!safeRelative(e.name))continue;
     const full=path.join(dir,e.name);
     if(!within(base,full)||path.relative(full,fs.realpathSync(full))!=='')continue;
     visit(full,depth+1);if(truncated)break;
   }
 }
 visit(base,0);
 return {candidates,visited_directories:Math.min(visited,1000),depth_limit:3,truncated,source_contents_read:false};
}
function writeJsonNew(file,data){fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});}
function decode(bytes){return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
function fingerprint(rows){return hash(JSON.stringify(rows.map(({id,relative,kind,status,bytes,sha256,lines,reason})=>({id,relative,kind,status,bytes,sha256,lines,reason}))));}
export function prepareStatic(sourcePath,workspacePath){
 const source=directory(sourcePath),workspace=directory(workspacePath);
 if(within(source,workspace)||within(workspace,source))deny('OVERLAPPING_ROOTS');
 permittedBoundary(source,workspace,true);
 const target=path.join(workspace,'snapshot');
 if(fs.existsSync(target)||fs.existsSync(path.join(workspace,'inventory.json')))deny('DESTINATION_ALREADY_EXISTS');
 fs.mkdirSync(target,{mode:0o700});
 const rows=inventory(source);
 const initialInventory=JSON.stringify(rows);
 // Local inventory contains private paths; never emit it to the agent.
 for(const [i,row] of rows.entries()){
   row.id='F-'+String(i+1).padStart(6,'0');
   if(row.status!=='PENDING')continue;
   try{
     const full=path.join(source,row.relative);
     const stat=fs.lstatSync(full);
     if(!stat.isFile()||stat.isSymbolicLink()||stat.size!==row.bytes||path.relative(full,fs.realpathSync(full))!=='')deny();
     const bytes=boundedRead(full,stat);
     const text=decode(bytes);
     if(text.includes('\u0000')){row.status='BLOCKED_BINARY';continue;}
     const match=patterns.find(([,re])=>re.test(text));
     if(match){row.status='BLOCKED_SENSITIVE_PATTERN';row.reason=match[0];continue;}
     const dest=path.join(target,row.relative);
     if(!within(target,dest))deny();
     fs.mkdirSync(path.dirname(dest),{recursive:true,mode:0o700});
     fs.writeFileSync(dest,bytes,{flag:'wx',mode:0o600});
     row.sha256=hash(bytes);row.lines=text.length?text.split(/\r\n|\n|\r/).length:0;row.status='SCREENED_COPY';
   }catch{row.status='BLOCKED_READ_OR_COPY';}
 }
 // Recheck the original inventory and included hashes before publishing the
 // generation. A change leaves an uncommitted workspace, never a valid manifest.
 if(JSON.stringify(inventory(source))!==initialInventory)deny();
 for(const row of rows){
   if(row.status!=='SCREENED_COPY')continue;
   const full=path.join(source,row.relative);
   if(path.relative(full,fs.realpathSync(full))!=='')deny();
   if(hash(boundedRead(full,fs.lstatSync(full)))!==row.sha256)deny();
 }
 const manifest={format_version:1,baseline:fingerprint(rows),source,entries:rows};
 writeJsonNew(path.join(workspace,'inventory.json'),manifest);
 return summarize(manifest);
}
function summarize(manifest){
 const entries=manifest.entries,counts={};
 for(const row of entries)counts[row.status]=(counts[row.status]??0)+1;
 return {baseline:manifest.baseline,inventory_units:entries.length,screened_files:counts.SCREENED_COPY??0,blocked_units:entries.length-(counts.SCREENED_COPY??0),blocked_subtrees:counts.BLOCKED_SUBTREE??0,counts,screened_bytes:entries.filter(r=>r.status==='SCREENED_COPY').reduce((s,r)=>s+r.bytes,0),screened_lines:entries.filter(r=>r.status==='SCREENED_COPY').reduce((s,r)=>s+r.lines,0),inventory_complete:!entries.some(r=>r.kind==='directory'),semantic_review_complete:false};
}
export function inspectStatic(workspacePath,expectedBaseline){
 const workspace=directory(workspacePath),target=directory(path.join(workspace,'snapshot'));
 permittedBoundary(target,workspace,false);
 const manifestFile=path.join(workspace,'inventory.json');
 if(path.relative(manifestFile,fs.realpathSync(manifestFile))!=='')deny();
 const manifest=JSON.parse(decode(boundedRead(manifestFile,fs.lstatSync(manifestFile))));
 if(manifest.format_version!==1||!Array.isArray(manifest.entries)||manifest.entries.length>maxUnits||
    !/^[a-f0-9]{64}$/.test(expectedBaseline??'')||manifest.baseline!==expectedBaseline||manifest.baseline!==fingerprint(manifest.entries))deny();
 // Reconcile actual snapshot tree. Do not follow symlinks, junctions, or
 // unregistered files; detect missing, additional, and duplicate paths.
 const expected=new Set(manifest.entries.filter(r=>r.status==='SCREENED_COPY').map(r=>r.relative));
 if(expected.size!==manifest.entries.filter(r=>r.status==='SCREENED_COPY').length)deny();
 let seenFiles=0,treeUnits=0;
 function verifyTree(dir){
   for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
     if(++treeUnits>maxUnits*2)deny();
     const full=path.join(dir,entry.name);
     if(!within(target,full)||path.relative(full,fs.realpathSync(full))!=='')deny();
     const st=fs.lstatSync(full);
     if(st.isSymbolicLink())deny();
     if(st.isDirectory())verifyTree(full);
     else if(st.isFile()){
       const name=path.relative(target,full).split(path.sep).join('/');
       if(!expected.has(name)||st.nlink!==1)deny();
       seenFiles++;
     }else deny();
   }
 }
 verifyTree(target);
 if(seenFiles!==expected.size)deny();
 const totals={};let analyzed=0,lines=0,jsonOk=0,jsonInvalid=0;const candidates=[],ids=new Set();
 for(const row of manifest.entries){
   if(!/^F-\d{6}$/.test(row.id)||ids.has(row.id))deny();ids.add(row.id);
   if(row.status!=='SCREENED_COPY')continue;
   if(!safeRelative(row.relative)||!/^([a-f0-9]{64})$/.test(row.sha256))deny();
   const file=path.join(target,row.relative);
   if(!within(target,file)||path.relative(file,fs.realpathSync(file))!=='')deny();
   const bytes=boundedRead(file,fs.lstatSync(file));
   if(hash(bytes)!==row.sha256)deny();
   const text=decode(bytes);
   const actual=text.length?text.split(/\r\n|\n|\r/).length:0;
   if(actual!==row.lines)deny();
   analyzed++;lines+=actual;
   if(path.extname(file).toLowerCase()==='.json'){try{JSON.parse(text);jsonOk++;}catch{jsonInvalid++;candidates.push({file_id:row.id,line:1,kind:'invalid-json'});}}
   for(const [kind,re] of categories){
     re.lastIndex=0;let count=0;
     for(const match of text.matchAll(re)){
       count++;
       if(candidates.length<1000)candidates.push({file_id:row.id,line:text.slice(0,match.index).split(/\r\n|\n|\r/).length,kind});
     }
     if(count)totals[kind]=(totals[kind]??0)+count;
   }
 }
 return {...summarize(manifest),analyzed_files:analyzed,analyzed_lines:lines,json_valid:jsonOk,json_invalid:jsonInvalid,static_indicators:totals,candidate_locations:candidates,indicator_locations_truncated:Object.values(totals).reduce((a,b)=>a+b,0)+jsonInvalid>candidates.length,semantic_review_complete:false,runtime_tests_executed:0,read_only_process:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
   const [mode,one,two]=process.argv.slice(2);
   if(mode==='discover'&&process.argv.length===4)console.log(JSON.stringify(discoverStaticRoot(one)));
   else if(mode==='prepare'&&process.argv.length===5)console.log(JSON.stringify(prepareStatic(one,two)));
   else if(mode==='inspect'&&process.argv.length===5)console.log(JSON.stringify(inspectStatic(one,two)));
   else deny();
 }catch(e){console.error(stableError);console.log(JSON.stringify({status:'REJECTED',code:e.auditCode??'STATIC_READ_OR_SCOPE_FAILED'}));process.exitCode=1;}
}
