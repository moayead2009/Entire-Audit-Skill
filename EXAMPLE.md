# Example report — fictional shop, no real data

## Executive summary
| Field | Value |
|---|---|
| Project / baseline | Synthetic Shop / fake-commit / test environment |
| Mode | AUDIT_ONLY |
| Blocked / unchecked / owner decisions | 1 / 1 / 0 |
| Independence | Same-agent only; no assurance of zero defects |
| Records | Private example workspace; INV-001, LED-001, EV-001–010 |

## Audit statistics
| Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage |
|---|---|---|---|---|---|---|---|
| 14 | 12 | 8 | 2 | 1 | 1 | 2 | 83.3% |

## Launch readiness
| Gate | Verdict | Reason |
|---|---|---|
| A | INCOMPLETE | Noncritical blocked and Not Run |
| B | N/A (AUDIT_ONLY) | No changes |
| C | NOT READY | Open launch blocker |

## Category breakdown
| Category | Required | Pass | Fail | Blocked | Not Run | N/A | Findings |
|---|---|---|---|---|---|---|---|
| Security | 4 | 3 | 1 | 0 | 0 | 0 | ISSUE-001 |
| UI/admin | 4 | 3 | 1 | 0 | 0 | 0 | IMP-001 |
| Operations | 4 | 2 | 0 | 1 | 1 | 0 | None |
| Other absent | 0 | 0 | 0 | 0 | 0 | 2 | None |

## Critical P0
| ID | Location | Finding | Blocker | Status | Evidence | Fix |
|---|---|---|---|---|---|---|
| ISSUE-001 | Orders | Synthetic cross-account access | Yes | Open | EV-001 | Server ownership check |

## High P1
None.
## Medium P2
None.
## Low P3
| ID | Location | Finding | Blocker | Status | Evidence | Fix |
|---|---|---|---|---|---|---|
| IMP-001 | Admin | Inconsistent button hierarchy | No | Open | EV-002 | Apply existing design tokens |

## Style and UI/UX
| ID | Location | Improvement |
|---|---|---|
| IMP-001 | Admin | Standardize buttons |

## General improvements
IMP-001 (cross-reference only).
## Missing essential features
None identified within example scope.
## Unused components
None identified within example scope.
## Optional feature suggestions
| ID | Feature | Benefit | Complexity / cost | Risk / metric |
|---|---|---|---|---|
| SUGGESTION-001 | Dark mode | Medium: user comfort | Medium / unknown | Contrast regression / usage |
Optional module enabled for this example; no gate impact.
## Blocked / unverified
| ID | Status | Blocker / attempts | Owner | Next |
|---|---|---|---|---|
| T-011 | Blocked | Test alert sink unavailable; alternative mock insufficient | Ops | Restore sink |
| T-012 | Not Run | Budget exhausted | Auditor | Resume checkpoint |

## Post-launch backlog
None.
## Roadmap
| Stage | Objective | IDs | Status |
|---|---|---|---|
| 1 | Critical security | ISSUE-001 | Awaiting approval |
| 2 | Admin UI | IMP-001 | Pending |

## Next task
| Field | Value |
|---|---|
| Stage 1 / Task 1 | ISSUE-001 |
| Broken item | Cross-account order access |
| Risk | Unauthorized synthetic order access |
| Fix | Server-side ownership authorization |
| Verification | Two synthetic accounts, positive and negative access checks |
| Authorization | Awaiting approval |

## Evidence and limitations
Fictional evidence IDs only. Resume T-012; resolve T-011; no actual execution or real data.
