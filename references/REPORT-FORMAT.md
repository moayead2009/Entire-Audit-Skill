# Markdown report contract

Report execution mode (HOST_CONTROLLED or INSTRUCTION_ONLY), immutable queue/plan digest when available, actual completed/remaining file, range, section, governing-control and atomic-test counts, and the exact next obligation/range. For any incomplete terminal report identify the observed interruption or exhausted prerequisite, the affected work, the last verified checkpoint and any independent work that could not continue. Do not substitute a vague statement that source changed, runtime is unavailable, or time was limited. Before a terminal report, apply the continuation gate in [EXECUTION-PROTOCOL.md](EXECUTION-PROTOCOL.md). While safe required work remains, emit progress and continue; no completed report is authorized until independently reconciled coverage and the current checkpoint pass the gate. On a genuine interruption, identify the actual cause, remaining work and verified resume state. A formatted report or completed source inventory does not itself satisfy Gate A.

Render in the conversation, using Markdown headings and tables (not raw HTML, not an obligatory file). Preserve all findings and canonical IDs; use repeated tables by priority if long. Escape vertical bars, keep cells concise, reference private evidence IDs rather than exposing sensitive data. Never invent counts, pass states or examples in a real report.

## 1. Executive summary
| Field | Value |
|---|---|
| Project / scope / environment | actual |
| Baseline / skill revision / date / mode | actual |
| Blocked / unchecked / owner decisions | counts and IDs, owners |
| Residual uncertainty / independence | actual |
| Private records location / IDs | actual |

## 2. Audit statistics
| Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage |
Use actual counts: required=Pass+Fail+Blocked+Not Run; total=required+N/A; executed coverage=(Pass+Fail)/required. Disabled elective modules separate, not tests. Show finding totals by unique ID, P0–P4 and type; suggestions separately. No unvalidated readiness scores. Report unchecked obligation count and IDs separately (not another atomic status), round ratios to one decimal and use N/A for zero denominator. Include mode, enabled/disabled electives and exact baseline/timezone in summary. The 18 sections are the single conversation format; private records contain detailed test/evidence rows.

## 3. Launch readiness
State scope explicitly: PROJECT_ONLY Gate C is project-level readiness, not production certification. Show infrastructure and formal release certification separately as disabled/not assessed unless opted in. Applicable project runtime evidence unavailable is Blocked; do not convert it to N/A or claim complete coverage.
| Gate | Exact verdict | Evidence / reason / conditions |
Rows A, B, C. Use operating rules.

## 4. Audit category breakdown
| Category | Required | Pass | Fail | Blocked | Not Run | N/A | Finding IDs |
Include all applicable categories, explicitly absent ones, and optional module states. Use disjoint primary category assignments for totals.

## 5–8. Findings by severity
Four sections: Critical P0; High P1; Medium P2; Low P3.
| ID / type | Category / location | Finding / impact | Launch blocker | Status | Evidence | Proposed fix |
List every P0–P3 once here. Empty => None. Use stable IDs, actual statuses, evidence and reproducible acceptance criteria in records.

## 9–12. Focus views
Include comprehensive styles, responsive/accessibility, all UI controls and form ergonomics; project purpose, incomplete and missing essential features; unnecessary, duplicate, redundant, misplaced elements and features, and simplification opportunities. Cross-reference canonical IDs without double-counting.
Style/UI/UX; general improvements; missing essential features; unused components.
| Finding ID | Location | Summary / proposed action |
Reference canonical IDs only; no duplicate count. Include all applicable findings including P4 cross-references.

## 13. Optional feature suggestions
| SUGGESTION ID | Feature / user | Benefit / business value | Complexity / cost | Dependencies / risk | Evidence / success metric |
Disabled or none when appropriate. No gates, no remediation tasks without adoption.

## 14. Blocked / unverified / owner decisions
| Test or finding ID | Status | Attempts and exact blocker | Owner | Next action |
Include Not Run and checkpoint if incomplete. Record no invented owner; use responsible role or unknown.

## 15. Post-launch backlog
| ID | Type | P4 item | Rationale |
P4 only; suggestions remain separate.

## 16. Implementation roadmap
| Stage | Objective | Task IDs | Dependencies | Status |
Fewest practical stages, ordered by severity and dependencies, every P0–P3 launch-scope ID exactly once across active stages and historical/held stages; Verified-Closed items never selected as next task; Deferred, Accepted Risk and Owner Decision remain visible and cannot authorize fixes. No invented tasks. STAGES: none when empty.

## 17. Next task
| Field | Details |
Rows: stage/task ID, broken item, risk, proposed fix, verification criteria, authorization status. Only next task in detail. If no tasks: Stage 1, Task 1: none. Respect explicit batch allowance; otherwise pause before changes.

## 18. Evidence and limitations
Summarize safe evidence references, records location, baseline parity, independent verification, applicable residual risks and resume checkpoint. Keep full sensitive records private. Include actual platform limitations. Final report remains incomplete if required tests were not run.
