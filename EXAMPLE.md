# Example report — fictional shop, no real data

## 1. Executive summary
| Field | Value |
|---|---|
| Project / scope / environment | Synthetic Shop / fictional limited scope / test environment |
| Baseline / skill revision / timestamp / mode | fictional fake-commit / 1.0.0-rc.4 / 2026-12-04T00:00:00Z (UTC) / AUDIT_ONLY |
| Optional settings | Suggestions enabled; competitor research disabled |
| Blocked / unchecked / owner decisions | 1 (T-011, Ops) / 0 / 0 |
| Residual uncertainty / independence | Same-agent only; no assurance of zero defects |
| Private records location / IDs | Fictional private workspace outside repository; INV-001, LED-001, EV-001–010; CP-001 |

## 2. Audit statistics
| Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage |
|---|---|---|---|---|---|---|---|
| 14 | 12 | 8 | 2 | 1 | 1 | 2 | 83.3% |

Unique findings: 2 (P0=1, P1=0, P2=0, P3=1, P4=0; ISSUE=1, IMP=1, FEATURE=0, CLEANUP=0). Suggestions: 1 separately. Unchecked obligations: 0; T-012 is Not Run, not double-counted.

## 3. Launch readiness
| Gate | Exact verdict | Evidence / reason / conditions |
|---|---|---|
| A | INCOMPLETE | Noncritical blocked and Not Run |
| B | N/A (AUDIT_ONLY) | No changes |
| C | NOT READY | Open launch blocker |

## 4. Audit category breakdown
| Category | Required | Pass | Fail | Blocked | Not Run | N/A | Finding IDs |
|---|---|---|---|---|---|---|---|
| Security | 4 | 3 | 1 | 0 | 0 | 0 | ISSUE-001 |
| UI/admin | 4 | 3 | 1 | 0 | 0 | 0 | IMP-001 |
| Operations | 4 | 2 | 0 | 1 | 1 | 0 | None |
| Payments and email (absent; one N/A each) | 0 | 0 | 0 | 0 | 0 | 2 | None |

## 5. Critical P0
| ID / type | Category / location | Finding / impact | Launch blocker | Status | Evidence | Proposed fix |
|---|---|---|---|---|---|---|
| ISSUE-001 / ISSUE | Security / Orders | Synthetic cross-account access | Yes | Open | EV-001 | Server ownership check |

## 6. High P1
None.
## 7. Medium P2
None.
## 8. Low P3
| ID / type | Category / location | Finding / impact | Launch blocker | Status | Evidence | Proposed fix |
|---|---|---|---|---|---|---|
| IMP-001 / IMP | UI / Admin | Inconsistent button hierarchy | No | Open | EV-002 | Apply existing design tokens |

## 9. Style/UI/UX
| Finding ID | Location | Summary / proposed action |
|---|---|---|
| IMP-001 | Admin | Standardize buttons |

## 10. General improvements
IMP-001 (cross-reference only).
## 11. Missing essential features
None identified within example scope.
## 12. Unused components
None identified within example scope.
## 13. Optional feature suggestions
| SUGGESTION ID | Feature / user | Benefit / business value | Complexity / cost | Dependencies / risk | Evidence / success metric |
|---|---|---|---|---|---|
| SUGGESTION-001 | Dark mode / example users | Medium: user comfort | Medium / unknown | Theme tokens / contrast regression | Fictional example / usage |
Optional module enabled for this example; no gate impact.
## 14. Blocked / unverified / owner decisions
| Test or finding ID | Status | Attempts and exact blocker | Owner | Next action |
|---|---|---|---|---|
| T-011 | Blocked | Test alert sink unavailable; alternative mock insufficient | Ops | Restore sink |
| T-012 | Not Run | Budget exhausted | Auditor | Resume checkpoint |

## 15. Post-launch backlog
None.
## 16. Implementation roadmap
| Stage | Objective | Task IDs | Dependencies | Status |
|---|---|---|---|---|
| 1 | Security then admin UI | ISSUE-001, IMP-001 | Order ownership verified before UI work | Awaiting approval |

## 17. Next task
| Field | Details |
|---|---|
| Stage 1 / Task 1 | ISSUE-001 |
| Broken item | Cross-account order access |
| Risk | Unauthorized synthetic order access |
| Fix | Server-side ownership authorization |
| Verification | Two synthetic accounts, positive and negative access checks |
| Authorization | Awaiting approval |

## 18. Evidence and limitations
Fictional evidence IDs only; no actual execution or real data. EV-001 denotes synthetic HTTP authorization evidence, EV-002 rendered admin evidence. No production parity or independent verification established; report is incomplete. Resume CP-001 at T-012, resolve T-011 with authorized alert sink. All other absent surfaces would require recorded N/A justification in a real audit. The narrow illustrative scope is not whole-project certification.
