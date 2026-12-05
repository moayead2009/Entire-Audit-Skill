import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import Ajv2020 from 'ajv/dist/2020.js';
import {buildIndex} from './index-references.mjs';
import {reconcile} from './records.mjs';
import {checkModules} from './coverage-modules.mjs';
import {validateExample} from './report-contract.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const skill=read('SKILL.md'),fm=skill.match(/^---\n([\s\S]*?)\n---\n/);
assert(fm,'missing frontmatter');
assert.match(fm[1],/^name: entire-audit$/m);
assert.match(fm[1],/^description: .{1,1024}$/m);
assert.match(fm[1],/^license: MIT$/m);
const version=fm[1].match(/^  version: "([^"]+)"$/m)?.[1];assert(version);assert.equal(json('package.json').version,version);
assert(skill.split('\n').length<500);
assert.match(fm[1],/^compatibility: .{1,500}$/m);
assert.match(read('skill.yaml'),/^name: "entire_audit"$/m); // Muse alias, documented independently of native directory.
const expected=buildIndex(),manifest=json('references/manifest.json');
assert.deepEqual(manifest,expected.manifest);assert.deepEqual(json('references/checklist.json'),expected.checklist);assert.equal(read('references/INDEX.md'),expected.index);
assert.equal(manifest.length,164);checkModules();
for(const entry of expected.checklist){const lines=read(entry.file).split("\n");for(const c of entry.source_chunks){const actual=[...new Set(lines.slice(c.start-1,c.end).join("\n").match(/\bT(?:0[1-9]|1[0-9]|20)\b/g)??[])].sort();assert.deepEqual(c.test_type_mentions,actual);}}
assert(expected.checklist.some(x=>x.source_chunks.some(c=>c.test_type_mentions.includes("T20"))));assert.equal(new Set(expected.checklist.map(x=>x.id)).size,164);
const keys=new Set(manifest.map(x=>x.heading));assert.equal(keys.size,164);
for(const [part,min,max] of [[1,0,11],[2,1,42]])for(let i=min;i<=max;i++)for(const pre of ['','Expansion '])assert([...keys].some(k=>k.startsWith(pre+'Part '+part+' Section '+i+' -')));
for(let i=43;i<=70;i++){assert([...keys].some(k=>k.startsWith(i+'. ')));assert([...keys].some(k=>k.startsWith('Expansion Section '+i+' -')))}
for(const p of ['references/OPERATING-RULES.md','references/REPORT-FORMAT.md','references/DESIGN-AND-PRODUCT.md','references/EXECUTION-PROTOCOL.md','references/DOMAIN-ANNEXES.md','templates/checkpoint.json','templates/records.md','tests/EVALUATIONS.md','docs/COMPATIBILITY.md'])assert(fs.existsSync(p),p);
const ajv=new Ajv2020({allErrors:true,strict:true}),validators={};
for(const p of fs.readdirSync('schemas').filter(p=>p.endsWith('.schema.json')))validators[p.replace('.schema.json','')]=ajv.compile(json('schemas/'+p));
function validate(kind,x){const v=validators[kind];assert(v(x),kind+' '+JSON.stringify(v.errors))}
const cp=json('templates/checkpoint.json');assert.equal(cp.schema_version,3);assert(!validators.checkpoint(cp));validate('checkpoint',json('tests/checkpoint-fixture.json'));assert.equal(cp.mode,'AUDIT_ONLY');assert.equal(cp.configuration.suggest_features,false);assert.equal(cp.configuration.competitor_research,false);assert.equal(cp.configuration.production_write_tests,false);
const f=json('tests/fixture.json'),c=f.counts;assert.equal(c.pass+c.fail+c.blocked+c.not_run,f.expected.required);assert.equal(f.expected.required+c.na,f.expected.total);assert.equal(c.pass+c.fail,f.expected.executed);assert.equal(new Set(f.findings.map(x=>x.id)).size,f.findings.length);
const records=json('tests/record-fixture.json');for(const [key,kind] of Object.entries({inventory:'inventory',tests:'atomic-test',evidence:'evidence',findings:'finding',suggestions:'suggestion'}))for(const row of records[key])validate(kind,row);
assert.deepEqual(reconcile(records).errors,[]);
assert(!validators.finding({...records.findings[0],status:'Done'}));
assert(!validators['atomic-test']({...records.tests[0],evidence_ids:[]}));
assert(!validators['atomic-test']({...records.tests[0],status:'Blocked',reason:''}));
assert(!validators.checkpoint({...cp,scope_fingerprint:'not-hash'}));
function slugs(p){const used=new Map(),out=new Set();for(const l of read(p).split('\n')){const m=l.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);if(!m)continue;const base=m[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s/g,'-');const n=used.get(base)??0;used.set(base,n+1);out.add(n?base+'-'+n:base)}return out}
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(['.git','node_modules'].includes(e.name))continue;const p=path.join(dir,e.name);if(e.isDirectory()&&p!=='references/domains')walk(p);else if(p.endsWith('.md')){for(const m of read(p).matchAll(/\]\(([^)\s]+)\)/g)){const target=m[1];if(/^(https?:|mailto:)/.test(target))continue;const [file,anchor]=target.split('#');const dest=file?path.resolve(path.dirname(p),decodeURIComponent(file)):p;assert(fs.existsSync(dest),'broken link '+p+' -> '+target);if(anchor&&dest.endsWith('.md'))assert(slugs(dest).has(decodeURIComponent(anchor)),'broken anchor '+p+' -> '+target)}}}}
walk('.');
const rules=read('references/OPERATING-RULES.md');for(const t of ['production_write_tests | false','suggest_features | false','competitor_research | false','Gate B N/A','two fully executed clean passes','SUGGESTION-*','INSUFFICIENT EVIDENCE'])assert(rules.includes(t),'missing rule '+t);
for(const p of ['EXAMPLE.md','docs/EXAMPLE-API.md'])validateExample(read(p),p,version);
assert(read('README.md').includes('Release candidate '+version));
assert(!validators.checkpoint({...json('tests/checkpoint-fixture.json'),configuration:{...cp.configuration,max_api_cost:1}}));
assert(!validators.finding({...records.findings[0],status:'Verified-Closed'}));
assert(!validators['atomic-test']({...records.tests[0],timestamp:'not-a-timestamp'}));
console.log('Static validation passed: 164 exact reference ranges and hashes, native metadata/Muse alias, local links/anchors, six schemas, record fixtures, arithmetic, report structure and safety defaults. No native agent execution claimed.');
