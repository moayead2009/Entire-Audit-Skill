import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { reportSkeleton } from './report-skeleton.mjs';

const plain = value => value !== null && typeof value === 'object' &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
export function canonical(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (plain(value)) return '{' + Object.keys(value).sort().map(key =>
    JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  throw Error('Unsupported canonical JSON value');
}
export const fingerprint = value => createHash('sha256').update(canonical(value), 'utf8').digest('hex');
const setFields = { scope: ['targets', 'environments'], permissions: ['resources', 'operations', 'allowance_ids'], configuration: [] };
export function normalizeForFingerprint(kind, value) {
  if (!Object.hasOwn(setFields, kind) || !plain(value)) throw Error('Invalid fingerprint kind or record');
  const copy = { ...value };
  for (const field of setFields[kind]) {
    if (!Object.hasOwn(copy, field)) continue;
    if (!Array.isArray(copy[field])) throw Error('Expected set array');
    copy[field] = [...new Map(copy[field].map(item => [canonical(item), item]))]
      .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, item]) => item);
  }
  return copy;
}
export const recordFingerprint = (kind, value) => fingerprint(normalizeForFingerprint(kind, value));
export function findingKey({ kind, unitIds, requirementIds, rootCauseCode }) {
  const normalize = values => [...new Set(values.map(v => String(v).normalize('NFC').trim()))].sort();
  return fingerprint({ kind, unitIds: normalize(unitIds), requirementIds: normalize(requirementIds), rootCauseCode: String(rootCauseCode).normalize('NFC').trim() });
}

const statuses = ['Pass', 'Fail', 'Blocked', 'Not Run', 'N/A'];
const held = new Set(['Verified-Closed', 'Deferred', 'Accepted Risk', 'Owner Decision', 'Blocked']);
const lifecycle = new Set([...held, 'Open', 'Fixing', 'Fixed-Unverified']);
const idPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const validId = value => typeof value === 'string' && idPattern.test(value);
const asId = value => validId(value) ? value : '[invalid-id]';
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const emptyCounts = () => Object.fromEntries(statuses.map(status => [status, 0]));

// Current tests determine coverage. Historical tests exist solely for traceability.
// Error strings contain only fixed descriptions and validated record IDs, never raw content.
export function reconcile(input) {
  const errors = [];
  const issue = (message, id) => errors.push(message + (id === undefined ? '' : ' ' + asId(id)));
  const source = plain(input) ? input : {};
  if (!plain(input)) issue('ledger must be an object');
  const rows = (key, optional = false) => {
    const value = source[key];
    if (value === undefined && optional) return [];
    if (!Array.isArray(value)) { issue('invalid array: ' + key); return []; }
    return value.filter(row => {
      if (!plain(row)) { issue('invalid row: ' + key); return false; }
      return true;
    });
  };
  const inventory = rows('inventory'), tests = rows('tests'), previous = rows('historical_tests', true);
  const evidence = rows('evidence'), findings = rows('findings'), suggestions = rows('suggestions', true);
  const stages = rows('stages', true), history = rows('history', true);
  const ids = (row, key, required = false) => {
    if (row[key] === undefined && !required) return [];
    if (!Array.isArray(row[key]) || row[key].some(id => !validId(id)) ||
        new Set(row[key]).size !== row[key].length || (required && !row[key].length)) {
      issue('invalid ID list: ' + key, row.id);
      return [];
    }
    return row[key];
  };
  const index = (label, list) => {
    const map = new Map();
    for (const row of list) {
      if (!validId(row.id) || map.has(row.id)) issue(label + ' duplicate/missing ID:', row.id);
      else map.set(row.id, row);
    }
    return map;
  };
  const u = index('inventory', inventory);
  const t = index('test', [...tests, ...previous]);
  const e = index('evidence', evidence);
  const f = index('finding', findings);
  const s = index('suggestion', suggestions);
  const counts = emptyCounts(), categories = Object.create(null), covered = new Set();
  const failureLinks = new Set();
  const currentRows = new Set(tests);
  const currentBaselines = new Set(tests.map(row => row.baseline));
  if (currentBaselines.size > 1 || [...currentBaselines].some(b => !nonempty(b))) issue('mixed or missing current baseline');
  if (source.current_baseline !== undefined &&
      (!nonempty(source.current_baseline) || [...currentBaselines].some(b => b !== source.current_baseline))) {
    issue('current baseline mismatch');
  }
  if (previous.length && !nonempty(source.current_baseline)) issue('history requires explicit current baseline');
  const bound = (ev, row) => ev && row && ev.baseline === row.baseline &&
    (ev.test_id === row.id || (Array.isArray(ev.shared_test_ids) && ev.shared_test_ids.includes(row.id)));

  for (const row of findings) {
    if (!lifecycle.has(row.status)) issue('invalid finding status', row.id);
    if (!/^P[0-4]$/.test(row.severity ?? '')) issue('invalid finding severity', row.id);
    if (row.severity === 'P4' && row.launch_blocker !== 'No') issue('post-launch item cannot block launch', row.id);
    if (!['ISSUE', 'FEATURE', 'IMP', 'CLEANUP'].includes(row.type) ||
        typeof row.id !== 'string' || !row.id.startsWith(row.type + '-')) issue('invalid finding type/ID', row.id);
    if (s.has(row.id)) issue('suggestion collision', row.id);
    const units = ids(row, 'affected_units', true), relatedIds = ids(row, 'test_ids', true);
    const related = relatedIds.map(id => t.get(id));
    for (const id of units) if (!u.has(id)) issue('unknown finding unit', id);
    if (related.some(test => !test)) issue('unknown finding test', row.id);
    for (const test of related) {
      if (!test) continue;
      if (!Array.isArray(test.unit_ids) || !test.unit_ids.some(id => units.includes(id))) issue('finding/test unit mismatch', row.id);
      if (test.status === 'Fail') failureLinks.add(test.id);
    }
    for (const id of ids(row, 'evidence_ids', true)) {
      if (!related.some(test => bound(e.get(id), test))) issue('invalid finding evidence binding', id);
    }
    if (row.status === 'Verified-Closed') {
      const closure = ids(row, 'closure_test_ids', true).map(id => t.get(id));
      if (!nonempty(row.closure_baseline) || !closure.length ||
          closure.some(test => !test || !currentRows.has(test) || !relatedIds.includes(test.id) || test.status !== 'Pass' ||
            test.baseline !== row.closure_baseline ||
            !Array.isArray(test.evidence_ids) || !test.evidence_ids.some(id => bound(e.get(id), test))) ||
          (source.current_baseline && row.closure_baseline !== source.current_baseline)) {
        issue('unverified closure', row.id);
      }
      if (related.some(test => test?.status === 'Fail' && test.baseline === row.closure_baseline)) issue('closure contradicted by failing test', row.id);
    }
  }
  for (const row of [...tests, ...previous]) {
    const current = currentRows.has(row);
    if (!statuses.includes(row.status)) { issue('invalid test status', row.id); continue; }
    if (!nonempty(row.baseline)) issue('missing test baseline', row.id);
    if (!nonempty(row.category)) issue('missing category', row.id);
    if (current) {
      counts[row.status]++;
      if (nonempty(row.category)) (categories[row.category] ??= emptyCounts())[row.status]++;
    }
    for (const id of ids(row, 'unit_ids', true)) {
      if (!u.has(id)) issue('unknown unit', id);
      else if (current) covered.add(id);
    }
    const references = ids(row, 'evidence_ids');
    if (['Pass', 'Fail'].includes(row.status) && !references.length) issue('missing execution evidence', row.id);
    if (['Blocked', 'Not Run', 'N/A'].includes(row.status) && !nonempty(row.reason)) issue('missing reason', row.id);
    for (const id of references) if (!bound(e.get(id), row)) issue('invalid evidence binding', id);
    if (row.status === 'Fail' && !failureLinks.has(row.id)) issue('Fail must map to at least one finding', row.id);
  }
  for (const id of u.keys()) if (!covered.has(id)) issue('unmapped inventory unit', id);
  for (const row of evidence) {
    for (const id of [row.test_id, ...ids(row, 'shared_test_ids')]) {
      if (!bound(row, t.get(id))) issue('orphan or stale shared evidence', row.id);
    }
  }
  for (const row of suggestions) {
    for (const id of ids(row, 'evidence_ids')) if (!e.has(id)) issue('unknown suggestion evidence', id);
  }
  const roadmap = stages.flatMap(row => ids(row, 'ids'));
  const archive = history.flatMap(row => ids(row, 'ids'));
  const launch = findings.filter(row => row.severity !== 'P4').map(row => row.id);
  const all = new Set([...roadmap, ...archive]);
  if (all.size !== roadmap.length + archive.length || all.size !== launch.length || launch.some(id => !all.has(id))) issue('roadmap mismatch');
  if (roadmap.some(id => held.has(f.get(id)?.status)) || archive.some(id => !held.has(f.get(id)?.status))) issue('active/history status mismatch');
  const unchecked = source.unchecked ?? [];
  if (!Array.isArray(unchecked) || unchecked.some(id => !validId(id)) || new Set(unchecked).size !== unchecked.length) issue('invalid or duplicate unchecked obligation');
  const required = counts.Pass + counts.Fail + counts.Blocked + counts['Not Run'];
  const executed = counts.Pass + counts.Fail;
  return {
    errors, counts, categories, required, total: required + counts['N/A'], executed,
    coverage: required ? Number((100 * executed / required).toFixed(1)) : null,
    unchecked: Array.isArray(unchecked) ? unchecked.length : 0,
    findings: f.size, suggestions: s.size,
    historical_tests: previous.length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [mode] = process.argv.slice(2);
    const modes = ['fingerprint', 'scope-fingerprint', 'permissions-fingerprint', 'configuration-fingerprint', 'reconcile', 'report'];
    if (process.argv.length!==3 || !modes.includes(mode)) throw Error('Invalid command');
    // Trusted local caller supplies sanitized JSON through stdin. No path is accepted.
    let bytes=0; const chunks=[];
    for await(const chunk of process.stdin){
      bytes+=chunk.length;
      if(bytes>64*1024*1024)throw Error('Input limit');
      chunks.push(chunk);
    }
    const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (mode === 'reconcile' || mode === 'report') {
      const { validateLedger } = await import('./ledger-schema.mjs');
      if (!validateLedger(input)) throw Error('Invalid ledger schema');
    }
    const result = mode === 'fingerprint' ? fingerprint(input) :
      mode.endsWith('-fingerprint') ? recordFingerprint(mode.replace('-fingerprint', ''), input) : reconcile(input);
    // CLI output intentionally omits arbitrary category labels and record content.
    if (mode === 'report' && !result.errors.length) console.log(reportSkeleton(input, result));
    else if (typeof result === 'string') console.log(JSON.stringify(result));
    else {
      const { categories, ...safe } = result;
      console.log(JSON.stringify(safe, null, 2));
    }
    if (result.errors?.length) process.exitCode = 1;
  } catch {
    console.error('Records operation failed: invalid input or command.');
    process.exitCode = 1;
  }
}
