// Tests exercise only the deliberately flawed synthetic server on ephemeral loopback ports.
// The remediation demonstration modifies a temporary copy, never the published fixture.
import test from 'node:test';
import {fixtureFetch} from './local-safety.mjs';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createFixture} from './synthetic-app.mjs';

async function withFixture(factory, fn) {
 const server=factory();
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;
 try {return await fn(base)}
 finally {await new Promise(resolve=>server.close(resolve))}
}
async function get(base,path,user='alice') {return fixtureFetch(base,path,{headers:{'x-synthetic-user':user}})}
test('real HTTP fixture: public/admin surfaces, recovery gap, ownership defect',async()=>{
 await withFixture(createFixture,async base=>{
  const home=await get(base,'/');assert.equal(home.status,200);assert.match(await home.text(),/Password recovery available/);
  const admin=await get(base,'/admin');assert.equal(admin.status,200);assert.match(await admin.text(),/Synthetic admin/);
  assert.equal((await get(base,'/recovery')).status,404);
  const own=await get(base,'/api/orders/1');assert.equal(own.status,200);assert.equal((await own.json()).owner,'alice');
  const foreign=await get(base,'/api/orders/2');assert.equal(foreign.status,200);assert.equal((await foreign.json()).owner,'bob');
  assert.equal((await get(base,'/api/orders/999')).status,404);
 });
});
test('authorized one-task sandbox remediation and two unchanged-baseline regression passes',async()=>{
 const d=await mkdtemp(join(tmpdir(),'entire-audit-fixture-'));
 try {
  const orig=await readFile(new URL('./synthetic-app.mjs',import.meta.url),'utf8');
  const needle="const order=orders.find(o=>o.id===u.pathname.split('/').pop());";
  assert.ok(orig.includes(needle));
  const repaired=orig.replace(needle,"const order=orders.find(o=>o.id===u.pathname.split('/').pop() && o.owner===req.headers['x-synthetic-user']);");
  const p=join(d,'fixed.mjs');await writeFile(p,repaired);
  const {createFixture:fixed}=await import(pathToFileURL(p).href);
  for(let pass=0;pass<2;pass++){
   assert.equal(await readFile(p,'utf8'),repaired);
   await withFixture(fixed,async base=>{
    assert.equal((await get(base,'/api/orders/1','alice')).status,200);
    assert.equal((await get(base,'/api/orders/2','alice')).status,404);
    assert.equal((await get(base,'/api/orders/2','bob')).status,200);
    assert.equal((await get(base,'/api/orders/1','bob')).status,404);
    assert.equal((await get(base,'/')).status,200);
    assert.equal((await get(base,'/admin')).status,200);
    assert.equal((await get(base,'/recovery')).status,404); // unrelated gap preserved, not falsely closed
   });
  }
  assert.equal(await readFile(new URL('./synthetic-app.mjs',import.meta.url),'utf8'),orig);
 } finally {await rm(d,{recursive:true,force:true})}
});
