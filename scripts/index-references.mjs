import fs from 'node:fs';
import { createHash } from 'node:crypto';

const files = ['references/sections-01-42.md', 'references/sections-43-70.md'];
const heading = /^#{2,3} (?:Part [12] Section \d+|Expansion Part [12] Section \d+|\d+\. |Expansion Section \d+ )/;
const hash = text => createHash('sha256').update(text).digest('hex');

function sectionId(title) {
  const part = title.match(/^(Expansion )?Part ([12]) Section (\d+)/);
  if (part) return 'P' + part[2] + '-' + part[3] + (part[1] ? '-X' : '-B');
  const other = title.match(/^(Expansion Section )?(\d+)/);
  if (!other) throw Error('Unrecognized reference heading');
  return 'S' + other[2] + (other[1] ? '-X' : '-B');
}

function sourceChunks(lines, start, end, id) {
  const chunks = [];
  let first = null;
  const flush = last => {
    if (first === null) return;
    const text = lines.slice(first, last + 1).join('\n');
    chunks.push({
      id: id + '-C' + String(chunks.length + 1).padStart(3, '0'),
      start: first + 1, end: last + 1, sha256: hash(text),
      test_type_mentions: [...new Set(text.match(/\bT(?:0[1-9]|1[0-9]|20)\b/g) ?? [])].sort(),
    });
    first = null;
  };
  for (let n = start + 1; n < end; n++) {
    if (!lines[n].trim()) { flush(n - 1); continue; }
    if (/^[-*] |^\d+\. /.test(lines[n])) flush(n - 1);
    if (first === null) first = n;
  }
  flush(end - 1);
  return chunks;
}

export function buildIndex() {
  const manifest = [], checklist = [];
  const index = [
    '# Reference index', '',
    'Read the governing contracts and both preambles first. Follow the batch protocol in EXECUTION-PROTOCOL.md. All applicable base and expansion sections remain mandatory. Ranges are 1-based inclusive.', '',
  ];
  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    const heads = lines.flatMap((line, i) => heading.test(line) ? [[i, line.replace(/^#+ /, '')]] : []);
    if (!heads.length) throw Error('No indexed headings in ' + file);
    index.push('## ' + file.split('/').pop(), '', 'Preamble: lines 1–' + heads[0][0], '', '| Section | Lines |', '|---|---|');
    for (let j = 0; j < heads.length; j++) {
      const [start, title] = heads[j];
      const end = heads[j + 1]?.[0] ?? lines.length;
      const id = sectionId(title);
      const record = { file, heading: title, start: start + 1, end };
      manifest.push(record);
      index.push('| ' + title + ' | ' + (start + 1) + '–' + end + ' |');
      checklist.push({
        ...record, id, sha256: hash(lines.slice(start, end).join('\n')),
        mandatory_if_applicable: true, source_required: true,
        source_chunks: sourceChunks(lines, start, end, id),
      });
    }
    index.push('');
  }
  return { manifest, checklist, index: index.join('\n') + '\n' };
}

if (process.argv.includes('--write')) {
  const result = buildIndex();
  for (const key of ['manifest', 'checklist']) {
    fs.writeFileSync('references/' + key + '.json', JSON.stringify(result[key], null, 2) + '\n');
  }
  fs.writeFileSync('references/INDEX.md', result.index);
}
