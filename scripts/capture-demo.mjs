// Render the original synthetic fixture via a temporary Chrome profile.
// Usage: CHROME_BIN=/path/to/chrome node scripts/capture-demo.mjs /private/output-dir
import {createFixture} from '../tests/synthetic-app.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,writeFile,rm,mkdir,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
const out=process.argv[2]&&resolve(process.argv[2]),chrome=process.env.CHROME_BIN;
if(!out||!chrome)throw Error('Set CHROME_BIN and output directory');
await mkdir(out,{recursive:true});
const server=createFixture();server.listen(0,'127.0.0.1');await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
try{
 for(const [name,path,size] of [['desktop','/','1024,640'],['mobile','/','390,740'],['admin','/admin','1024,640']]){
  const profile=await mkdtemp(join(tmpdir(),'entire-audit-chrome-'));
  try{
   const shot=join(out,name+'.png');
   const args=['--headless=new','--disable-background-networking','--disable-sync','--disable-extensions','--no-first-run','--no-default-browser-check','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1','--user-data-dir='+profile,'--window-size='+size,'--screenshot='+shot,'--dump-dom',base+path];
   const child=spawn(chrome,args,{stdio:['ignore','pipe','pipe']});
   const chunks=[],errors=[];child.stdout.on('data',c=>chunks.push(c));child.stderr.on('data',c=>errors.push(c));
   const timer=setTimeout(()=>child.kill(),30000);
   let code;try{[code]=await once(child,'close')}catch{throw Error('Chrome could not be started: '+name)}finally{clearTimeout(timer)}
   await writeFile(join(out,name+'.html'),Buffer.concat(chunks));await writeFile(join(out,name+'.browser.log'),Buffer.concat(errors));
   if(code!==0)throw Error('Chrome failed: '+name+' exit '+code);
   await access(shot);console.log('Rendered '+name+' requested viewport '+size);
  }finally{await rm(profile,{recursive:true,force:true})}
 }
}finally{await new Promise(r=>server.close(r))}
