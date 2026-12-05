import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const helper=fs.realpathSync(fileURLToPath(new URL('../scripts/discover-remote.mjs',import.meta.url)));
const parser=fs.realpathSync(fileURLToPath(new URL('../scripts/remote-selection.mjs',import.meta.url)));
test('restricted executable projects only approved matching profiles and endpoints, never private keys or unrelated hosts',()=>{
 const base=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'remote-discovery-')));
 const dir=path.join(base,'metadata');fs.mkdirSync(dir);
 const file=path.join(dir,'app_normal_known_hosts');
 fs.writeFileSync(file,'192.0.2.7 ssh-ed25519 SYNTHETIC-KEY fake comment\n');
 fs.writeFileSync(path.join(dir,'app_private_key'),'PRIVATE-CANARY');
 fs.writeFileSync(path.join(dir,'other_known_hosts'),'192.0.2.9 ssh-rsa UNRELATED');
 fs.writeFileSync(path.join(dir,'app_rescue_known_hosts'),'192.0.2.8 ssh-ed25519 SYNTHETIC-RESCUE');
 const env={NODE_ENV:'test'};if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
 const opts=['--permission','--allow-fs-read='+helper,'--allow-fs-read='+parser];
 const exec=(grants,args)=>spawnSync(process.execPath,[...grants,helper,...args],{env,encoding:'utf8',shell:false,timeout:10000});
 const parse=r=>{assert.equal(r.status,0,r.stderr);assert(!/PRIVATE-CANARY|SYNTHETIC-KEY|UNRELATED|192\.0\.2\.9/.test(r.stdout));return JSON.parse(r.stdout);};
 try{
  const p=parse(exec([...opts,'--allow-fs-read='+dir,'--allow-fs-read='+path.join(dir,'*')],['profiles',dir,'["app"]']));
  assert.deepEqual(p.profiles,['app_normal_known_hosts','app_rescue_known_hosts']);
  assert.equal(p.credentialContentsRead,false);
  const r=parse(exec([...opts,'--allow-fs-read='+file],['endpoints',dir,'["app"]','app_normal_known_hosts']));
  assert.deepEqual(r.candidates,[{host:'192.0.2.7',port:22}]);assert.equal(r.authorizationVerified,false);
  assert.notEqual(exec(opts,['endpoints',dir,'["app"]','app_normal_known_hosts']).status,0);
  assert.notEqual(exec([...opts,'--allow-fs-read='+path.join(dir,'*')],['endpoints',dir,'["app"]','app_private_key']).status,0);
  assert.notEqual(exec([],['profiles',dir,'["app"]']).status,0);
  fs.linkSync(file,path.join(dir,'app_link_known_hosts'));
  assert.notEqual(exec([...opts,'--allow-fs-read='+path.join(dir,'*')],['endpoints',dir,'["app"]','app_link_known_hosts']).status,0);
 }finally{fs.rmSync(base,{recursive:true,force:true});}
});
