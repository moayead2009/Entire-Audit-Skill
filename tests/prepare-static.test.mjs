import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const helper=fs.realpathSync(fileURLToPath(new URL('../scripts/prepare-static.mjs',import.meta.url)));
function fixture(run){
 const temp=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'audit-static-fixture-')));
 const source=path.join(temp,'project'),work=path.join(temp,'work'),other=path.join(temp,'outside');
 for(const d of [source,work,other])fs.mkdirSync(d);
 fs.mkdirSync(path.join(source,'app'));fs.mkdirSync(path.join(source,'storage'));
 fs.writeFileSync(path.join(source,'app','index.php'),'<?php\n// fixture never executed\nthrow new Error("SYNTHETIC-NO-EXECUTION");\n');
 fs.writeFileSync(path.join(source,'package.json'),'{"name":"synthetic-fixture"}\n');
 fs.writeFileSync(path.join(source,'broken.json'),'{bad json');
 fs.writeFileSync(path.join(source,'.env'),'SECRET_VALUE=synthetic_private_data\n');
 fs.writeFileSync(path.join(source,'app','settings.txt'),'API_KEY=AAAAAAAAAAAAAAAAAAAA\n');
 fs.writeFileSync(path.join(source,'storage','customer.txt'),'SYNTHETIC-PRIVATE-CANARY');
 fs.writeFileSync(path.join(other,'canary.txt'),'outside synthetic canary');
 const env={NODE_ENV:'test'};if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
 const grants=(dir)=>['--allow-fs-read='+dir,'--allow-fs-read='+path.join(dir,'*')];
 const launch=(args,extra=[])=>spawnSync(process.execPath,[...extra,helper,...args],{env,encoding:'utf8',shell:false,timeout:10000,maxBuffer:1024*1024});
 const prepare=()=>launch(['prepare',source,work],['--permission','--allow-fs-read='+helper,...grants(source),...grants(work),'--allow-fs-write='+path.join(work,'*')]);
 const inspect=baseline=>launch(['inspect',work,baseline],['--permission','--allow-fs-read='+helper,...grants(work)]);
 const parse=r=>{assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 try{return run({temp,source,work,other,env,grants,launch,prepare,inspect,parse});}
 finally{fs.rmSync(temp,{recursive:true,force:true});}
}
test('real restricted static setup executes independent source preparation with withheld secret and private subtree',()=>fixture(({source,work,prepare,inspect,parse})=>{
 const r=prepare(),result=parse(r);
 assert.equal(result.screened_files,3);assert.equal(result.counts.BLOCKED_SENSITIVE_NAME,1);
 assert.equal(result.counts.BLOCKED_SENSITIVE_PATTERN,1);assert.equal(result.blocked_subtrees,1);
 assert.equal(result.inventory_complete,false);assert.equal(result.semantic_review_complete,false);
 const m=JSON.parse(fs.readFileSync(path.join(work,'inventory.json'),'utf8'));
 assert.equal(m.baseline,result.baseline);assert.equal(m.entries.length,6);
 for(const row of m.entries.filter(x=>x.status==='SCREENED_COPY'))assert.deepEqual(fs.readFileSync(path.join(work,'snapshot',row.relative)),fs.readFileSync(path.join(source,row.relative)));
 assert(!fs.existsSync(path.join(work,'snapshot','.env')));
 assert(!fs.existsSync(path.join(work,'snapshot','storage')));
 assert(!fs.existsSync(path.join(work,'snapshot','app','settings.txt')));
 const scan=inspect(result.baseline),report=parse(scan);
 assert.equal(report.analyzed_files,3);assert.equal(report.json_valid,1);assert.equal(report.json_invalid,1);
 assert.equal(report.read_only_process,true);assert.equal(report.runtime_tests_executed,0);
 for(const marker of ['SYNTHETIC-NO-EXECUTION','synthetic_private_data','AAAAAAAAAAAAAAAAAAAA','customer.txt','settings.txt'])assert(!r.stdout.includes(marker)&&!scan.stdout.includes(marker));
 assert.notEqual(prepare().status,0); // never overwrite prior generation
}));
test('static setup rejects unrestricted execution, source destination overlap and missing restricted write grant',()=>fixture(({source,work,launch,grants})=>{
 assert.notEqual(launch(['prepare',source,work]).status,0);
 const restricted=['--permission','--allow-fs-read='+helper,...grants(source),...grants(work)];
 assert.notEqual(launch(['prepare',source,work],restricted).status,0);
 assert.notEqual(launch(['prepare',source,source],restricted).status,0);
 assert(!fs.existsSync(path.join(work,'snapshot')));
}));
test('static inspection rejects wrong pin, modified snapshot and unexpected snapshot file',()=>fixture(({work,prepare,inspect,parse})=>{
 const p=parse(prepare());
 assert.notEqual(inspect('a'.repeat(64)).status,0);
 const extra=path.join(work,'snapshot','unexpected.txt');fs.writeFileSync(extra,'synthetic');
 assert.notEqual(inspect(p.baseline).status,0);fs.unlinkSync(extra);
 fs.appendFileSync(path.join(work,'snapshot','package.json'),' ');
 assert.notEqual(inspect(p.baseline).status,0);
}));
test('synthetic denial probes enforce selected filesystem grants and no child-process capability',()=>fixture(({source,work,other,env,grants})=>{
 const outside=path.join(other,'canary.txt'),denyWrite=path.join(source,'denied.txt'),okWrite=path.join(work,'allowed.txt');
 const script='const fs=require("node:fs"); const [read,write,ok]=process.argv.slice(1); let r=0,w=0;try{fs.readFileSync(read)}catch(e){r=Number(e.code==="ERR_ACCESS_DENIED")}try{fs.writeFileSync(write,"fixture",{flag:"wx"})}catch(e){w=Number(e.code==="ERR_ACCESS_DENIED")}fs.writeFileSync(ok,"fixture",{flag:"wx"}); console.log(JSON.stringify({r,w,child:process.permission.has("child")}))';
 const result=spawnSync(process.execPath,['--permission',...grants(source),...grants(work),'--allow-fs-write='+path.join(work,'*'),'-e',script,outside,denyWrite,okWrite],{env,encoding:'utf8',shell:false,timeout:10000});
 assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout),{r:1,w:1,child:false});
 assert(!fs.existsSync(denyWrite));assert.equal(fs.readFileSync(okWrite,'utf8'),'fixture');
}));
test('snapshot ignores hard-linked files and rejects unexpected linked snapshot entries',()=>fixture(({source,work,other,prepare,inspect,parse})=>{
 fs.linkSync(path.join(other,'canary.txt'),path.join(source,'linked.txt'));
 const p=parse(prepare());assert.equal(p.counts.BLOCKED_SIZE_OR_LINK,1);
 assert(!fs.existsSync(path.join(work,'snapshot','linked.txt')));
 fs.linkSync(path.join(other,'canary.txt'),path.join(work,'snapshot','unregistered.txt'));
 assert.notEqual(inspect(p.baseline).status,0);
}));
test('metadata discovery resolves a nested source root without reading source or secret folders',()=>fixture(({temp,source,launch,grants,parse})=>{
 const outer=path.join(temp,'wrapper');fs.mkdirSync(outer);
 const nested=path.join(outer,'project');fs.renameSync(source,nested);
 fs.mkdirSync(path.join(outer,'storage'));fs.writeFileSync(path.join(outer,'storage','package.json'),'{"name":"private"}');
 const result=parse(launch(['discover',outer],['--permission','--allow-fs-read='+helper,...grants(outer)]));
 assert.deepEqual(result.candidates,[{relative_root:'project',markers:['package.json']}]);
 assert.equal(result.source_contents_read,false);
 assert.equal(result.truncated,false);
 assert.notEqual(launch(['discover',outer]).status,0);
}));
