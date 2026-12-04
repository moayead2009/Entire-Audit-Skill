import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const skill=read('SKILL.md');
const fm=skill.match(/^---\n([\s\S]*?)\n---\n/);
assert(fm,'missing frontmatter');
assert.match(fm[1],/^name: entire-audit$/m);
assert.match(fm[1],/^description: .{1,1024}$/m);
assert.match(fm[1],/^license: MIT$/m);
assert.match(fm[1],/^  version: "[^"]+"$/m);
assert(skill.split('\n').length<500);
const manifest=JSON.parse(read('references/manifest.json'));
const keys=new Set();
for(const x of manifest){
 const lines=read(x.file).split('\n');
 assert.equal(lines[x.start-1].replace(/^#+ /,''),x.heading);
 assert(x.end>=x.start&&x.end<=lines.length);
 assert(!keys.has(x.heading),'duplicate heading '+x.heading);keys.add(x.heading);
}
for(const [part,min,max] of [[1,0,11],[2,1,42]])for(let i=min;i<=max;i++){
 for(const pre of ['','Expansion '])assert([...keys].some(k=>k.startsWith(pre+'Part '+part+' Section '+i+' -')), 'missing '+part+'/'+i+'/'+pre);
}
for(let i=43;i<=70;i++){
 assert([...keys].some(k=>k.startsWith(i+'. ')),'missing '+i);
 assert([...keys].some(k=>k.startsWith('Expansion Section '+i+' -')),'missing expansion '+i);
}
for(const p of ['references/OPERATING-RULES.md','references/REPORT-FORMAT.md','references/DESIGN-AND-PRODUCT.md','references/INDEX.md','templates/checkpoint.json','templates/records.md','tests/EVALUATIONS.md','docs/COMPATIBILITY.md'])assert(fs.existsSync(p),p);
for(const p of fs.readdirSync('schemas'))JSON.parse(read('schemas/'+p));
const cp=JSON.parse(read('templates/checkpoint.json'));assert.equal(cp.mode,'AUDIT_ONLY');assert.equal(cp.configuration.suggest_features,false);assert.equal(cp.configuration.production_write_tests,false);
const f=JSON.parse(read('tests/fixture.json')),c=f.counts;assert.equal(c.pass+c.fail+c.blocked+c.not_run,f.expected.required);assert.equal(f.expected.required+c.na,f.expected.total);assert.equal(c.pass+c.fail,f.expected.executed);assert.equal(new Set(f.findings.map(x=>x.id)).size,f.findings.length);
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(e.name==='.git'||e.name==='node_modules')continue;const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.md')&&!p.includes('sections-')){for(const m of read(p).matchAll(/\]\(([^)\s]+)\)/g)){const target=m[1];if(/^(https?:|mailto:|#)/.test(target))continue;assert(fs.existsSync(path.resolve(path.dirname(p),target.split('#')[0])),'broken link '+p+' -> '+target);}}}}
walk('.');
const rules=read('references/OPERATING-RULES.md');for(const t of ['production_write_tests | false','suggest_features | false','competitor_research | false','Gate B N/A','two fully executed clean passes','SUGGESTION-*','INSUFFICIENT EVIDENCE'])assert(rules.includes(t),'missing rule '+t);
console.log('Static validation passed: '+manifest.length+' indexed base/expansion sections, metadata, references, links, fixture arithmetic and safety defaults. No agent execution claimed.');
