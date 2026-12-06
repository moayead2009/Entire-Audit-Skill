# Verification record

## RC.4 candidate
Local source review completed: [requirement preservation](REQUIREMENT-PRESERVATION.md), 164 headings and 55 changed hunks. The exact verified commit, CI, test inventory, installation, scans and demo evidence are in [RC.4 release notes](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.4). Native AI verification and external Snyk reassessment remain outstanding.

## RC.3 candidate
The exact verified candidate SHA, final Actions run, install check, test inventory and scan results are recorded in [RC.3 release notes](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.3). This avoids the self-referential commit-hash problem. The earlier main failure after adding paste-link preview checks was resolved at [69a55d7](https://github.com/moayead2009/Entire-Audit-Skill/commit/69a55d725b537979443c3b0d271a522212a6d9f8), [successful CI](https://github.com/moayead2009/Entire-Audit-Skill/actions/runs/47462875739). Native agent execution and external Snyk reassessment remain pending. See [external security assessment](SKILL-SECURITY.md).

## RC.2 candidate
Parent release revision: 089085786e4cac5fee057e60c623d33fcb56d318 (v1.0.0-rc.1). Verified RC.2: 7a5db649dfe18d62f362c042babe422dc4d21dfe; [release notes](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.2); [CI success](https://github.com/moayead2009/Entire-Audit-Skill/actions/runs/47414185989). Local rerun confirmed 32/32. Original generation defect: 34 source chunks had test codes but all generated mappings were empty; corrected on main.

| Check | Result |
|---|---|
| Local runtime | Node 24.16.0 on macOS arm64; npm ci --ignore-scripts --no-audit --no-fund |
| Structural validation | Passed: 164 exact ranges and hashes, checklist source chunks, metadata, local links/anchors, six schemas, sample records, reports and safety defaults |
| Tests | 32/32 passed locally: deterministic policy/records, 1,000-row reconciliation, local synthetic HTTP, temporary remediation, fake provider/sink, hostile content policy denial and durable checkpoint |
| Original coverage | Compared all 164 original headings and order against 12e08ed78935b670bdb4f38c94ed1d1d15331026; reviewed changed lines in both original references; no section removed |
| Independent review | Two textual reviews of RC.1 informed this revision; a fresh independent review of RC.2 and native practical runs are pending |
| Installation | Final RC.2 SHA installed project-local layouts for Codex, Cursor and Claude Code; selected required files byte-identical; exact results in linked release notes. Not proof of native invocation. See COMPATIBILITY.md |
| Demo | Historical RC.1 synthetic Chrome/HTTP demonstration, not an autonomous agent run; reproduction instructions in DEMO.md |
| Repository settings | Discussions enabled; custom social preview confirmed |
| Dependency audit | Updated Ajv to 8.20.0 after moderate advisory GHSA-2g4f-4pwh-qvx6; npm audit reported zero known vulnerabilities in the locked dependency set |
| Third-party skill security | Skills.sh installer reported a Snyk HIGH assessment dated Dec 4, 2026 (W007, W011, W012, W013). Added mandatory pre-ingestion redaction, untrusted-content controls, immutable installation provenance and separate high-impact approval. Independent re-analysis pending; no claim that the external warning cleared. |
| Stable status | Not certified; candidate only |

The tests do not prove native model behavior, real provider integration, all possible combinations, legal compliance or the absence of defects. Synthetic signatures and sinks are deliberately simplified fixtures, not implementations for production. Full independent coverage, host-specific practical evaluations and authorization/resumption tests remain required.

## RC.1 historical results
Release 089085786e4cac5fee057e60c623d33fcb56d318: 17 tests passed, GitHub Actions run https://github.com/moayead2009/Entire-Audit-Skill/actions/runs/47403556921 succeeded; Gitleaks 8.30.1 detected no matches across the then 22 commits and working tree. Earlier installation layout checks pinned 1b8b5926f1de1e98b2bb0e1b1b1ba24f0be16d72. These are historical results, not evidence that RC.2 passed native execution.

## Executable local setup follow-up

A real owner-approved local project on Windows with Node.js 24.19.0 was used to exercise metadata-only nested-root discovery, a private ACL-restricted workspace, screened snapshot creation and two identical baseline-pinned read-only static inspection runs. The original application was not modified and no live database was accessed. Only aggregate local test observations are retained in public documentation; private project identifiers, paths and evidence are not published. This is practical setup and static helper verification, not full native-agent execution, complete semantic review, a clean security scan or a completed project audit. The fresh-conversation onboarding and full runtime audit still require independent observed tests.

## Authoritative source-selection follow-up

A real authorized macOS metadata-discovery case exposed a failed direct repository connector despite an existing authenticated native repository CLI and two non-current local checkouts. The deterministic selection gate was added to reject stale/dirty candidates, bind setup and route selection to the chosen authoritative revision and keep metadata separate from read-only enforcement. Private project names, paths and metadata are not published. Native end-to-end compliance, acquisition safety and independent security review are separate obligations.

## Experimental executable control-plane branch

The prior main revision b35c2521108444f38d94bbed738fbbbcb5cf5804 is the preservation baseline. The uploaded third-party redesign was not adopted; independent adversarial tests exposed false completion, unsafe Git configuration execution and integrity regressions. The replacement uses a separately reviewed native setup adapter and preserves the exact prior startup contract, original sections, governing references and existing tests. On macOS Node 24.16.0, real disposable Git fixtures verified stale/wrong-origin/wrong-ref selection, inert malicious configuration, Git archive blob validation, exact setup plan binding, synthetic boundary restrictions, private acquisition/screening/inventory, and snapshot tamper rejection. A live authenticated GitHub API/archive test on the public preservation baseline acquired 188 regular tracked entries and reconciled 178 screened + 10 withheld; all 188 remained semantically unreviewed. No application projects or production services were changed. Static SSH metadata and structural projections were tested with synthetic fixtures. Native SSH authentication, actual application runtime and rendered UI, Windows ACL preparation, other providers, external security reassessment and live multi-agent end-to-end evaluations are not established. No readiness or promotion claim.

The full upstream and new integration suite passed on macOS after the control-plane change. The complete previous SKILL.md SHA-256 is 41d8d4f3608d1529bdcae68aa24b093966624b7347c46d8a73f54429a88b88d8, verified equal to the preservation baseline. All original domain file bytes remain unchanged. The branch-only CI adds Linux/macOS/Windows integration fixtures and a disposable Docker application/SQLite readiness fixture; that synthetic fixture does not establish actual project runtime or browser readiness. No external scanner or native-agent completion is claimed.

### CI follow-up for executable redesign

The initial Linux validation suite passed all 130 tests; Linux and macOS integration and the isolated synthetic Docker HTTP/SQLite fixture passed. Windows integration rejected Git for Windows' escaped local origin paths; this was reproduced on a Windows Node 24.19.0 host and corrected with narrowly scoped inert origin-value decoding. The Windows integration suite then passed all nine applicable tests; three POSIX-only preparation tests remain skipped, not verified on Windows.

Gitleaks v8.30.1 reported two generic-api-key findings in the original experimental commit. Both matched deliberately fabricated password strings in test fixtures, independently checked against the exact file/line and redacted scanner report. The exact two historical fingerprints are recorded in .gitleaksignore; no rule or directory is excluded. The fixture strings are constructed at runtime to preserve the same adversarial test without retaining credential-shaped assignments in repository source. All-history scanning remains enabled. These narrow historical exceptions are not a claim of external security certification.
