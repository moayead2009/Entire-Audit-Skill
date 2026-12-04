# Example API-only audit (fictional)
| Field | Value |
|---|---|
| Baseline/mode | fake-api / AUDIT_ONLY |
| A / B / C | INSUFFICIENT EVIDENCE / N/A (AUDIT_ONLY) / INSUFFICIENT EVIDENCE |
| Required / pass / fail / blocked / not run / N/A | 5 / 2 / 1 / 2 / 0 / 1 |
| Finding | ISSUE-001 P1: synthetic token replay accepted; evidence EV-001 |
| Blocker | Critical production authorization/config inaccessible; owner: service administrator |
| UI | N/A: API-only project, no claimed UI |
| Suggestions | Disabled |
| Roadmap | Stage 1: ISSUE-001; next task: validate token revocation in sandbox after allowance |
| Independence/records | Fictional example; no actual testing; private record references only |
