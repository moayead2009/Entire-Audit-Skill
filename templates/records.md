# Private record templates
Store outside repo/webroot. Never commit populated records.

| Register | Required fields |
|---|---|
| Baseline | revision, deployment, time, environment, scope, permission/config, parity |
| Inventory | unit ID, kind, path/route, owner, source IDs, state/roles, dependencies |
| Atomic ledger | test ID, unit/requirement IDs, type, risk, baseline, role/state/device, steps, expected independent oracle, actual, evidence ID, status, N/A/blocker reason, tester/time, retest history |
| Evidence | ID, test ID, baseline, type, sanitized artifact location, time, redaction, retention |
| Finding | canonical ID, type, severity, blocker, status, impact, affected units, test/evidence IDs, fix, acceptance, owner |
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
