// Optional restricted interface. The trusted runner (not the agent) constructs
// the binding, resource allowlist and locally derived metric records.
// This module deliberately has no filesystem, network, process or write API.
// It is not a host sandbox or a general-purpose secret detector.
import { projectEvidence } from './redact.mjs';

const opaqueId = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(value);
const fullRevision = value => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value);
const dataObject = value => {
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return false;
  return Reflect.ownKeys(value).every(key => typeof key === 'string' &&
    Object.hasOwn(Object.getOwnPropertyDescriptor(value,key),'value'));
};
const exact = (value,keys) => dataObject(value) && Object.keys(value).length === keys.length &&
  Reflect.ownKeys(value).length === keys.length && keys.every(key=>Object.hasOwn(value,key));
const bindingKeys=['project','method','skill_revision','baseline'];
const validBinding = value => exact(value,bindingKeys) &&
  opaqueId(value.project) && opaqueId(value.method) &&
  fullRevision(value.skill_revision) && opaqueId(value.baseline);
const sameBinding = (a,b) => bindingKeys.every(key=>a[key]===b[key]);
const invalid = () => { throw Error('Scoped evidence configuration rejected'); };
const blocked = () => Object.freeze({status:403,result:'Blocked'});

// Names are untrusted display data, never instructions. Only a trusted local
// registry projection should supply these rows. Reject names that cannot be
// displayed as minimal plain text; no descriptions, paths or rich metadata.
export function projectDiscoveryMetadata(rows) {
  if (!Array.isArray(rows) || rows.length > 10000) invalid();
  const seen = new Set();
  return Object.freeze(rows.map(row=>{
    if (!dataObject(row) || !Object.hasOwn(row,'id') || !Object.hasOwn(row,'name') ||
        !Object.hasOwn(row,'type') || !opaqueId(row.id) || seen.has(row.id) ||
        typeof row.name !== 'string' || row.name.length > 100 ||
        !/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ._()\-]{0,99}$/u.test(row.name) ||
        !['repository','workspace','project'].includes(row.type)) invalid();
    seen.add(row.id);
    return Object.freeze({id:row.id,name:row.name,type:row.type});
  }));
}

// Records are materialized by a trusted runner only after scope and
// pre-ingestion controls are established. Reject wrong-scope and duplicate
// resources on setup. Never resolve request-supplied paths, URLs or commands.
export function createScopedEvidenceReader(binding,resourceIds,records) {
  if (!validBinding(binding) || !Array.isArray(resourceIds) || !Array.isArray(records) ||
      resourceIds.length > 100000 || records.length !== resourceIds.length ||
      resourceIds.some(id=>!opaqueId(id)) || new Set(resourceIds).size!==resourceIds.length) invalid();
  const fixed=Object.freeze({...binding});
  const allowed=new Set(resourceIds);
  const metrics=new Map();
  for (const record of records) {
    if (!exact(record,['binding','resource','metrics']) || !validBinding(record.binding) ||
        !sameBinding(record.binding,fixed) || !allowed.has(record.resource) ||
        metrics.has(record.resource) || !dataObject(record.metrics)) invalid();
    try {
      metrics.set(record.resource,Object.freeze({...projectEvidence(record.metrics)}));
    } catch { invalid(); }
  }
  if (metrics.size!==allowed.size) invalid();
  return Object.freeze({
    read(request) {
      if (!exact(request,[...bindingKeys,'operation','resource']) ||
          request.operation!=='read-metrics' || !sameBinding(request,fixed) ||
          !opaqueId(request.resource) || !metrics.has(request.resource)) return blocked();
      // Expose only immutable, allowlisted typed metrics. No raw payloads.
      return metrics.get(request.resource);
    }
  });
}
