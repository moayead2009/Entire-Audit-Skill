// Validate complete runtime rows without exposing the raw schema error values.
import fs from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';

const ajv = new Ajv2020({ strict: true, allErrors: true });
const kinds = {
  inventory: 'inventory', tests: 'atomic-test', historical_tests: 'atomic-test',
  evidence: 'evidence', findings: 'finding', suggestions: 'suggestion',
};
const validators = Object.fromEntries([...new Set(Object.values(kinds))].map(kind => [
  kind, ajv.compile(JSON.parse(fs.readFileSync(new URL('../schemas/' + kind + '.schema.json', import.meta.url), 'utf8'))),
]));
export function validateLedger(ledger) {
  if (!ledger || typeof ledger !== 'object' || Array.isArray(ledger)) return false;
  for (const [key, kind] of Object.entries(kinds)) {
    if (['historical_tests', 'suggestions'].includes(key) && ledger[key] === undefined) continue;
    if (!Array.isArray(ledger[key]) || !ledger[key].every(row => validators[kind](row))) return false;
  }
  return true;
}
