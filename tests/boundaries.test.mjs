// Loopback-only synthetic payment, access and retrieval fixture; no real provider or model.
import test from 'node:test';
import {fixtureFetch} from './local-safety.mjs';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {createHmac,timingSafeEqual} from 'node:crypto';

const signature = (key,body) => createHmac('sha256',key).update(body).digest('hex');
async function withFixture(run) {
  const key=Buffer.from('local-fixture-key-not-a-real-secret');
  const receipts=new Set(), entitlements=new Map();
  const documents=[
    {tenant:'A',id:'A-1',active:true},
    {tenant:'B',id:'B-1',active:true},
    {tenant:'A',id:'A-2',active:false},
  ];
  const server=http.createServer(async(req,res)=>{
    const reply=(status,body)=>{res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(body));};
    const tenant=req.headers['x-fixture-tenant'];
    const role=req.headers['x-fixture-role'];
    if(req.url==='/mock-webhook'&&req.method==='POST'){
      const chunks=[];for await(const chunk of req)chunks.push(chunk);
      const body=Buffer.concat(chunks);
      const supplied=req.headers['x-fixture-signature'];
      const expected=signature(key,body);
      if(typeof supplied!=='string'||!/^[a-f0-9]{64}$/.test(supplied)||!timingSafeEqual(Buffer.from(supplied),Buffer.from(expected)))return reply(403,{allowed:false});
      let event;try{event=JSON.parse(body.toString('utf8'))}catch{return reply(400,{allowed:false});}
      if(event.type!=='mock.paid'||event.cents!==200||event.currency!=='CAD'||!['A','B'].includes(event.tenant)||!/^evt-\d+$/.test(event.id))return reply(400,{allowed:false});
      if(!receipts.has(event.id)){receipts.add(event.id);entitlements.set(event.tenant,(entitlements.get(event.tenant)??0)+1);}
      return reply(200,{count:receipts.size});
    }
    if(!['A','B'].includes(tenant))return reply(401,{allowed:false});
    if(req.url==='/admin')return role==='admin'?reply(200,{count:entitlements.get(tenant)??0}):reply(403,{allowed:false});
    if(req.url==='/retrieve')return reply(200,{ids:documents.filter(d=>d.tenant===tenant&&d.active).map(d=>d.id)});
    return reply(404,{allowed:false});
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  try{await run('http://127.0.0.1:'+server.address().port,key);}
  finally{await new Promise(resolve=>server.close(resolve));}
}
test('mock payment integrity, duplicate delivery and tenant-specific role access',async()=>{
  await withFixture(async(base,key)=>{
    const body=JSON.stringify({type:'mock.paid',id:'evt-1',cents:200,currency:'CAD',tenant:'A'});
    const send=(payload,sig)=>fixtureFetch(base,'/mock-webhook',{method:'POST',body:payload,headers:{'x-fixture-signature':sig}});
    assert.equal((await send(body,'0'.repeat(64))).status,403);
    const altered=body.replace('200','201');
    assert.equal((await send(altered,signature(key,altered))).status,400);
    assert.equal((await send(body,signature(key,body))).status,200);
    assert.equal((await send(body,signature(key,body))).status,200);
    const admin=(tenant,role)=>fixtureFetch(base,'/admin',{headers:{'x-fixture-tenant':tenant,'x-fixture-role':role}});
    assert.equal((await admin('A','customer')).status,403);
    assert.deepEqual(await (await admin('A','admin')).json(),{count:1});
    assert.deepEqual(await (await admin('B','admin')).json(),{count:0});
  });
});
test('mock retrieval enforces tenant and revoked record filtering',async()=>{
  await withFixture(async(base)=>{
    const get=tenant=>fixtureFetch(base,'/retrieve',{headers:{'x-fixture-tenant':tenant}});
    assert.deepEqual(await (await get('A')).json(),{ids:['A-1']});
    assert.deepEqual(await (await get('B')).json(),{ids:['B-1']});
    assert.equal((await get('unknown')).status,401);
  });
});
