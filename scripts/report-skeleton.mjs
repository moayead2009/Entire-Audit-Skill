// Intentionally emits only IDs and counts. No arbitrary evidence text crosses into model context.
import { reportTitles } from './report-contract.mjs';

const safeId = id => typeof id === 'string' && /^(ISSUE|FEATURE|IMP|CLEANUP|SUGGESTION)-[0-9]+$/.test(id)
  ? id : '[invalid ID]';
const placeholder = 'Populate from authorized sanitized records; do not invent evidence or verdicts.';
function statistics(result) {
  const { counts } = result;
  const coverage = result.coverage === null ? 'N/A' : result.coverage.toFixed(1) + '%';
  const cells = [result.total, result.required, counts.Pass, counts.Fail, counts.Blocked, counts['Not Run'], counts['N/A'], coverage];
  return [
    '| Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage |',
    '|---|---|---|---|---|---|---|---|',
    '| ' + cells.join(' | ') + ' |', '',
    'Unique findings: ' + result.findings + '; suggestions: ' + result.suggestions + '; unchecked: ' + result.unchecked,
  ].join('\n');
}
function idsForSeverity(records, severity) {
  return records.findings.filter(item => item.severity === severity).map(item => safeId(item.id)).join(', ') || 'None.';
}
export function reportSkeleton(records, result) {
  if (result.errors.length) throw Error('Invalid ledger');
  const sections = reportTitles.map((title, i) => {
    let body = placeholder;
    if (i === 1) body = statistics(result);
    if (i >= 4 && i <= 7 || i === 14) body = idsForSeverity(records, 'P' + (i === 14 ? 4 : i - 4));
    if (i === 15) {
      const active = (records.stages ?? []).flatMap(stage => stage.ids).map(safeId);
      const history = (records.history ?? []).flatMap(stage => stage.ids).map(safeId);
      body = 'Active: ' + active.join(', ') + '; history: ' + history.join(', ');
    }
    return '## ' + (i + 1) + '. ' + title + '\n\n' + body;
  });
  return '# Reconciled report skeleton — NOT a completed audit\n\n' + sections.join('\n\n') + '\n';
}
