import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {buildRuntime} from '../scripts/runtime-package.mjs';
import {fixtureFetch,fixtureCli} from './local-safety.mjs';
import {createServer} from 'node:http';
import {once} from 'node:events';

test('runtime package retains all original sections, exact bytes and safe helper dependencies but excludes developer tools',async()=>{
  const temp=await mkdtemp(join(tmpdir(),'audit-package-'));
  try{
    const output=join(temp,'entire-audit'), manifest=buildRuntime(output);
    const paths=manifest.files.map(x=>x.path);
    assert(paths.includes('LICENSE') && paths.includes('NOTICE.md'));
    assert(paths.includes('SKILL.md')&&paths.includes('references/sections-01-42.md')&&paths.includes('references/sections-43-70.md'));
    assert.equal(JSON.parse(fs.readFileSync(join(output,'references/manifest.json'),'utf8')).length,164);
    assert.equal(paths.filter(p=>p.startsWith('references/domains/')).length,82);
    assert(!paths.some(p=>p.startsWith('tests/')||p.startsWith('.github/')||p.includes('capture-demo')||p.includes('runtime-package.mjs')||p.includes('validate.mjs')));
    assert.equal(Object.hasOwn(JSON.parse(fs.readFileSync(join(output,'package.json'),'utf8')),'scripts'),false);
    for(const row of manifest.files){
      const bytes=fs.readFileSync(join(output,row.path));
      assert.equal(bytes.length,row.bytes);
      assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256);
      assert.deepEqual(bytes,fs.readFileSync(new URL('../'+row.source,import.meta.url)));
    }
    assert.throws(()=>buildRuntime(output));
  }finally{await rm(temp,{recursive:true,force:true});}
});
test('developer fixture client rejects external and credential-bearing URLs, arbitrary options and redirects',async()=>{
  for(const base of ['https://127.0.0.1:1','http://example.invalid:123','http://user:pass@127.0.0.1:123','http://127.0.0.1','http://127.0.0.1:123/private'])assert.throws(()=>fixtureFetch(base,'/'));
  assert.throws(()=>fixtureFetch('http://127.0.0.1:123','//example.invalid/x'));
  assert.throws(()=>fixtureFetch('http://127.0.0.1:123','/',{dispatcher:'untrusted'}));
  const server=createServer((req,res)=>{res.writeHead(302,{Location:'https://example.invalid/never-contact'});res.end();});
  server.listen(0,'127.0.0.1');await once(server,'listening');
  try{await assert.rejects(fixtureFetch('http://127.0.0.1:'+server.address().port,'/'));}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});
test('developer CLI wrapper rejects arbitrary executable names and accepts only fixed fixture commands',()=>{
  assert.throws(()=>fixtureCli('arbitrary-command','{}'));
  const result=fixtureCli('redact','{"status":200,"body":"synthetic-secret"}');
  assert.equal(result.status,0);
  assert.deepEqual(JSON.parse(result.stdout),{status:200});
});
