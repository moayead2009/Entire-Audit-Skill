import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {buildRuntime} from '../scripts/runtime-package.mjs';
import {zipBlobs} from '../adapters/native-prepare.mjs';
const cli=fs.realpathSync(fileURLToPath(new URL('../adapters/audit-ctl.mjs',import.meta.url)));
const sha=b=>createHash('sha256').update(b).digest('hex');
const gitPath=()=>{
 const r=spawnSync(process.platform==='win32'?'where.exe':'which',['git'],{encoding:'utf8',shell:false,timeout:10000});
 assert.equal(r.status,0,'test requires Git');return fs.realpathSync(r.stdout.trim().split(/\r?\n/)[0]);
};
const exec=(git,args,options={})=>{
 const env={...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_CONFIG_COUNT:'0'};
 const r=spawnSync(git,args,{encoding:null,shell:false,env,timeout:30000,maxBuffer:32*1024*1024,...options});
 assert.equal(r.status,0,'fixture Git failed: '+r.stderr?.toString());return r.stdout;
};
function fixture(fn){
 const base=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'audit-native-')));
 const git=gitPath(),g=(args,options)=>exec(git,args,options);
 try{
   const bare=path.join(base,'authority.git'),author=path.join(base,'author'),old=path.join(base,'old'),fresh=path.join(base,'fresh'),wrong=path.join(base,'wrong'),wrongRef=path.join(base,'wrong-ref');
   g(['init','--bare','--initial-branch=main',bare]);g(['clone',bare,author]);
   g(['-C',author,'config','user.name','Fixture']);g(['-C',author,'config','user.email','fixture@example.invalid']);
   fs.writeFileSync(path.join(author,'package.json'),JSON.stringify({scripts:{start:'node app.js'},dependencies:{next:'fixture',postgres:'fixture'}}));
   fs.writeFileSync(path.join(author,'app.js'),'export const a=1;\n');
   fs.writeFileSync(path.join(author,'.env'),'SECRET=synthetic-test-value\n');
   g(['-C',author,'add','.']);g(['-C',author,'commit','-m','first']);g(['-C',author,'push','origin','HEAD:main']);
   g(['clone',bare,old]);
   fs.writeFileSync(path.join(author,'app.js'),'export const a=2;\n');
   fs.mkdirSync(path.join(author,'storage'));fs.writeFileSync(path.join(author,'storage','blocked.txt'),'fixture\n');
   g(['-C',author,'add','.']);g(['-C',author,'commit','-m','second']);g(['-C',author,'push','origin','HEAD:main']);
   for(const p of [fresh,wrong,wrongRef])g(['clone',bare,p]);
   g(['-C',wrong,'remote','set-url','origin',path.join(base,'wrong-origin.git')]);
   g(['-C',wrongRef,'checkout','-b','feature']);
   const workParent=path.join(base,'private');fs.mkdirSync(workParent,{mode:0o700});
   const runtime=path.join(base,'runtime');buildRuntime(runtime);
   const skill={root:runtime,manifestSha:sha(fs.readFileSync(path.join(runtime,'RUNTIME-MANIFEST.json')))};
   const scope={project:'fixture',round:'round-1',authority:{kind:'local-bare',locator:bare},checkouts:[{id:'old',path:old},{id:'fresh',path:fresh},{id:'wrong',path:wrong},{id:'wrong-ref',path:wrongRef}],tools:{git,node:fs.realpathSync(process.execPath)},workspace:{parent:workParent,name:'generation'},skill};
   const scopeFile=path.join(base,'scope.json');
   const save=()=>{const b=Buffer.from(JSON.stringify(scope));fs.writeFileSync(scopeFile,b);return sha(b);};
   const call=(cmd,digest,...extra)=>{const r=spawnSync(process.execPath,[cli,cmd,scopeFile,digest,...extra],{encoding:'utf8',timeout:180000,maxBuffer:8*1024*1024,shell:false});let body;try{body=JSON.parse(r.stdout);}catch{throw Error('invalid broker output: '+r.stderr);}return {code:r.status,body};};
   fn({base,bare,author,old,fresh,wrong,wrongRef,scope,save,call,g,git,workParent,runtime});
 }finally{fs.rmSync(base,{recursive:true,force:true});}
}
test('real Git authority, stale and wrong origin/ref rejected; no checkout config executes',()=>fixture(({base,fresh,scope,save,call,g,bare})=>{
 const canary=path.join(base,'executed');
 // The config value is intentionally dangerous; broker must never run Git
 // in that checkout, even if the configured executable would write a canary.
 const hook=path.join(base,'fixture-fsmonitor.sh');fs.writeFileSync(hook,'#!/bin/sh\ntouch "'+canary+'"\nexit 0\n',{mode:0o700});
 g(['-C',fresh,'config','core.fsmonitor',hook.split(path.sep).join('/')]);
 let d=save(),r=call('resolve-source',d);
 assert.equal(r.code,0);assert.equal(r.body.decision.status,'CURRENT_LOCAL');assert.equal(r.body.decision.selected,'fresh');
 assert.equal(r.body.decision.dispositions.find(x=>x.id==='old').reason,'STALE_OR_DIVERGENT');
 assert.equal(r.body.decision.dispositions.find(x=>x.id==='wrong').reason,'WRONG_ORIGIN');
 assert.equal(r.body.decision.dispositions.find(x=>x.id==='wrong-ref').reason,'WRONG_REF');
 assert(!fs.existsSync(canary));
 fs.appendFileSync(path.join(fresh,'app.js'),'// dirty\n');
 r=call('resolve-source',d);assert.equal(r.body.decision.status,'FETCH_PINNED_AUTHORITY');assert(!fs.existsSync(canary));
 // Bare object-store config is checked before any Git command runs.
 fs.appendFileSync(path.join(bare,'config'),'\n[core]\nfsmonitor = '+hook+'\n');
 r=call('resolve-source',d);assert.equal(r.body.status,'AUTHORITY_UNVERIFIED');assert(!fs.existsSync(canary));
 assert.equal(call('resolve-source','0'.repeat(64)).body.code,'SCOPE_DIGEST_MISMATCH');
}));
test('real Git ZIP archive verified blob-for-blob; tamper rejected',()=>fixture(({author,g,bare,scope})=>{
 const revision=g(['--git-dir='+bare,'rev-parse','HEAD']).toString().trim();
 const raw=g(['--git-dir='+bare,'ls-tree','-r','-z','HEAD']).toString().split('\0').filter(Boolean);
 const entries=raw.map(s=>{const m=/^(\d{6}) blob ([a-f0-9]+)\t(.+)$/.exec(s);return {mode:m[1],oid:m[2],path:m[3]};});
 const zip=g(['-C',author,'archive','--format=zip','--prefix=fixture/',revision]);
 const seen=new Map();assert.equal(zipBlobs(zip,{entries},(e,b)=>seen.set(e.path,b)),entries.length);
 assert.equal(seen.get('app.js').toString(),'export const a=2;\n');
 const altered=entries.map(x=>x.path==='app.js'?{...x,oid:'0'.repeat(40)}:x);
 assert.throws(()=>zipBlobs(zip,{entries:altered},()=>{}),/ACQUIRED_BLOB_MISMATCH/);
}));
test('one approved executable setup prepares pinned source, verifies boundary and accounts all tracked files; tamper rejected',{skip:process.platform==='win32'||Number(process.versions.node.split('.')[0])<24},()=>fixture(({fresh,scope,save,call,workParent,bare,g,author})=>{
 fs.appendFileSync(path.join(fresh,'app.js'),'// dirty\n');
 const digest=save(),d=call('probe-access',digest);assert.equal(d.body.decision.status,'FETCH_PINNED_AUTHORITY');
 const p=d.body.setup_plan;assert(p.plan_sha256);
 assert.equal(call('prepare-static',digest,'0'.repeat(64)).body.code,'APPROVED_PLAN_CHANGED');
 assert(!fs.existsSync(path.join(workParent,scope.workspace.name)));
 const r=call('prepare-static',digest,p.plan_sha256);assert.equal(r.code,0,JSON.stringify(r.body));
 assert.equal(r.body.status,'PREPARED_PARTIAL');assert.equal(r.body.inventory.tracked_entries,4);
 assert.equal(r.body.inventory.screened_tracked,2);assert.equal(r.body.inventory.withheld_tracked,1);assert.equal(r.body.inventory.within_excluded_subtrees,1);
 assert.equal(r.body.inventory.reconciled,true);assert.equal(r.body.ready,false);assert.equal(r.body.semantic_review_complete,false);
 assert(Object.values(r.body.synthetic_boundary).every(x=>x===true));
 const receipt=r.body.receipt_sha256;assert.equal(call('reconcile-inventory',digest,receipt).body.status,'PREPARATION_REVERIFIED');
 const runtime=call('detect-runtime',digest,receipt);assert(runtime.body.synthetic_services.includes('postgresql'));assert.equal(runtime.body.application_ready,false);
 assert.notEqual(call('prepare-static',digest,p.plan_sha256).code,0);
 fs.appendFileSync(path.join(workParent,'generation','screened','snapshot','app.js'),'tamper');
 assert.notEqual(call('reconcile-inventory',digest,receipt).code,0);
 assert.notEqual(call('detect-runtime',digest,receipt).code,0);
}));
test('scope supports explicitly chosen local-only source; does not invent repository baseline',{skip:process.platform==='win32'||Number(process.versions.node.split('.')[0])<24},()=>fixture(({scope,save,call,base})=>{
 const src=path.join(base,'local-only');fs.mkdirSync(src);fs.writeFileSync(path.join(src,'app.js'),'const fixture=1;\n');
 scope.authority=null;scope.localOnly=true;scope.checkouts=[{id:'local',path:src}];
 const digest=save(),d=call('resolve-source',digest);
 assert.equal(d.body.status,'LOCAL_FREEZE_REQUIRED');assert.equal(d.body.decision.baseline,null);
 const p=d.body.setup_plan;const r=call('prepare-static',digest,p.plan_sha256);assert.equal(r.code,0,JSON.stringify(r.body));assert.equal(r.body.inventory,null);assert.equal(r.body.ready,false);
}));

test('all tracked entries are pageable and withheld code gets structural indicators, never raw literal values',{skip:process.platform==='win32'||Number(process.versions.node.split('.')[0])<24},()=>fixture(({author,fresh,scope,save,call,g})=>{
 fs.writeFileSync(path.join(author,'auth.js'),'const password = "SyntheticFixtureSecret123";\nif (account.allowed) return token;\n');
 g(['-C',author,'add','auth.js']);g(['-C',author,'commit','-m','fixture withheld code']);g(['-C',author,'push','origin','HEAD:main']);
 const digest=save(),d=call('resolve-source',digest);
 const r=call('prepare-static',digest,d.body.setup_plan.plan_sha256);assert.equal(r.code,0,JSON.stringify(r.body));
 const receipt=r.body.receipt_sha256;let rows=[],next=1;
 while(next!==null){const p=call('inventory-page',digest,receipt,String(next),'2');assert.equal(p.code,0,JSON.stringify(p.body));rows.push(...p.body.rows);next=p.body.next_start;}
 assert.equal(rows.length,5);assert.equal(new Set(rows.map(x=>x.tracked_id)).size,5);
 const withheld=rows.find(x=>x.status==='BLOCKED_SENSITIVE_PATTERN');assert(withheld?.screening_id);
 const out=call('structure-page',digest,receipt,withheld.screening_id,'1','2');
 assert.equal(out.code,0,JSON.stringify(out.body));assert.equal(out.body.kind,'STRUCTURAL_INDICATORS_ONLY');assert.equal(out.body.semantic_review_complete,false);
 assert(!/SyntheticFixtureSecret|password|account|token/.test(JSON.stringify(out.body)));
 assert.notEqual(call('structure-page',digest,receipt,withheld.screening_id,'999','2').code,0);
}));

test('unavailable local candidate does not stop authoritative discovery; project-controlled executable is refused',()=>fixture(({base,fresh,scope,save,call})=>{
 scope.checkouts.push({id:'missing',path:path.join(base,'not-present')});
 const d=save(),r=call('resolve-source',d);assert.equal(r.code,0);assert.equal(r.body.decision.selected,'fresh');
 assert.equal(r.body.decision.dispositions.find(x=>x.id==='missing').status,'UNVERIFIED');
 const fake=path.join(fresh,process.platform==='win32'?'git.exe':'git');fs.writeFileSync(fake,'fixture executable must never run',{mode:0o700});
 scope.tools.git=fake;
 assert.equal(call('resolve-source',save()).body.code,'PROJECT_CONTROLLED_TOOL');
}));
