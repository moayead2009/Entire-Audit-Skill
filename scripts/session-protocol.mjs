import { createHash } from 'node:crypto';
import { reconcile } from './records.mjs';
import { validateLedger } from './ledger-schema.mjs';

// Only sanitized, explicitly supplied private record bytes. No filesystem or
// network operations; the caller is responsible for approval and encryption.
export const requiredPortableRecords = Object.freeze([
  'checkpoint.json','ledger.json','file-ledger.json','inventory.json',
  'evidence-index.json','finding-registry.json','session.json',
  'dependency-map.json','requirement-map.json','risk-register.json','authorizations.json'
]);
const safeGeneration = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const safeEvidence = /^evidence\/[A-Za-z0-9][A-Za-z0-9_-]{0,99}\.(?:json|txt|md|png|jpg|pdf)$/;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function buildPortableManifest(generation, records) {
  if (typeof generation !== 'string' || !safeGeneration.test(generation) || !(records instanceof Map))
    throw Error('Invalid portable generation or records');
  for (const required of requiredPortableRecords)
    if (!records.has(required)) throw Error('Missing required portable record');
  const files = [];
  for (const [name, bytes] of records) {
    if (typeof name !== 'string' || (!requiredPortableRecords.includes(name) && !safeEvidence.test(name)) ||
        !Buffer.isBuffer(bytes) || !bytes.length) throw Error('Invalid portable record');
    files.push({name, bytes:bytes.length, sha256:digest(bytes)});
  }
  files.sort((a,b)=>a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  return {format_version:1,generation,files};
}

// An independently trusted manifest digest or authenticated storage is still
// required. A matching manifest does NOT validate record semantics or authority.
export function verifyPortableManifest(manifest, records) {
  try {
    if (!manifest || Object.keys(manifest).sort().join(',') !== 'files,format_version,generation' ||
        manifest.format_version !== 1 || !Array.isArray(manifest.files)) return false;
    const expected = buildPortableManifest(manifest.generation, records);
    if (manifest.files.length !== expected.files.length) return false;
    return manifest.files.every((row,index)=>{
      const want=expected.files[index];
      return row && Object.keys(row).sort().join(',') === 'bytes,name,sha256' &&
        row.name===want.name && row.bytes===want.bytes && row.sha256===want.sha256;
    });
  } catch { return false; }
}

// Counts are for the current pass only. Inventory completeness is a separately
// established fact, not inferred from presence of a ledger or a nonzero count.
export function auditProgress(ledger, inventoryReconciled=false) {
  if (!validateLedger(ledger)) throw Error('Invalid ledger schema');
  const result=reconcile(ledger);
  if (result.errors.length) throw Error('Unreconciled ledger');
  return {
    counts:result.counts, observed_required:result.required,
    required:inventoryReconciled===true?result.required:null,
    executed:result.executed, outstanding:result.counts.Blocked+result.counts['Not Run'],
    coverage:inventoryReconciled===true?result.coverage:null,
    unchecked:result.unchecked, findings:result.findings,
    inventory_reconciled:inventoryReconciled===true
  };
}

export {freezePlan,continuationDecision,runAudit} from './audit-runner.mjs';
