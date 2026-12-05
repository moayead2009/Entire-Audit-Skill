# Private record templates
Store outside repo/webroot. Never commit populated records.

| Register | Required fields |
|---|---|
| Baseline | revision, deployment, time, environment, scope, permission/config, parity |
| Inventory | unit ID, kind, path/route, owner, source IDs, state/roles, dependencies |
| Atomic ledger | test ID, unit/requirement IDs, type, risk, baseline, role/state/device, steps, expected independent oracle, actual, evidence ID, status, N/A/blocker reason, tester/time, retest history |
| Evidence | ID, test ID, baseline, type, sanitized artifact location, time, redaction, retention/expiry, owner, optional shared test IDs |
| Finding | canonical ID, type, severity, blocker, status, impact, affected units, root cause, test/evidence IDs, fix, acceptance, owner; Verified-Closed requires closure baseline and passing closure test IDs |
| Suggestion | ID, target user, rationale, value, complexity, cost, dependencies, risk, evidence, success metric |
| Coverage | required/pass/fail/blocked/not run/N/A, section status, reconciliation |
| Remediation | allowance, stage, finding IDs, backup, change, baseline, retest/regression, status |
| Checkpoint | see checkpoint.json; baseline, remaining tests, next safe action, blockers, configuration |
| Traceability/threat model | requirement IDs, source, boundaries, risks, control/test IDs, residual risks |

| Safety gate | decision ID, command/tool, baseline, authority/target, check results, evidence, ALLOW/BLOCK, constraints, fallback, timestamp |
| Capability | host/version, capability, probe, evidence, permitted scope, fallback, affected test IDs |
| Section coverage | stable section ID, source digest, exact loaded ranges, obligations, status, evidence/reason |
| Stable ID mapping | canonical ID, unit identity, root cause/requirement, aliases, split/merge, independent reconciliation |
| Standards | edition, URL, access date, clause, applicability, metric/target, atomic test IDs and evidence |
| Containment | P0 ID, observed exposure, approval, backup, minimal action, rollback, retest |
| Regression | finding ID, before/after baseline and test results, dependent checks, permanent test/CI, owner/trigger |

| Roadmap | active stages: actionable items; history: closed/held/deferred/accepted-risk/owner-decision/blocked items; one membership per launch item; P4 excluded |
| Checkpoint runtime v3 | nonblank identity, scope and next action; four SHA-256 fingerprints; currency when cost cap set; reason for N/A/Not Run/disabled; source digest and loaded ranges |
| Acceptance | requirement, applicable threshold/source, units, dataset, environment, actual, result, owner |
| Regression example | ISSUE-001; old baseline A, T-1 Fail; authorized ownership fix; baseline B, T-2 Pass, EV-2; dependency checks; permanent CI test; owner |

The blank checkpoint template is intentionally not a valid runtime checkpoint. Schema version 3 is incompatible with version 2 checkpoints: retain old evidence safely, validate migrated records, recompute fingerprints and rerun changed obligations; do not replay writes.

Evidence sharing requires explicit shared_test_ids, matching baselines and case-specific evidence justification. One Fail may map to multiple distinct findings. A later Pass does not silently close an open historical finding; closure requires passing retest and regression evidence. Separate historical tests from current-baseline totals.

For reconciliation, use tests for the current frozen baseline only; put previous cases in historical_tests, retaining their IDs and evidence, and set current_baseline explicitly. Historic failures remain traceable to findings but never contribute to current coverage. Passing closure tests must be linked to the finding, bound to its affected unit and current closure baseline, and supported by valid evidence; an unresolved failure on that same baseline prevents closure. Record only sanitized canonical IDs in CLI inputs; raw text, customer identifiers and secrets are forbidden. CLI reconciliation emits aggregate counts and sanitized errors, not arbitrary category names; the programmatic API returns categories for use inside trusted local processing.

The reconcile/report CLI validates complete rows with the optional locked Ajv development dependency (npm ci --ignore-scripts); invalid schema or malformed input fails closed without echoing raw input. Current and historical ledgers are separate. The aggregate result is not a readiness verdict.
