// Developer-only integration fixture. No user application source, credentials,
// network exposure or project mount. Run only on a disposable CI Docker host.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
const image=process.argv[2];
assert.match(image??'',/^sha256:[a-f0-9]{64}$/);
assert.equal(process.platform,'linux','fixture requires a disposable Linux Docker runner');
const docker='/usr/bin/docker';
const env={PATH:'/usr/bin:/bin',LANG:'C',LC_ALL:'C',HOME:process.env.HOME??'/tmp'};
function run(args,timeout=60000){
 const r=spawnSync(docker,['--host','unix:///var/run/docker.sock',...args],{encoding:'utf8',env,timeout,maxBuffer:1024*1024,shell:false,stdio:['ignore','pipe','pipe']});
 assert.equal(r.status,0,'fixed synthetic Docker fixture operation failed');
 return r.stdout.trim();
}
const code="import {DatabaseSync} from 'node:sqlite';import {createServer} from 'node:http';import fs from 'node:fs';const db=new DatabaseSync(':memory:');db.exec('create table fixture(id integer, value text)');db.prepare('insert into fixture values (?,?)').run(1,'synthetic');const row=db.prepare('select value from fixture where id=?').get(1);const server=createServer((req,res)=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(row))});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const response=await fetch('http://127.0.0.1:'+server.address().port+'/health');const body=await response.json();let outsideWriteDenied=false;try{fs.writeFileSync('/fixture-denied','synthetic')}catch{outsideWriteDenied=true}fs.writeFileSync('/tmp/fixture','synthetic');const routes=fs.readFileSync('/proc/net/route','utf8').trim().split('\\n').slice(1);const status=fs.readFileSync('/proc/self/status','utf8');console.log(JSON.stringify({application_booted:true,http_ok:response.status===200&&body.value==='synthetic',synthetic_database_ok:row.value==='synthetic',no_ipv4_default_route:!routes.some(r=>r.split(/\\s+/)[1]==='00000000'),non_root:process.getuid()!==0,capabilities_dropped:/^CapEff:\\s*0+$/m.test(status),no_new_privileges:/^NoNewPrivs:\\s*1$/m.test(status),outside_write_denied:outsideWriteDenied,tmp_write_ok:fs.readFileSync('/tmp/fixture','utf8')==='synthetic'}));}finally{await new Promise(r=>server.close(r));db.close();}";
let container=null;
try{
 const selected=JSON.parse(run(['image','inspect',image]));assert.equal(selected.length,1);assert.equal(selected[0].Id,image);
 container=run(['create','--name','entire-audit-fixture-'+randomBytes(8).toString('hex'),'--network','none','--read-only','--tmpfs','/tmp:rw,noexec,nosuid,nodev,size=16m','--user','65534:65534','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','256m','--cpus','1','--pull','never','--entrypoint','node',image,'--no-warnings','--input-type=module','-e',code]);
 assert.match(container,/^[a-f0-9]{64}$/);
 const [info]=JSON.parse(run(['inspect',container])),h=info.HostConfig;
 assert.equal(info.Image,image);assert.equal(h.NetworkMode,'none');assert.equal(h.ReadonlyRootfs,true);assert.equal(h.Privileged,false);
 assert.equal(info.Config.User,'65534:65534');assert(h.CapDrop.includes('ALL'));assert(h.SecurityOpt.some(x=>x.startsWith('no-new-privileges')));
 assert.equal(h.PidsLimit,64);assert.equal(h.Memory,256*1024*1024);assert.equal(h.NanoCpus,1000000000);
 assert(!h.Binds?.length);assert(!h.PortBindings||Object.keys(h.PortBindings).length===0);assert(!h.Devices?.length);
 assert.equal(Object.keys(h.Tmpfs??{}).length,1);assert(Object.hasOwn(h.Tmpfs,'/tmp'));
 assert(info.Mounts.every(m=>m.Type==='tmpfs'&&m.Destination==='/tmp'));
 const receipt=JSON.parse(run(['start','-a',container],90000));
 assert(Object.values(receipt).every(v=>v===true));assert.equal(Object.keys(receipt).length,9);
 const [after]=JSON.parse(run(['inspect',container]));assert.equal(after.State.ExitCode,0);
 console.log(JSON.stringify({fixture_status:'PASSED',image_id:image,...receipt,real_project_runtime_verified:false,browser_verified:false,production_access_verified:false}));
}finally{if(container&&/^[a-f0-9]{64}$/.test(container))run(['rm','-f',container]);}
