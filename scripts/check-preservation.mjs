import fs from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const hash = text => createHash('sha256').update(text).digest('hex');
export function checkPreservation() {
  const report = JSON.parse(fs.readFileSync('docs/requirement-preservation.json', 'utf8'));
  assert.equal(report.original_commit, "12e08ed78935b670bdb4f38c94ed1d1d15331026");
  assert.equal(report.files.length, 2);
  assert.equal(new Set(report.files.map(file => file.file)).size, 2);
  let sections = 0, hunks = 0;
  for (const file of report.files) {
    assert(['references/sections-01-42.md', 'references/sections-43-70.md'].includes(file.file));
    assert.equal(hash(fs.readFileSync(file.file)), file.current_sha256, 'Source changed: update preservation review ' + file.file);
    assert.equal(file.original_sections, file.current_sections);
    sections += file.current_sections;
    hunks += file.hunks.length;
    assert(file.hunks.every(item => item.disposition && item.disposition !== "UNREVIEWED" && /^[a-f0-9]{64}$/.test(item.diff_sha256)));
  }
  assert.equal(sections, 164);
  return { sections, hunks };
}
