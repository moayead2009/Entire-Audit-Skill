# Requirement-preservation review

Baseline: original commit 12e08ed78935b670bdb4f38c94ed1d1d15331026. Compared the two original detailed reference files with the current candidate. The machine-readable record in [requirement-preservation.json](requirement-preservation.json) lists each changed hunk, original/current line ranges and digests. The current release notes identify the immutable candidate. This is a maintainer-side/same-agent review, not independent semantic proof.

## Results

| Source | Original headings | Current headings | Changed hunks |
|---|---:|---:|---:|
| references/sections-01-42.md | 108 | 108 | 41 |
| references/sections-43-70.md | 56 | 56 | 14 |

All 164 headings remain in their original order. Unchanged text remains byte-for-byte identical in the Git diff. Reviewed 55 changed hunks; none was an unreviewed whole-section deletion.

| Change group | Disposition |
|---|---|
| Contract precedence and report layout | The former five-line output is intentionally replaced by the approved 18-section Markdown contract. All five original information groups, exact gate enums, stable IDs, P4 backlog, scoped allowance, and next-task behavior remain. |
| Gate consolidation | Repeated equations and gate verdict rules now point to OPERATING-RULES.md. Threat/traceability/combination/code/parity evidence, critical-gap rules, independent verification, and two-pass requirements remain explicit. |
| Authorization | The original absolute audit-only write restriction was deliberately refined in earlier approved revisions: private records and isolated synthetic tests are allowed; production synthetic writes require separate exact approval and safeguards. This is a policy change, not a claim of literal equivalence. |
| Finding lifecycle and roadmap | Multiple distinct defects may link to one failed case; all launch findings occur exactly once in active stages or held/closed history. No closed item becomes the next task; blocked items are visible and not treated as done. |
| Benchmarking | Elective competitor comparisons are optional. Existing promised and mandatory requirements remain in scope. A competitor gap is not a defect by itself; independently justified requirements retain FEATURE/IMP classification. |
| Added route preview requirements | Preserve all new paste-link metadata checks; protected or token URLs must not be transferred to external preview services. |
| Domain evidence and anti-shortcuts | Original domain-specific negative/boundary cases and evidence instructions retained; remove duplicated governance prose only. The generated paired modules remain an alternative reading representation, not extra obligations. |

## Limitation

The comparison can verify retained text, exact headings and the reviewed changes, but not guarantee that an independent agent interprets every paraphrase identically. This record satisfies the local source-preservation review; independent native behavior remains a separate release requirement. A future source edit requires reviewing affected hunks against the original requirements.

Maintainer workflow after an intentional reference change: run python3 scripts/review-preservation.py, compare each new UNREVIEWED hunk against the original source, record its actual disposition in docs/requirement-preservation.json, update this summary if necessary, regenerate both reference indexes, then run validation and tests. The script does not approve new or altered hunks automatically. A complete Git history is required to refresh this record, but ordinary static validation can check the committed record in an exported ZIP.
