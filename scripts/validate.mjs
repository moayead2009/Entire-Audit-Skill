import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import Ajv2020 from 'ajv/dist/2020.js';
import { buildIndex } from './index-references.mjs';
import { reconcile } from './records.mjs';
import { validateLedger } from './ledger-schema.mjs';
import { checkModules } from './coverage-modules.mjs';
import { validateExample } from './report-contract.mjs';
import { checkPreservation } from './check-preservation.mjs';

const read = file => fs.readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));

function validateMetadata() {
  const skill = read('SKILL.md'), frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);
  assert(frontmatter, 'missing frontmatter');
  assert.match(frontmatter[1], /^name: entire-audit$/m);
  assert.match(frontmatter[1], /^description: .{1,1024}$/m);
  assert.match(frontmatter[1], /^license: GPL-3[.]0-only$/m);
  assert.equal(json("package.json").license,"GPL-3.0-only");
  assert.equal(json("runtime-package.json").license,"GPL-3.0-only");
  assert.equal(json("package-lock.json").packages[""].license,"GPL-3.0-only");
  assert(read("NOTICE.md").includes("Copyright (c) 2026 Mouaiad Hejazi"));
  assert.match(frontmatter[1], /^compatibility: .{1,500}$/m);
  const version = frontmatter[1].match(/^  version: "([^"]+)"$/m)?.[1];
  assert(version);
  assert.equal(json('package.json').version, version);
  assert.equal(json('package-lock.json').version, version);
  assert(skill.split('\n').length < 500);
  assert.match(read('skill.yaml'), /^name: "entire_audit"$/m);
  return version;
}

function validateReferences() {
  const expected = buildIndex(), manifest = json('references/manifest.json');
  assert.deepEqual(manifest, expected.manifest);
  assert.deepEqual(json('references/checklist.json'), expected.checklist);
  assert.equal(read('references/INDEX.md'), expected.index);
  assert.equal(manifest.length, 164);
  checkModules();
  for (const entry of expected.checklist) {
    const lines = read(entry.file).split('\n');
    for (const chunk of entry.source_chunks) {
      const actual = [...new Set(lines.slice(chunk.start - 1, chunk.end).join('\n').match(/\bT(?:0[1-9]|1[0-9]|20)\b/g) ?? [])].sort();
      assert.deepEqual(chunk.test_type_mentions, actual);
    }
  }
  assert(expected.checklist.some(entry => entry.source_chunks.some(chunk => chunk.test_type_mentions.includes('T20'))));
  assert.equal(new Set(expected.checklist.map(entry => entry.id)).size, 164);
  const keys = new Set(manifest.map(entry => entry.heading));
  assert.equal(keys.size, 164);
  for (const [part, min, max] of [[1, 0, 11], [2, 1, 42]]) {
    for (let i = min; i <= max; i++) {
      for (const prefix of ['', 'Expansion ']) {
        assert([...keys].some(key => key.startsWith(prefix + 'Part ' + part + ' Section ' + i + ' -')));
      }
    }
  }
  for (let i = 43; i <= 70; i++) {
    assert([...keys].some(key => key.startsWith(i + '. ')));
    assert([...keys].some(key => key.startsWith('Expansion Section ' + i + ' -')));
  }
  const required = ['references/OPERATING-RULES.md', 'references/REPORT-FORMAT.md', 'references/DESIGN-AND-PRODUCT.md',
    'references/EXECUTION-PROTOCOL.md', 'references/DOMAIN-ANNEXES.md', 'templates/checkpoint.json',
    'templates/records.md', 'tests/EVALUATIONS.md', 'docs/COMPATIBILITY.md'];
  for (const file of required) assert(fs.existsSync(file), file);
}

function validateSchemasAndFixtures() {
  const ajv = new Ajv2020({ allErrors: true, strict: true }), validators = {};
  for (const file of fs.readdirSync('schemas').filter(file => file.endsWith('.schema.json'))) {
    validators[file.replace('.schema.json', '')] = ajv.compile(json('schemas/' + file));
  }
  const cp = json('templates/checkpoint.json'), runtime = json('tests/checkpoint-fixture.json');
  assert.equal(cp.schema_version, 4);
  assert(!validators.checkpoint(cp));
  assert(validators.checkpoint(runtime));
  assert.equal(cp.mode, 'AUDIT_ONLY');
  assert.equal(cp.configuration.audit_scope,'PROJECT_ONLY');
  for (const key of ['include_infrastructure','formal_release_certification','suggest_features', 'competitor_research', 'production_write_tests']) assert.equal(cp.configuration[key], false);
  const fixture = json('tests/fixture.json'), c = fixture.counts;
  assert.equal(c.pass + c.fail + c.blocked + c.not_run, fixture.expected.required);
  assert.equal(fixture.expected.required + c.na, fixture.expected.total);
  assert.equal(c.pass + c.fail, fixture.expected.executed);
  assert.equal(new Set(fixture.findings.map(item => item.id)).size, fixture.findings.length);
  const records = json('tests/record-fixture.json');
  assert(validateLedger(records), 'invalid record fixture');
  assert.deepEqual(reconcile(records).errors, []);
  assert(!validators.finding({ ...records.findings[0], status: 'Done' }));
  assert(!validators.finding({ ...records.findings[0], status: 'Verified-Closed' }));
  assert(!validators['atomic-test']({ ...records.tests[0], evidence_ids: [] }));
  assert(!validators['atomic-test']({ ...records.tests[0], status: 'Blocked', reason: '' }));
  assert(!validators['atomic-test']({ ...records.tests[0], timestamp: 'not-a-timestamp' }));
  assert(!validators.checkpoint({ ...runtime, scope_fingerprint: 'not-hash' }));
  assert(!validators.checkpoint({...runtime,configuration:{...runtime.configuration,formal_release_certification:true}}));
  assert(!validators.checkpoint({...runtime,configuration:{...runtime.configuration,include_infrastructure:true}}));
  assert(!validators.checkpoint({ ...runtime, configuration: { ...cp.configuration, max_api_cost: 1 } }));
}

function slugs(file) {
  const used = new Map(), output = new Set();
  for (const line of read(file).split('\n')) {
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const base = match[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    output.add(n ? base + '-' + n : base);
  }
  return output;
}
function validateLinks(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Generated excerpts use original source-relative links; originals checked here.
      if (file !== path.normalize('references/domains')) validateLinks(file);
      continue;
    }
    if (!file.endsWith('.md')) continue;
    for (const match of read(file).matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = match[1];
      if (/^(https?:|mailto:)/.test(target)) continue;
      const [name, anchor] = target.split('#');
      const destination = name ? path.resolve(path.dirname(file), decodeURIComponent(name)) : file;
      assert(fs.existsSync(destination), 'broken link ' + file + ' -> ' + target);
      if (anchor && destination.endsWith('.md')) assert(slugs(destination).has(decodeURIComponent(anchor)), 'broken anchor ' + file + ' -> ' + target);
    }
  }
}
function validateContracts(version) {
  const rules = read('references/OPERATING-RULES.md');
  for (const text of ['production_write_tests | false', 'suggest_features | false', 'competitor_research | false', 'N/A (AUDIT_ONLY)', 'two consecutive full clean passes', 'audit_scope | PROJECT_ONLY', 'include_infrastructure | false', 'formal_release_certification | false', 'zero required Not Run, unchecked or Blocked tests', 'SUGGESTION-*', 'INSUFFICIENT EVIDENCE']) {
    assert(rules.includes(text), 'missing rule ' + text);
  }
  for (const file of ['EXAMPLE.md', 'docs/EXAMPLE-API.md']) validateExample(read(file), file, version);
  assert(read('README.md').includes('Release candidate ' + version));
  assert(read('SKILL.md').includes('Mandatory complete audit execution'));
  assert(read('SKILL.md').includes('Review every in-scope file individually'));
  assert(read('SKILL.md').includes('Proceed directly from one completed batch to the next'));
  assert(rules.includes('Continuous full-file audit'));
  const protocol = read('references/EXECUTION-PROTOCOL.md');
  const skill = read('SKILL.md');
  for (const phrase of ['Project selection, then automatic execution', 'Which project would you like to audit?', 'A bare skill link never counts as an explicit project selection', 'Automatically choose the clear highest-coverage verified route', 'only on request, OFF by default', 'Guided audit with live progress', 'Reply Continue to start Stage 2.', 'Reply Continue to resume this stage.', '# KEEP YOUR LAPTOP ON AND AWAKE.']) assert(skill.includes(phrase), 'missing startup requirement');
  for (const phrase of ['Question 1 — Mandatory project selection for a bare skill link', 'Question 2 — Conditional execution-method decision (automatic by default)', 'Optional cross-system recovery (default OFF)', 'Mandatory evidence-backed progress', 'Do not ask a portability question at startup', 'hashes alone are not authentication']) assert(protocol.includes(phrase), 'missing session protocol requirement');
  assert(!skill.includes('Start immediately when the user asks for an entire audit'));
  assert(rules.includes('Mandatory startup selection, optional portability and progress'));
  for (const phrase of ['Security boundary — fail closed before project access','not a security sandbox','current immutable commit','Before Question 1','Never disable host protections']) assert(skill.toLowerCase().includes(phrase.toLowerCase()), 'missing security boundary requirement');
  for (const phrase of ['Verified security preflight and scoped execution','Target isolation','Read-only access','Pre-ingestion boundary','scoped-evidence.mjs']) assert(protocol.includes(phrase), 'missing enforced preflight requirement');
  assert(rules.includes('Enforced security boundaries'));
  for(const phrase of ['Do not consult conversation history or memory','Search my previous conversations and memory','Access not yet verified','remain at Question 1']) assert(skill.includes(phrase), 'missing history opt-in rule');
  assert(protocol.includes('a bare link is not'));
  assert(protocol.includes('Executable local static preparation route'));
  assert(protocol.includes('Authoritative source-selection gate (mandatory before source setup or method selection)'));
  assert(protocol.includes('Project-associated remote environment and runtime recovery gate (remote only on explicit infrastructure opt-in)'));
  assert(skill.includes('remote-selection helpers apply only then'));
  assert(JSON.parse(read('runtime-files.json')).includes('scripts/remote-selection.mjs'));
  assert(JSON.parse(read('runtime-files.json')).includes('scripts/discover-remote.mjs'));
  assert(JSON.parse(read('runtime-files.json')).includes('scripts/inventory-reconcile.mjs'));
  assert(protocol.includes('reconcileAuthentication'));
  assert(protocol.includes('reconcileAuthentication'));
  assert(protocol.includes('within an excluded subtree, missing, or invalid type'));
  assert(skill.includes('scripts/source-selection.mjs'));
  assert(JSON.parse(read('runtime-files.json')).includes('scripts/source-selection.mjs'));
  assert(skill.includes('scripts/prepare-static.mjs') || skill.includes('executable static preparation helper'));
  assert(read('docs/STATIC-SETUP.md').includes('not an entire audit'));
  assert(JSON.parse(read('runtime-files.json')).includes('scripts/prepare-static.mjs'));
  for(const phrase of ['Recovery alternatives and completion gate (mandatory)','no feasible unoffered corrective plan','Repeating connectivity/status checks','continuing unaffected approved actions']) assert(protocol.includes(phrase),'missing recovery completion gate');
  for(const phrase of ['Optional access recovery inside Question 2','Approve this exact access setup plan','Continue with existing verified access','independently trusted source','No stale menu selection']) assert(protocol.includes(phrase),'missing access recovery approval rule');
  for(const phrase of ['Mandatory automatic capability-verification gate','Every component of a combined route must pass independently','nonselectable unavailable/blocked/unverified/approval-dependent paths','no verified route exists']) assert(protocol.includes(phrase),'missing automatic method verification gate');
  assert(rules.includes('Routine audit preparation — already authorized by project selection'));
  assert(rules.includes('A write-capable tool or globally unrestricted device is not by itself a blocker'));
  assert(protocol.includes('Ordinary source reads through native file readers'));
  assert(skill.includes('Do not require a separate sandbox, snapshot or global directory restriction'));
  assert(protocol.includes('Local test isolation | Verified sandbox/test tenant'));
  assert(rules.includes('Never use this rule to evade a host denial'));
  assert(skill.includes('without a second conversational approval'));
  assert(protocol.includes('Perform eligible routine source acquisition/setup'));
  assert(!read('docs/STATIC-SETUP.md').includes('The user must still select the verified execution method'));
  const design=read('references/DESIGN-AND-PRODUCT.md'),domain=read('references/sections-01-42.md');
  for(const phrase of ['every button, link, menu, input','required indicators','sensible defaults','unnecessary, duplicate, redundant, misplaced','actual stated purpose','Static review']) assert((design+'\n'+domain).toLowerCase().includes(phrase.toLowerCase()),'missing project check '+phrase);
  for(const phrase of ['TODO/FIXME/HACK/XXX','license compatibility','migration reversibility','locale/language switcher','developer setup reproducibility','strategic purpose alignment']) assert(domain.toLowerCase().includes(phrase.toLowerCase()),'missing engineering check '+phrase);
  assert(read('docs/PRIVACY.md').includes('Conversation history and memory are excluded by default.'));
  assert(read('README.md').includes('Security status: release candidate, not independently certified.'));
  for (const file of ['assets/startup-flow.svg','assets/progress-dashboard.svg']) {
    assert(read(file).includes('<svg'), 'missing visual');
    assert(read(file).includes('Illustrative'), 'missing illustration disclosure');
  }

}

const version = validateMetadata();
validateReferences();
checkPreservation();
validateSchemasAndFixtures();
validateLinks('.');
validateContracts(version);
console.log('Static validation passed: 164 exact reference ranges and hashes, native metadata/Muse alias, local links/anchors, six schemas, record fixtures, arithmetic, report structure and safety defaults. No native agent execution claimed.');
