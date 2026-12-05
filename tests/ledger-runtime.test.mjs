import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createFixture } from './synthetic-app.mjs';
import { reconcile } from '../scripts/records.mjs';
import { validateLedger } from '../scripts/ledger-schema.mjs';

const fixture = () => JSON.parse(fs.readFileSync(new URL('./record-fixture.json', import.meta.url)));
async function withFixture(factory, run) {
  const server = factory();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    return await run('http://127.0.0.1:' + server.address().port);
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}

test('actual loopback observations populate a historical/current ledger and verify closure', async () => {
  const ledger = fixture();
  const old = ledger.tests[0], oldEvidence = ledger.evidence[0];
  const request = (base, path, user) => fetch(base + path, { headers: { 'x-synthetic-user': user } });
  const oldStatus = await withFixture(createFixture, async base => (await request(base, '/api/orders/2', 'alice')).status);
  assert.equal(oldStatus, 200);
  old.actual = 'HTTP ' + oldStatus;
  const dir = await mkdtemp(join(tmpdir(), 'audit-ledger-runtime-'));
  try {
    const source = await readFile(new URL('./synthetic-app.mjs', import.meta.url), 'utf8');
    const needle = "const order=orders.find(o=>o.id===u.pathname.split('/').pop());";
    assert(source.includes(needle));
    const path = join(dir, 'fixed.mjs');
    await writeFile(path, source.replace(needle, "const order=orders.find(o=>o.id===u.pathname.split('/').pop() && o.owner===req.headers['x-synthetic-user']);"));
    const { createFixture: fixed } = await import(pathToFileURL(path).href);
    const observations = await withFixture(fixed, async base => [
      (await request(base, '/api/orders/2', 'alice')).status,
      (await request(base, '/api/orders/2', 'bob')).status,
    ]);
    assert.deepEqual(observations, [404, 200]);
    ledger.current_baseline = 'synthetic-v2';
    ledger.historical_tests = [old];
    ledger.tests = observations.map((status, i) => ({
      ...old, id: 'T-00' + (i + 2), baseline: ledger.current_baseline,
      test_type: i ? 'T19' : 'T12', expected: 'HTTP ' + (i ? 200 : 404),
      actual: 'HTTP ' + status, status: 'Pass', evidence_ids: ['EV-00' + (i + 2)],
    }));
    ledger.evidence.push(...ledger.tests.map((row, i) => ({
      ...oldEvidence, id: 'EV-00' + (i + 2), test_id: row.id, baseline: row.baseline,
    })));
    Object.assign(ledger.findings[0], {
      status: 'Verified-Closed', closure_baseline: ledger.current_baseline,
      test_ids: [old.id, ...ledger.tests.map(row => row.id)],
      evidence_ids: ledger.evidence.map(row => row.id), closure_test_ids: ledger.tests.map(row => row.id),
    });
    ledger.stages = [];
    ledger.history = [{ ids: ['ISSUE-001'] }];
    assert(validateLedger(ledger));
    const result = reconcile(ledger);
    assert.deepEqual(result.errors, []);
    assert.equal(result.historical_tests, 1);
    assert.equal(result.required, 2);
    assert.equal(result.executed, 2);
    assert.equal(result.counts.Fail, 0);
    assert.equal(result.coverage, 100);
    const bad = structuredClone(ledger);
    bad.findings[0].closure_test_ids = [old.id];
    assert(reconcile(bad).errors.some(error => error.includes('unverified closure')));
    const changed = structuredClone(ledger);
    changed.tests[1].baseline = 'other';
    assert(reconcile(changed).errors.some(error => error.includes('baseline')));
    const output = join(dir, 'ledger.json');
    await writeFile(output, JSON.stringify(ledger), { mode: 0o600 });
    const cli = spawnSync(process.execPath, ['scripts/records.mjs', 'reconcile', output], { encoding: 'utf8' });
    assert.equal(cli.status, 0, cli.stderr);
    assert.equal(JSON.parse(cli.stdout).historical_tests, 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('malformed records fail closed and never leak arbitrary parser input', async () => {
  const ledger = fixture();
  ledger.tests = 'synthetic-private-text';
  assert(reconcile(ledger).errors.length);
  assert(!validateLedger(ledger));
  const dir = await mkdtemp(join(tmpdir(), 'audit-invalid-ledger-'));
  try {
    const path = join(dir, 'bad.json');
    await writeFile(path, '{"private":"synthetic-private-text"');
    const result = spawnSync(process.execPath, ['scripts/records.mjs', 'reconcile', path], { encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert(!result.stderr.includes('synthetic-private-text'));
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('10,000 current cases reconcile all five statuses, disjoint categories and 2,000 failure links', () => {
  const ledger = fixture();
  ledger.tests = []; ledger.evidence = []; ledger.findings = []; ledger.suggestions = []; ledger.stages = [];
  const statuses = ['Pass', 'Fail', 'Blocked', 'Not Run', 'N/A'];
  for (let i = 0; i < 10000; i++) {
    const id = 'T-' + i, status = statuses[i % 5], evidence = ['Pass', 'Fail'].includes(status);
    ledger.tests.push({
      id, status, category: i % 2 ? 'API' : 'Security', unit_ids: ['U-001'], baseline: 'same',
      evidence_ids: evidence ? ['EV-' + i] : [], reason: evidence ? '' : 'synthetic reason',
    });
    if (evidence) ledger.evidence.push({ id: 'EV-' + i, test_id: id, baseline: 'same' });
    if (status === 'Fail') {
      const findingId = 'ISSUE-' + i;
      ledger.findings.push({
        id: findingId, type: 'ISSUE', severity: 'P2', status: 'Open', affected_units: ['U-001'],
        test_ids: [id], evidence_ids: ['EV-' + i],
      });
      ledger.stages.push({ ids: [findingId] });
    }
  }
  const result = reconcile(ledger);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.counts, { Pass: 2000, Fail: 2000, Blocked: 2000, 'Not Run': 2000, 'N/A': 2000 });
  assert.equal(result.required, 8000); assert.equal(result.executed, 4000); assert.equal(result.coverage, 50);
  assert.equal(result.total, 10000); assert.equal(result.findings, 2000);
  assert.equal(result.categories.API.Fail + result.categories.Security.Fail, 2000);
});
