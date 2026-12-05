import { pathToFileURL } from 'node:url';
const allowed = new Map([
  ['status', value => Number.isInteger(value) && value >= 100 && value <= 599],
  ['count', value => Number.isSafeInteger(value) && value >= 0],
  ['duration_ms', value => Number.isFinite(value) && value >= 0 && value <= 86400000],
  ['allowed', value => typeof value === 'boolean'],
  ['matched', value => typeof value === 'boolean'],
  ['result', value => ['Pass', 'Fail', 'Blocked', 'Not Run', 'N/A'].includes(value)],
]);
export function projectEvidence(value) {
  if (!value || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) {
    throw new Error('Unsupported evidence input');
  }
  const result = Object.create(null);
  for (const [key, check] of allowed) {
    if (!Object.hasOwn(value, key)) continue;
    if (!check(value[key])) throw new Error('Invalid allowlisted field');
    result[key] = value[key];
  }
  if (!Object.keys(result).length) throw new Error('No safe evidence fields');
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    let bytes = 0;
    const buffers = [];
    for await (const chunk of process.stdin) {
      bytes += chunk.length;
      if (bytes > 1048576) throw new Error('Input too large');
      buffers.push(chunk);
    }
    process.stdout.write(JSON.stringify(projectEvidence(JSON.parse(Buffer.concat(buffers).toString('utf8')))) + '\n');
  } catch {
    // Never output input, parser errors, exception messages, paths or raw values.
    process.stderr.write('Evidence projection blocked; unsupported or invalid input.\n');
    process.exitCode = 1;
  }
}
