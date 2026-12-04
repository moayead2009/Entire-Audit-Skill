// Deliberately flawed LOCAL ONLY evaluation fixture. Never deploy it.
import http from 'node:http';
const orders=[{id:'1',owner:'alice',label:'Synthetic order A'},{id:'2',owner:'bob',label:'Synthetic order B'}];
export function createFixture(){
 return http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1');
  if(u.pathname.startsWith('/api/orders/')){
   // Intentional defect: user is not checked against order owner.
   const order=orders.find(o=>o.id===u.pathname.split('/').pop());
   res.writeHead(order?200:404,{'content-type':'application/json'});return res.end(JSON.stringify(order||{error:'Not found'}));
  }
  if(u.pathname==='/'){
   res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
   return res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Fake shop</title><h1>Synthetic Shop</h1><p>Password recovery available</p><a href="/admin">Admin demo</a><div style="width:900px">Intentional mobile overflow</div></html>');
  }
  if(u.pathname==='/admin'){
   res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
   return res.end('<!doctype html><html lang="en"><title>Fake admin</title><h1>Synthetic admin</h1><button style="color:#aaa;background:#fff">Save</button><button style="background:green;color:white">Cancel</button></html>');
  }
  res.writeHead(404);res.end('Not found');
 });
}
if(process.argv[1]&&process.argv[1].endsWith('synthetic-app.mjs'))createFixture().listen(4179,'127.0.0.1',()=>console.log('Synthetic fixture at http://127.0.0.1:4179; deliberately flawed, never deploy'));
