# Example report — fictional API-only service
Illustrative small, explicitly limited scope, no real execution.

## 1. Executive summary
| Field | Value |
|---|---|
| Project / scope / environment | Fictional read-only catalog API; isolated loopback |
| Baseline / skill revision / time / mode | fake-api-v1 / 1.0.0-rc.3 / 2026-12-04T00:00:00Z UTC / AUDIT_ONLY |
| Blocked / unchecked / owner decisions | 0 / 0 / 0 |
| Residual uncertainty / independence | Same-agent only; no production parity |
| Private records / IDs | Fictional private workspace; INV-API, LED-API, EV-001, EV-002 |
| Optional modules | Suggestions disabled, competitor research disabled |

## 2. Audit statistics
| Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage |
|---|---|---|---|---|---|---|---|
| 3 | 2 | 1 | 1 | 0 | 0 | 1 | 100.0% |
Unique findings: 1 (P2 ISSUE); P0/P1/P3/P4=0; suggestions=0; unchecked=0.

## 3. Launch readiness
| Gate | Exact verdict | Evidence / reason / conditions |
|---|---|---|
| A | INCOMPLETE | Illustrative limited scope, not complete project coverage |
| B | N/A (AUDIT_ONLY) | No remediation |
| C | NOT READY | Open launch item and no full verification |

## 4. Audit category breakdown
| Category | Required | Pass | Fail | Blocked | Not Run | N/A | Finding IDs |
|---|---|---|---|---|---|---|---|
| API | 2 | 1 | 1 | 0 | 0 | 0 | ISSUE-001 |
| Rendered UI (absent) | 0 | 0 | 0 | 0 | 0 | 1 | None |

## 5. Critical P0
None.

## 6. High P1
None.

## 7. Medium P2
| ID / type | Category / location | Finding / impact | Launch blocker | Status | Evidence | Proposed fix |
|---|---|---|---|---|---|---|
| ISSUE-001 / ISSUE | API / catalog | Invalid page parameter returns 500; client failure | Conditional | Open | EV-002 | Validate input; return documented 400 |

## 8. Low P3
None.

## 9. Style/UI/UX
N/A: API has no rendered UI.

## 10. General improvements
None in illustrative scope.

## 11. Missing essential features
None in illustrative scope.

## 12. Unused components
None in illustrative scope.

## 13. Optional feature suggestions
Disabled.

## 14. Blocked / unverified / owner decisions
No blocked atomic cases in example. Full operational and parity obligations outside this illustrative scope remain unverified.

## 15. Post-launch backlog
None.

## 16. Implementation roadmap
| Stage | Objective | Task IDs | Dependencies | Status |
|---|---|---|---|---|
| 1 | API validation | ISSUE-001 | None | Awaiting approval |

## 17. Next task
| Field | Details |
|---|---|
| Stage / task | 1 / ISSUE-001 |
| Broken item | Invalid pagination returns server error |
| Risk | Client disruption |
| Fix | Validate parameter and use documented status |
| Verification | Valid request 200, invalid request 400, no mutation |
| Authorization | Awaiting approval |

## 18. Evidence and limitations
EV-001 and EV-002 are fictional HTTP evidence labels. No real project, credentials or execution. No independent verification or production parity. Narrow example is not a complete actual audit.
