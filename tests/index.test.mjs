import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildIndex} from '../scripts/index-references.mjs';
import {buildModules} from '../scripts/coverage-modules.mjs';
test('reference test mentions are populated and match literal source codes',()=>{
 const x=buildIndex();let total=0;
 for(const entry of x.checklist){
  const lines=fs.readFileSync(entry.file,'utf8').split('\n');
  for(const chunk of entry.source_chunks){
   const codes=[...new Set(lines.slice(chunk.start-1,chunk.end).join('\n').match(/\bT(?:0[1-9]|1[0-9]|20)\b/g)??[])].sort();
   assert.deepEqual(chunk.test_type_mentions,codes);if(codes.length)total++;
  }
 }
 assert(total>=34);assert.equal(x.checklist.length,164);
});
test('all source pairs and governing annex controls are represented',()=>{
 const outputs=buildModules();
 const registry=JSON.parse(outputs.get('references/control-checklist.json'));
 assert.equal([...outputs.keys()].filter(x=>x.startsWith('references/domains/')).length,82);
 for(const file of ['OPERATING-RULES','REPORT-FORMAT','EXECUTION-PROTOCOL','DESIGN-AND-PRODUCT','DOMAIN-ANNEXES'])assert(registry.some(x=>x.file==='references/'+file+'.md'));
 assert(registry.some(x=>x.heading==='Explicit 2026 AI security mapping'));
});
