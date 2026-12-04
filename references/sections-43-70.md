# Entire Audit Sections 43-70

## Current operating contract (release candidate)
The root [SKILL.md](../SKILL.md) and [operating rules](OPERATING-RULES.md) govern execution, authority, configuration, gates and report presentation. The detailed domain and evidence requirements in this reference remain mandatory. Where older wording below refers to the five-line report, use the structured Markdown report with the same five information groups; where it requires Gate B PASS for Gate C, apply the explicit audit-only readiness branch in the operating rules. Optional suggestions and elective competitor research follow the configuration there. Never weaken required product/compliance checks, evidence, or safety. A budget pause is incomplete, never done. Read the relevant base section and its expansion before testing, including all applicable sections over the full audit.


These sections are mandatory. They strengthen the inventory, coverage ledger,
atomic tests, evidence, findings, stages, and gates. They do not replace the
owner output format: Markdown summary with five information groups, HIGH / MEDIUM / LOW typed items,
POST-LAUNCH BACKLOG for P4, fewest combined stages with tasks, then Stage 1
Task 1 as Broken item / Risk / Fix. Wait for owner allowance before fixing or
moving to the next task or stage, unless the owner explicitly gave a batch
size or said "do all". If there are no P0-P3 items, write "STAGES: none" and
"Stage 1, Task 1: none"; do not invent a task.

Canonical taxonomy: severity P0-P4; Launch Blocker Yes / Conditional / No;
atomic status Pass / Fail / Blocked / Not Run / N/A; item types ISSUE-*,
FEATURE-*, IMP-*, CLEANUP-*. HIGH = P0/P1, MEDIUM = P2, LOW = P3. P4 belongs
only in POST-LAUNCH BACKLOG, never in launch stages.

## 43. Finding, stage, and change lifecycle control

- Every item has one canonical ID, type, severity, Launch Blocker value,
  affected unit IDs, atomic test IDs, owner, lifecycle state, evidence, fix
  reference, retest evidence, and history.
- Lifecycle states must distinguish Open, Fixing, Fixed-Unverified,
  Verified-Closed, Blocked, Owner Decision, Deferred, and Accepted Risk.
  Fixed-Unverified, Blocked, Owner Decision, Deferred, and Accepted Risk are
  never counted as remediated.
- A stage is complete only when every P0-P3 item assigned to it is
  Verified-Closed. Moving an item to a later stage does not reduce open work
  and must be shown in counts and history.
- Every P0-P3 item appears exactly once in stages. Every P4 item appears
  exactly once in POST-LAUNCH BACKLOG. No item disappears between records,
  chat, stages, fixes, and re-audit.
- A fix that creates a new defect creates a new linked item. The original item
  closes only after exact retest and dependency regression pass on the new
  baseline.
- Progress reports state current stage/task, inventory count, atomic tests by
  status, items by lifecycle state, blocked items and owners, what is
  untouched, and next step. Silence is not progress.
- Evidence: reconciled findings register, stage assignment check, lifecycle
  counts, change history, and retest records. Counts in chat, records, and
  stages must match exactly.

## 44. Every file, account, service, and external surface

- Account for 100% of files and directories in a file classification register.
  Classify first-party code, config, templates, assets, generated files,
  vendor/third-party files, binaries, backups, logs, uploads, secrets-bearing
  locations by name only, dead files, test files, and public files.
- A file excluded from line-by-line review needs a verifiable exclusion class,
  such as generated, vendor, or binary asset, and still needs provenance,
  integrity, version, licence, configuration, and exposure checks.
- Inventory every account, service, provider, domain, subdomain, DNS record,
  certificate, bucket, queue, webhook, API key location by name, OAuth app,
  analytics tag, payment/email/storage provider, monitoring service, backup
  destination, and external integration. Record owner, purpose, environment,
  access level, renewal/expiry, and recovery path without secret values.
- Check orphan accounts/services, unused integrations, public private files,
  stale DNS, wildcard records, exposed admin/debug/test surfaces, and services
  still billing or sending after removal.
- Evidence: file register with total reconciliation, account/service register,
  DNS/certificate checks, provider settings evidence with secrets redacted,
  and exposure tests for public surfaces.

## 45. Admin configurability and operations control

- Render and test every admin area logged in with every admin role. Trace every
  admin route, list, search, filter, pagination cap, bulk action, export,
  import, setting, toggle, price/plan/limit control, template editor, user
  management action, impersonation/support action, audit log, and destructive
  action.
- Business rules that owners need to change must be admin-configurable where
  promised: prices, plans, trials, limits, fees, taxes, templates, statuses,
  categories, feature flags, support settings, and operational thresholds.
  Hardcoded values that contradict admin settings or live claims are findings.
- Admins keep needed problem-solving access, protected by strong auth, 2FA
  where required, trusted-device rules, masking by default, one-record reveal,
  view logging, alerts, lockout, and least-privilege role boundaries.
- Test admin pagination/search beyond the first page and beyond any cap.
  Visible counts must reconcile with API and database counts.
- Evidence: rendered admin screens, role matrix results, request/response for
  denied actions, database reconciliation, audit-log entries, and settings
  change tests using synthetic data with cleanup.

## 46. AI features, automation, RAG, and agent systems

- Inventory every AI feature, model/provider, prompt, tool, agent loop,
  automation, classifier, generator, embedding, vector store, search index,
  training/feedback path, and human-review path.
- Test authorization at retrieval time for search and RAG: per-user and
  per-tenant ACLs must be enforced in search/vector retrieval, not only in
  SQL. Deleted, revoked, expired, or re-permissioned records must be purged or
  excluded from search/vector indexes.
- Test prompt injection, data exfiltration, tool-call authorization, unsafe
  actions, output validation, hallucinated claims, citation truth, fallback
  behaviour, provider outage, rate limits, cost caps, quota, abuse, and audit
  logs. AI output must not silently change money, permissions, records, or
  customer communications without required approval.
- Agent loops need max steps, tool-call timeouts, recursion limits, budget
  caps, loop detection, kill switch, idempotency, and safe stop/resume.
- Evidence: synthetic prompts and documents, cross-tenant retrieval attempts,
  deleted-record retrieval attempts, tool-call logs, cost/quota records,
  provider failure tests, and human-review records.

## 47. Analytics, product completeness, and commercial readiness

- Verify analytics events, funnels, conversions, attribution, consent, privacy,
  data retention, dashboard truth, and reconciliation with database/provider
  records. No private data in analytics, logs, URLs, or third-party tags.
- Audit product completeness against claims: every promised feature, plan,
  limit, trial, fee, platform, integration, export, support promise, and
  onboarding step must work or be a typed FEATURE-*, IMP-*, or ISSUE-* item.
- Commercial readiness includes pricing truth, tax, refunds, cancellation,
  invoices/receipts, failed payment, dunning, entitlements, support model,
  status communication, legal pages, privacy, terms, CASL or equivalent
  consent where relevant, data export/deletion, and launch communications.
- Scores and recommendations are supporting analysis only. They must not
  replace, contradict, or soften Gate A/B/C verdicts and must not appear in
  the concise chat report.
- Evidence: rendered claims, checkout/test payment records, entitlement tests,
  analytics event capture, consent tests, legal-page checks, and support-flow
  tests.

## 48. Fraud, abuse, capacity, failure, and endurance testing

- Test fraud and abuse controls: fake accounts, trial abuse, coupon abuse,
  payment fraud/chargebacks, spam, scraping, credential stuffing, account
  takeover, content abuse, upload abuse, email/SMS bombing, AI cost abuse,
  referral abuse, and admin insider misuse.
- Capacity checks cover expected and peak traffic, large tenants/catalogues,
  bulk import/export, reports, file processing, database growth, storage,
  bandwidth, provider quotas, queue depth, and cost at scale.
- Failure tests in safe environments cover slow database, provider outage,
  email/payment/storage failure, webhook delay, cache failure, worker death,
  server restart, disk pressure, certificate/DNS mistakes, rollback, and
  graceful degradation.
- Sustained-load endurance checks heap/memory growth, unclosed database
  connections, file-descriptor exhaustion, unbounded caches, queue
  backpressure, circuit-breaker opening/recovery, and resource cleanup.
- Evidence: safe-environment load/failure outputs with exact commands, exit
  codes, config, counts, timings, resource graphs or measurements, alerts
  received, and recovery proof. Do not run disruptive tests on production or
  real customers without explicit approval for that exact test.

## 49. Standards, research, and readiness scoring

- Use current applicable standards and primary sources, recording version and
  date accessed. Examples: OWASP ASVS/Top 10, WCAG, Core Web Vitals, payment
  provider rules, email authentication standards, platform policies, privacy
  and anti-spam law, tax/consumer rules, and vendor documentation.
- Research verifies current requirements, limits, prices, policies, and
  deprecations. Prefer primary sources. Show source conflicts explicitly.
- Map each applicable standard requirement to inventory units, atomic tests,
  evidence, and findings. A standard name alone is not a pass.
- Readiness scoring, if used, is evidence-based by category and must explain
  blocked/unverified handling. A high average must not hide a launch blocker.
  Scores never replace Gate A/B/C and never substitute for gate verdicts in chat.
- Evidence: source list with dates, requirement-to-test mapping, scoring
  criteria if used, and unresolved standard gaps as typed items or residual
  uncertainty.

## 50. Documentation and maintainability proof

- Verify README, setup, architecture, deployment, rollback, backup/restore,
  incident, support, admin, user, API, and contributor documentation against
  actual code, live behaviour, config names, and provider settings.
- Documentation must let a new maintainer run, test, deploy, roll back, restore,
  rotate access, add a feature safely, and understand data ownership without
  relying on chat history or one person's memory.
- Check stale docs, wrong-system docs, broken links, missing runbooks, undocumented
  jobs/integrations/accounts, licence notices, changelog/release notes, and
  decision records for major business rules.
- Maintainability checks include dead code, duplicate logic, oversized modules,
  unclear ownership, missing tests around critical rules, dependency health,
  and safe change paths.
- Evidence: doc-to-code/live spot checks, fresh setup or dry-run proof where
  safe, link checks, runbook execution or tabletop records, and typed items for
  gaps.

# Part 4 - Conflict, Authority, and Gate Rules

- Owner format and allowance rule govern chat output and execution order:
  Markdown summary with five information groups, HIGH / MEDIUM / LOW, POST-LAUNCH BACKLOG, fewest stages,
  Stage 1 Task 1 Broken item / Risk / Fix, then wait. Batch size or "do all"
  authorizes only that batch continuously within safety limits.
- AUDIT_ONLY makes no implementation changes. If the owner allows a task after
  an AUDIT_ONLY report, only that authorized task or batch converts to
  AUDIT_FIX_REAUDIT execution; update mode, baseline, records, and Gate B from
  N/A (AUDIT_ONLY) to IN PROGRESS before changes.
- AUDIT_FIX_REAUDIT still completes Pass 1 first and stops at Stage 1 Task 1
  unless batch/do-all was explicitly authorized. For a P0 needing immediate
  containment, alert the owner at once and take only explicitly preauthorized
  containment actions; otherwise wait for allowance.
- Persistent records go to an isolated local audit workspace outside the repo
  and webroot. Never commit, deploy, publish, or publicly expose them without
  explicit authorization. No secret values or production/customer data in
  records, evidence, blind packets, or chat.
- Canonical taxonomy and Gate A/B/C enums in section 65 are the only verdict
  system. Scores, recommendations, stage completion, merged code, deployed
  code, HTTP 200, and broad category passes are not gate passes.
- Absolute defect-absence claims are never permitted. Do not promise that no
  future auditor could find another issue. State scope, baseline, tests,
  combinations, environments, evidence, blocked items, and residual
  uncertainty instead.

## 51. Atomic test coverage and evidence binding

- Decompose every required unit x test-type cell into individually identified
  atomic test cases. Broad labels such as "security tested" or "admin works"
  are not test cases and cannot pass.
- Each atomic test records stable ID, unit IDs, requirement IDs, risk/finding
  link, test type, objective, prerequisites, baseline/environment, role/tenant/
  plan/state, inputs, reproducible steps, independently derived expected
  result, actual result, evidence artefact ID, status, tester/agent, date/time,
  browser/device where relevant, and retest history.
- Status is exactly Pass, Fail, Blocked, Not Run, or N/A with reason.
  Inadequately designed tests are Not Run for gate purposes until redesigned
  and executed.
- Arithmetic: Required atomic tests = Pass + Fail + Blocked + Not Run.
  Atomic test cases total = Required atomic tests + N/A. Gate A PASS requires
  Not Run = 0 and unchecked required tests = 0.
- Evidence-to-test binding:
  - T02/T09/T10 rendered UI/style/responsive/accessibility: live render, DOM,
    screenshot, console, and network evidence. File/line or URL metadata alone
    never proves them.
  - T03-T07/T12 functional/API/auth/security: actual HTTP request/response
    with status, headers, sanitized body, or live browser interaction plus
    stored-state evidence.
  - T08 data integrity: database/store query outputs reconciled with UI/API.
  - T01 source reconciliation; T11 measured load/timing/concurrency output;
    T13 provider/test-checkout/webhook/entitlement records; T14 received
    message and provider delivery records; T15 rendered page plus crawl/index
    artefacts; T16 permission/export/deletion/audit-log execution; T17
    monitoring, backup, isolated restore, rollback, DNS/TLS evidence; T18
    scanner/CI/branch-protection output with command and exit code; T19 exact
    regression retest on the new baseline; T20 recorded adversarial attempt
    and observed result.
  - Automated tests, linters, typecheckers, scanners, coverage, mutation, and
    fuzz runs require exact command, exit code, active config/flags, and raw
    pass/fail/skip/error counts.
- Every evidence artefact records exact frozen baseline commit/build ID and
  timestamp. Older-baseline evidence cannot satisfy a post-change gate.
  File/line or URL metadata alone never proves any runtime test.

## 52. Combination testing and criticality

- Identify relevant dimensions: role, permission, account state, tenant,
  plan/trial/paid/expired/cancelled state, browser, device, OS, viewport,
  language, RTL/LTR, feature flag, configuration, data state, record status,
  payment state, integration state, cache state, network condition, and
  environment.
- Criticality Classification Rule: any unit touching authentication,
  authorization, tenant isolation, money/billing/entitlements, PII/secrets,
  data deletion/export, admin controls, external webhooks, AI tool execution,
  or core launch workflows is mandatorily Critical and cannot be downgraded
  without explicit owner approval recorded in records.
- Critical functionality uses exhaustive combinations of relevant dimension
  values unless impossible, unsafe, or explicitly owner-accepted as residual
  risk. Record every excluded combination and reason.
- Non-critical functionality uses systematic combinatorial testing: at least
  pairwise coverage, and 3-way or higher where interactions are plausible,
  historically buggy, security-sensitive, money-sensitive, or state-dependent.
- Evidence: dimension/value matrix, required/executed combination counts,
  combinatorial strength by area, excluded combinations, and untested
  combinations as residual uncertainty.

## 53. Source-code execution coverage

- Measure statement/line, branch, condition, and function/method coverage for
  first-party code by module/package and overall. Record tool, version,
  configuration, exclusions, and baseline commit.
- Coverage must tie to executed tests, not code merely being loaded.
  Distinguish unit, integration, end-to-end, manual, and production-like
  execution coverage where tools permit.
- List unexecuted logic: uncovered functions, branches, conditions, exception
  handlers, error paths, permission checks, billing/entitlement rules, state
  transitions, jobs, webhook handlers, migrations, and business rules.
- Every uncovered critical branch/rule becomes an atomic test, finding, blocked
  item, or explicitly justified exclusion. Dead/unreachable code must be proven
  unreachable or treated as a finding/removal candidate.
- Evidence: coverage reports with command/exit code/config, uncovered critical
  list, exclusion register, and links to atomic tests or findings. Coverage
  percentage alone never proves correctness.

## 54. Advanced testing methodologies

- Apply where applicable, with applicability decided by inventory triggers and
  recorded as executed, Blocked, or N/A with audited reason:
  - Mutation testing for critical rules and weak assertions.
  - Property-based testing for invariants, calculations, parsers, permissions,
    and state rules.
  - Fuzz testing for inputs, files, APIs, imports, webhooks, and parsers.
  - Contract testing for APIs, events, webhooks, providers, and consumers.
  - Model-based testing for workflows and state machines.
  - Differential testing against independent oracle, old/new implementation,
    provider records, or database truth.
  - Visual-regression testing for rendered UI/style across states/viewports.
  - Fault injection and chaos testing in safe environments for dependencies,
    queues, cache, storage, network, clock, and provider failure.
  - Parallel race/TOCTOU burst testing for double-spend, coupon reuse,
    inventory oversell, quota bypass, duplicate submit, missing locks, and
    missing unique constraints.
  - Endurance testing for memory, connections, file descriptors, unbounded
    caches, backpressure, and circuit breakers.
  - Encoding/collation/calendar testing: 4-byte Unicode/utf8mb4, normalization,
    homoglyph spoofing, locale case-folding, RTL, DST, month-end, leap dates,
    timezone, and clock skew for billing renewals, jobs, and token expiry.
- Evidence: method, target units, tool/config/command/exit code where automated,
  generated cases or seeds, failures found, minimized reproducers, and links to
  atomic tests/findings.

## 55. Automated test quality and suppression audit

- Audit existing tests for flaky, skipped, disabled, weak-assertion,
  over-mocked, hardcoded-success, false-positive, and pass-when-broken tests.
  A test that still passes when the defect is reintroduced safely is not
  protection.
- Check test isolation, fixtures, factories, seeds, time/network dependence,
  order dependence, shared state, cleanup, CI gates, required checks, and
  whether failures block release or are silently bypassed.
- Suppression and ignore-rule audit: inventory and justify compiler, linter,
  typechecker, and scanner suppressions such as @ts-ignore, eslint-disable,
  nosec, noqa, type: ignore, .snyk, trivyignore, relaxed strict flags, and
  package audit overrides. Each suppression needs scope, reason, owner, expiry
  or review trigger, and linked risk/finding where relevant.
- Evidence: test inventory, skip/flaky counts, mutation or fault-seeding
  results where safe, CI configuration, suppression register, and typed items
  for unjustified suppressions or weak tests.

## 56. Requirements traceability

- Build traceability from requirements, owner decisions, claims, features,
  workflows, code units, interfaces, database structures, integrations, and
  atomic tests to findings and gates.
- Every requirement/claim has at least one atomic test or a Blocked/N/A reason.
  Every atomic test links to a unit and, where applicable, requirement/risk.
  Every finding links back to affected requirements, units, and tests.
- Orphan requirements, orphan code, orphan tests, untested claims, and claims
  contradicted by code/live/data are findings until explained.
- Evidence: traceability matrix in persistent records with reconciliation
  counts: requirements total, tested, blocked, N/A, orphaned, and contradicted.

## 57. Cross-component and end-to-end workflow testing

- Test complete workflows across UI, API, database, jobs, queues, email/SMS/
  push, payments, providers, admin, notifications, reports, exports, and
  recovery paths. Component passes do not prove the workflow.
- Cover happy path, denial, expiry, cancellation, refund, retry, duplicate,
  partial failure, provider delay, webhook replay, stale cache, session expiry,
  tenant switch, and admin intervention where relevant.
- Verify visible result, stored result, provider result, logs, audit trail,
  notifications, counts, and money/entitlement state agree.
- Evidence: end-to-end atomic tests with role/state/data shape, request/response,
  stored-state queries, provider/test records, received messages, screenshots,
  and cleanup proof.

## 58. Complete state-transition testing

- For every stateful unit, build a state-transition matrix or diagram: states,
  allowed transitions, forbidden transitions, triggers, actors/roles, guards,
  side effects, notifications, money effects, audit logs, and recovery paths.
- Test valid, invalid, interrupted, repeated, concurrent, out-of-order, expired,
  cancelled, restored, and unexpected sequences. Direct API attempts must not
  bypass UI-only transition rules.
- Check terminal states, resurrection after delete/cancel/expire, double
  approval, double refund, stale-version updates, and race conditions.
- Evidence: transition matrix, atomic tests per transition class, denied
  transition request/response, stored-state proof, and findings for missing or
  unsafe transitions.

## 59. Independent expected results and oracle control

- Expected results must be derived independently from requirements, owner
  decisions, contracts, provider rules, standards, calculations, or known
  truth. Do not derive expected results only from existing code or current
  behaviour.
- Name the oracle/source of truth for each atomic test. Where code, live site,
  database, docs, and claims disagree, record the conflict as a finding or
  owner-decision item; do not pick silently.
- Money, tax, discount, quota, permission, tenant, date/time, and count tests
  need independently calculated expected values.
- Evidence: oracle source per test, calculation worksheets or provider records
  where relevant, conflict register, and owner decisions for true ambiguity.

## 60. Formal threat modelling and standards mapping

- Build a threat model covering assets, actors, trust boundaries, entry points,
  data flows, privileges, tenant boundaries, admin paths, integrations, AI/tool
  execution, supply chain, backups, logs, and recovery.
- Use structured abuse cases for spoofing, tampering, repudiation, information
  disclosure, denial of service, privilege escalation, fraud, and insider
  misuse where relevant.
- Map applicable standards and provider/legal requirements to individually
  verified requirements, units, atomic tests, evidence, and findings.
- Every material threat needs a control test, finding, blocked item, or explicit
  residual risk. Threat model changes after fixes require retest of affected
  boundaries.
- Evidence: threat model record, data-flow/boundary list, abuse-case atomic
  tests, standards mapping, and unresolved threats with owners.

## 61. Project-specific test expansion

- The universal checklist is the minimum, not the maximum. Expand tests from
  the actual project: domain rules, money flows, tenant model, integrations,
  devices, languages, regulations, provider quirks, historical bugs, support
  issues, logs, analytics anomalies, and owner decisions.
- Mine code branches, database statuses, feature flags, config options, admin
  settings, error logs, failed jobs, bounce/complaint events, refunds, support
  themes, and past findings for project-specific cases.
- Record why each added test area exists and which inventory units it covers.
  Absence of a universal-checklist trigger must be recorded as N/A with
  objective reason, not silently skipped.
- Evidence: project-specific expansion register linked to units, requirements,
  risks, atomic tests, and findings.

## 62. Isolated persistent machine-readable records

- Maintain persistent records in an isolated local audit workspace outside the
  project repo and outside every webroot, in both AUDIT_ONLY and
  AUDIT_FIX_REAUDIT modes. Never commit, deploy, publish, or publicly expose
  them without explicit owner authorization.
- Records include inventory, file/account/service registers, coverage ledger,
  atomic test ledger, evidence register, findings register, dependency map,
  traceability matrix, threat model, coverage reports, stage/task register,
  remediation history, gate analysis, and residual uncertainty.
- Use machine-readable formats where practical, such as JSON, CSV, YAML, or a
  local database, plus human-readable index. Records must reconcile with chat
  counts and be resumable by another AI/human without chat context.
- Records must not contain secret values, production/customer data, private
  messages, full payment data, or unnecessary personal data. Use synthetic or
  sanitized evidence and reference secret names/locations only.
- The concise chat report still shows the exact records location and record IDs
  in the Markdown summary with five information groups. Detailed records are not dumped into chat unless the
  owner asks.

## 63. Dependency-based regression and change impact

- Maintain a dependency map across units, code modules, APIs, database tables,
  jobs, templates, providers, feature flags, config, caches, search/vector
  indexes, and workflows.
- After any fix or change, retest the exact failing test, adjacent units,
  dependent units, cross-component workflows, state transitions, affected
  combinations, visual baselines, code-coverage impact, and regression tests
  for related past defects.
- If dependency mapping is incomplete, widen retest scope and disclose the
  uncertainty. Incomplete dependency knowledge cannot justify narrow retesting.
- New units, tests, requirements, providers, or config discovered during fixes
  must be added to inventory, ledger, traceability, threat model, and records
  before gate verdicts are updated.
- Evidence: dependency map version, change-impact list, retest atomic IDs,
  results on the new baseline, and unresolved impact uncertainty.

## 64. Genuinely independent verification and blind packet

- Require genuinely independent verification of inventory completeness, atomic
  test design, combination coverage, code coverage, traceability, threat model,
  evidence quality, findings, fixes, retests, and gate verdicts.
- Independence means the verifier did not create the inventory/findings/fixes
  being verified, does not rely solely on the original summary, and independently
  samples or re-executes evidence by risk. Critical areas need independent
  re-execution, not only document review.
- Blind Handoff Packet contains only project scope, baseline commit/URLs,
  environment description, owner constraints, and secure access references.
  Never include credential values, tokens, private keys, or production/customer
  data. It must not contain Pass 1 inventory, test cases, findings, evidence,
  or conclusions until the blind verifier records its own inventory, test
  expectations, and findings.
- Pass 2 uses independent discovery and exploratory/adversarial testing.
  Mechanically replaying Pass 1 identical scripts does not count as an
  independent clean pass.
- If genuine independence is unavailable, Gate A may be PASS only for executed
  coverage, the limitation appears in header and records, and Gate C may be at
  most CONDITIONALLY READY even if the owner accepts the limitation as residual
  risk. Never describe fresh-context/same-AI review as independent verification.
- Differences between original and independent verification become findings,
  false positives with proof, blocked items, or residual uncertainty. None may
  be ignored.

## 65. Objective completion gates - exact enums and rules

Report exactly these enums and no substitute verdict set:
- Gate A Audit Coverage Completion: PASS / INCOMPLETE / INSUFFICIENT EVIDENCE.
- Gate B Remediation Completion: PASS / IN PROGRESS / BLOCKED /
  N/A (AUDIT_ONLY).
- Gate C Production Readiness: READY / CONDITIONALLY READY / NOT READY /
  INSUFFICIENT EVIDENCE.

Critical-surface rule: if authoritative code, live rendered UI, database/data
store, authentication/billing, or production config is blocked and unverified,
Gate A must be INSUFFICIENT EVIDENCE and Gate C must be INSUFFICIENT EVIDENCE,
never PASS/READY/CONDITIONALLY READY, unless the owner explicitly redefines
scope to exclude that surface and the reduced scope is stated in header and
records.

Gate A PASS requires reconciled inventory, ledger rows equal inventory units,
Not Run = 0, unchecked required tests = 0, every N/A reasoned, every Blocked
resolved or explicitly owner-accepted as residual risk with owner/next action,
traceability/threat/combination/code-coverage/environment-parity coverage
reported, records reconciled, and residual uncertainty disclosed. Any
unaccepted Blocked required test makes Gate A INCOMPLETE, or INSUFFICIENT
EVIDENCE when a critical surface is blocked and unverified.

Gate B is N/A (AUDIT_ONLY) in audit-only mode. In fix mode it is IN PROGRESS
while authorized remediation is unfinished and BLOCKED when remediation cannot
proceed due to blocked access/decision/dependency. Gate B PASS requires every
P0-P3 launch-scope item Verified-Closed with retest evidence, dependency
regression complete, and regression protection added where technically
possible. Blocked, Owner Decision, Deferred, Accepted Risk, Open, Fixing, or
Fixed-Unverified launch-scope items prevent Gate B PASS.

Gate C READY requires Gate A PASS and the applicable remediation condition (see operating rules), no open Launch Blocker Yes
item, every Launch Blocker Conditional item verified closed, no blocked
critical test, no material environment-parity gap, backup/restore, rollback,
monitoring/alerts, support/operations, legal/privacy/payment/security duties,
and measurable acceptance criteria proven. Owner-accepted exceptions or
residual risks permit at most Gate C CONDITIONALLY READY with each condition
and risk named. Otherwise Gate C is NOT READY, or INSUFFICIENT EVIDENCE under
the critical-surface rule.

Zero unchecked tests alone is insufficient if tests failed, remain blocked,
were inadequately designed, used code-derived oracles, lacked bound evidence,
omitted combinations, or ran in a materially non-representative environment.

## 66. Continuous regression protection

- Convert every discovered defect into permanent regression protection where
  technically possible: automated unit/integration/end-to-end/contract/visual/
  property test preferred; otherwise a documented manual atomic test in the
  persistent ledger with execution trigger.
- Integrate regression tests into CI gates, pre-deploy checks, post-deploy
  smoke checks, scheduled checks, or manual release checklist with owner,
  according to risk.
- A regression test must fail on the defect or safely reintroduced fault where
  demonstrable, and pass on the fixed baseline. Flaky, skipped, or disabled
  regression tests do not count until repaired or replaced.
- Release process must block or explicitly warn/require owner approval when
  critical regression tests fail, are skipped, or were not run. Silent bypass
  is a finding.
- Evidence: regression test IDs linked to findings, CI/release gate config,
  fail-on-defect proof where safe, pass-on-fixed-baseline output, and exceptions
  with justification.

## 67. Production environment parity

- Compare audit/test/staging environments with production: code commit/build,
  runtime, dependencies, config names and non-secret values, feature flags,
  database schema/data shape, providers, DNS/TLS, cache/CDN, queues/jobs,
  storage, email/payment mode, monitoring, and access roles.
- Identify every material difference and which test results it invalidates or
  weakens. Material parity gaps prevent Gate C READY and must appear in
  residual uncertainty.
- Verify live version/commit actually serving each URL and how it was proved.
  Repo, staging, and live differences are findings or missing units until
  explained with evidence.
- Evidence: parity matrix, live build proof, config-name comparison with secrets
  redacted, provider mode proof, and invalidated/retested atomic test list.

## 68. Measurable acceptance criteria

- Establish measurable acceptance criteria before testing for performance,
  reliability, accessibility, security, money accuracy, email delivery, backup/
  restore time, recovery point, support response, capacity, cost, and launch
  readiness where requirements or owner decisions exist.
- Do not invent business thresholds without requirements or owner approval.
  Missing thresholds that affect launch decisions become owner-decision items
  or residual uncertainty.
- Each criterion needs metric, target, measurement method, environment, data
  shape, evidence artefact, and gate effect if missed.
- Evidence: acceptance-criteria register linked to requirements, atomic tests,
  measurements, findings, and Gate C analysis.

## 69. Coverage verification and N/A audit

- Verify the verification: inventory completeness, source reconciliation,
  scenario generation, atomic test design, execution, evidence binding,
  arithmetic, traceability, threat coverage, combination coverage, code
  coverage, environment parity, and gate calculations.
- Audit every N/A and exclusion rationale. Report N/A count and percentage by
  test type, excluded files/combinations/branches, and whether each exclusion
  is objective, verifiable, and still covered by provenance/integrity/config or
  substitute checks.
- Check for sampling where forbidden, broad category passes, code-only checks
  for rendered behaviour, UI-only checks for permission/data rules, happy-path
  bias, single-role/single-browser/single-tenant bias, stale baseline evidence,
  and deferred items hidden in stages.
- Evidence: coverage-verification report in records, recounts from raw ledgers,
  N/A/exclusion audit table, discrepancy list, and corrected gate verdicts if
  arithmetic or evidence fails.

## 70. Residual uncertainty and honest assurance

- Disclose remaining risks, untested combinations, unavailable tools/access,
  environment differences, independence limitations, weaker-evidence areas,
  blocked items, owner decisions, accepted risks, and assumptions.
- Residual uncertainty appears in persistent records and is summarized in the
  structured Markdown summary. Gate verdicts must reflect it under section 65.
- Absolute defect-absence claims are never permitted. Never promise bug-free,
  nothing left, or that no future auditor could find another issue.
- Assurance statements must name scope, baseline, environments, inventory,
  atomic tests, combinations, evidence, independence level, blocked items, and
  residual uncertainty.
- Evidence: residual-uncertainty register with owner, impact, next action, and
  gate effect for each item.

---

# Expansion Appendix - Sections 43-70

This appendix expands sections 43-70 only. It does not replace, soften, or
reorder them. Where wording appears to conflict, the canonical rules above and
in section 65 govern. Default mode is AUDIT_ONLY. AUDIT_FIX_REAUDIT applies
only to an owner-authorized task, batch with a stated batch size, or explicit
do-all instruction, and only within that allowance. Severity stays P0-P4, with
P4 only in POST-LAUNCH BACKLOG. Item types stay ISSUE-*, FEATURE-*, IMP-*, and
CLEANUP-*. Launch Blocker stays Yes, Conditional, or No. Atomic status stays
Pass, Fail, Blocked, Not Run, or N/A. HIGH is P0/P1, MEDIUM is P2, LOW is P3.
Chat output still uses the Markdown summary with five information groups, HIGH / MEDIUM / LOW, backlog, fewest
combined stages, then Stage 1 Task 1 as Broken item / Risk / Fix, then wait
for allowance unless batch size or do-all was explicitly given. Gate A is
PASS / INCOMPLETE / INSUFFICIENT EVIDENCE. Gate B is PASS / IN PROGRESS /
BLOCKED / N/A (AUDIT_ONLY). Gate C is READY / CONDITIONALLY READY / NOT READY /
INSUFFICIENT EVIDENCE. No score, merged commit, deploy, HTTP 200, or broad
category pass substitutes for a gate. Every evidence artefact below must name
its test type (T01-T20 where applicable), frozen baseline commit or build ID,
environment, timestamp, role or tenant where relevant, and artefact ID. Older
baseline evidence does not satisfy a post-change gate. File and line references
alone never prove runtime, rendered, permission, money, or provider behaviour.

### Expansion Section 43 - Finding, stage, and change lifecycle control

- Concrete units: each ISSUE-*, FEATURE-*, IMP-*, and CLEANUP-* item; each
  stage and task; each lifecycle transition; each fix commit or config change;
  each retest; each owner decision, deferral, and accepted-risk record; each
  count shown in chat, records, and stage lists.
- Cases: negative - close an item with no retest, close on a different
  baseline, duplicate the same defect under two IDs, move a P0-P3 item to
  backlog, or place a P4 item in a launch stage; boundary - first and last
  item in a stage, empty stage, stage with only Blocked items, item reopened
  after Verified-Closed; combination - severity change plus stage move plus
  Launch Blocker change in one update, fix that passes the exact retest but
  fails dependency regression, and batch allowance that covers Task 1 but not
  Task 2. In AUDIT_ONLY, no lifecycle move may imply a fix was made. In
  AUDIT_FIX_REAUDIT, work beyond the authorized task, batch size, or do-all
  scope is a new allowance question, not implied consent.
- Evidence required: findings register export reconciled to stage lists (T01
  source reconciliation for records, T19 exact regression retest for closure),
  lifecycle history with actor and timestamp, fix reference, retest artefact
  IDs bound to the new baseline, and arithmetic showing every P0-P3 item once
  in stages and every P4 item once in POST-LAUNCH BACKLOG.
- Common misses: Fixed-Unverified counted as done, Deferred or Accepted Risk
  hidden from counts, severity quietly lowered to clear a stage, new defect
  from a fix folded into the old item with no linked ID, and progress reports
  that omit untouched areas or blocked owners.
- Pass / Fail / Blocked: Pass only when counts reconcile exactly, each closure
  has exact retest plus dependency regression on the current baseline, and
  stage completion means every assigned P0-P3 item is Verified-Closed. Fail on
  any missing, duplicated, or misplaced item, or closure without retest.
  Blocked when closure depends on an owner decision, access, or provider state
  that is unavailable; Blocked, Owner Decision, Deferred, Accepted Risk, Open,
  Fixing, and Fixed-Unverified never count as remediated and prevent Gate B
  PASS for launch scope.

### Expansion Section 44 - Every file, account, service, and external surface

- Concrete units: every file and directory; generated, vendor, binary, asset,
  backup, log, upload, template, migration, seed, and test file classes; every
  domain, subdomain, DNS record, certificate, bucket, queue, webhook endpoint,
  OAuth app, analytics tag, payment, email, storage, monitoring, and backup
  provider; every account owner, renewal date, and recovery path, recorded by
  name only with no secret values.
- Cases: negative - request a private backup, log, config, or upload path
  directly; use a stale subdomain, wildcard DNS record, or orphan webhook;
  boundary - empty directories, symlinks, case-only filename differences,
  zero-byte files, expired or expiring certificates, files at webroot edge;
  combination - public file plus directory listing, vendor file plus known
  vulnerable version, unused integration plus live API key location, removed
  service still sending email or billing. Exclusion from line review still
  requires provenance, integrity, version, licence, config, and exposure proof.
- Evidence required: file register with total count reconciliation (T01),
  public exposure request and response for sensitive paths (T03-T07/T12 class
  functional, API, auth, and security evidence), DNS and certificate artefacts
  and provider settings with secrets redacted (T17), and account or service
  register bound to the audited baseline and date.
- Common misses: counting only tracked source files, ignoring uploads and
  backups, treating vendor code as automatically safe, listing a provider
  without owner or expiry, and forgetting test, staging, debug, and admin
  surfaces that remain reachable.
- Pass / Fail / Blocked: Pass only when 100 percent of files and external
  surfaces are classified or excluded by a verifiable class with substitute
  checks, and exposure tests deny private material. Fail on any unclassified
  file, reachable private surface, orphan live integration, or stale DNS that
  resolves to a controllable target. Blocked when provider or DNS access needed
  to verify ownership, expiry, or exposure is unavailable; an unverified
  critical surface follows the section 65 critical-surface rule for Gates A
  and C.

### Expansion Section 45 - Admin configurability and operations control

- Concrete units: every admin route, list, detail view, search, filter, sort,
  pagination control, bulk action, import, export, setting, toggle, price,
  plan, trial, limit, fee, tax, template, category, status, feature flag,
  user-management action, impersonation or support action, audit-log view, and
  destructive action, for every admin role.
- Cases: negative - lower role opens a higher-role route, direct API call
  bypasses a hidden button, export includes another tenant, reveal shows more
  than one record; boundary - search with zero, one, page-size, page-size plus
  one, and beyond-cap results, price or limit at zero, maximum, and invalid
  values; combination - changed price plus existing subscription plus checkout,
  disabled flag plus cached page, masked field plus audit log plus alert,
  trusted device plus expired session plus sensitive reveal. Promised owner
  controls that are hardcoded, or admin values contradicted by live claims, are
  typed findings, not notes.
- Evidence required: rendered admin screens per role (T02/T09/T10), denied and
  allowed request and response pairs (T03-T07/T12), database reconciliation of
  visible, API, and stored counts (T08), audit-log entries for reveal and
  destructive actions (T16), all on synthetic data with cleanup and bound to
  baseline, role, and tenant.
- Common misses: testing only the first page, only the top admin role, only
  visible buttons instead of direct requests, settings saved but not applied,
  and counts that match the UI because both read the same wrong query.
- Pass / Fail / Blocked: Pass only when every admin unit is traced, role
  boundaries deny by request not by hiding, configurable values take effect
  end to end, and counts reconcile across UI, API, and store. Fail on any
  privilege leak, unapplied setting, cap that hides records silently, or
  unlogged sensitive reveal. Blocked when a required admin role, 2FA path, or
  synthetic tenant cannot be obtained; do not substitute a lower role or a
  screenshot from another baseline.

### Expansion Section 46 - AI features, automation, RAG, and agent systems

- Concrete units: each model and provider, prompt and system instruction,
  retrieval index, embedding store, chunking rule, tool definition, agent loop,
  classifier, generator, automation trigger, feedback path, human-review queue,
  quota, cost cap, and kill switch.
- Cases: negative - prompt injection in user text, retrieved document, file
  name, and tool output; cross-tenant and revoked-record retrieval; tool call
  outside the actor permission; boundary - empty corpus, one document, stale
  index after delete or re-permission, maximum context, rate-limit and budget
  exhaustion; combination - injection plus tool execution plus money or
  permission change, provider outage plus retry plus duplicate action, cached
  answer plus changed ACL. AI output must not silently change money,
  permissions, records, or customer communications without required approval.
- Evidence required: synthetic prompts and documents with expected refusal or
  scoped answer (T20 adversarial), retrieval request and result sets proving
  ACL at retrieval time (T03-T07/T12 and T08), tool-call logs with actor and
  authorization decision, provider failure and quota records (T13 where a
  provider is involved), and human-review records, each bound to model,
  prompt version, index version, and baseline.
- Common misses: filtering after retrieval instead of in retrieval, deleted
  records still embedded, citations that do not support the claim, agent loops
  with no step, time, recursion, or budget limit, and cost abuse tested only
  at the UI layer.
- Pass / Fail / Blocked: Pass only when authorization holds in retrieval and
  tool execution, injection cannot exfiltrate or act, fallbacks are safe and
  visible, and loop, quota, and kill-switch limits stop work deterministically.
  Fail on any cross-tenant disclosure, unauthorized tool action, or unapproved
  consequential change. Blocked when provider, index, or tool logs needed to
  prove behaviour are unavailable; a chat transcript alone is not evidence.

### Expansion Section 47 - Analytics, product completeness, and commercial readiness

- Concrete units: each analytics event, funnel step, conversion, attribution
  field, consent state, retention rule, dashboard metric, promised feature,
  plan, limit, trial, fee, platform, integration, export, support promise,
  price, tax rule, refund, cancellation, invoice, dunning step, entitlement,
  legal page, and data export or deletion path.
- Cases: negative - event fires without consent, private data in event, URL,
  or tag, cancelled user keeps entitlement, refunded user keeps paid access;
  boundary - trial start, trial end, grace period, failed payment retry limit,
  plan limit at exact quota; combination - discount plus tax plus refund,
  upgrade plus proration plus entitlement, consent withdrawal plus retained
  analytics, claim on marketing page plus lower limit in product. Scores and
  recommendations never replace or soften Gate A, B, or C and never appear in
  the concise chat report.
- Evidence required: rendered claim beside product behaviour (T02/T09/T10 and
  T15 for crawl or index artefacts), event capture with consent state,
  checkout and provider records in test mode (T13), entitlement request and
  stored-state proof (T03-T07/T12 and T08), and legal or support flow artefacts
  bound to baseline and plan state.
- Common misses: dashboard totals accepted without database or provider
  reconciliation, trial and cancellation tested but not failed payment,
  pricing truth checked on one page only, and support promise with no working
  support route.
- Pass / Fail / Blocked: Pass only when every claim works as stated or is a
  typed FEATURE-*, IMP-*, or ISSUE-* item, money and entitlement states agree
  across UI, store, and provider, and analytics respect consent and privacy.
  Fail on any false claim, entitlement leak, private data in analytics, or
  broken refund or cancellation path. Blocked when provider test mode, tax, or
  legal inputs needed for a launch decision are unavailable; record the owner
  decision needed instead of inventing a threshold.

### Expansion Section 48 - Fraud, abuse, capacity, failure, and endurance testing

- Concrete units: signup, trial, coupon, referral, payment, chargeback, spam,
  scraping, credential stuffing, account takeover, upload, email and SMS
  sending, AI usage, report, import, export, queue, worker, cache, storage,
  database, provider quota, and cost meter.
- Cases: negative - repeat trial with varied identifiers, coupon reuse in
  parallel, credential stuffing pattern, upload abuse, email bombing trigger;
  boundary - quota at limit and limit plus one, largest tenant, largest file,
  deepest queue, disk pressure threshold; combination - provider outage plus
  webhook delay plus retry storm, slow database plus cache failure, worker
  death mid-job plus duplicate delivery, sustained load plus memory or
  connection growth. Disruptive tests run only in safe environments, or on
  production only with explicit approval for that exact test.
- Evidence required: measured load, timing, and concurrency output with exact
  command, config, counts, and exit code (T11), adversarial attempt and
  observed control result (T20), provider and webhook records (T13/T14),
  resource measurements over the endurance window, alert receipt, and recovery
  proof (T17), bound to environment shape and baseline.
- Common misses: short load burst presented as endurance, average latency
  hiding tail failure, abuse controls tested once instead of in parallel,
  recovery claimed without checking queued or duplicate side effects, and cost
  at scale omitted.
- Pass / Fail / Blocked: Pass only when abuse controls hold under repetition
  and parallelism, capacity meets measurable criteria in section 68, failure
  degrades gracefully, and resources return to baseline after load. Fail on
  quota bypass, double-spend, unbounded growth, lost or duplicated work, or
  missing alert. Blocked when a safe environment, load tool, or provider test
  mode is unavailable; never improvise a disruptive production test.

### Expansion Section 49 - Standards, research, and readiness scoring

- Concrete units: each applicable standard clause, provider rule, platform
  policy, privacy or anti-spam duty, tax or consumer rule, accessibility
  criterion, performance threshold, and vendor limit, with version and date
  accessed.
- Cases: negative - claim compliance from a standard name with no clause
  mapping, use a superseded version, apply a rule to the wrong jurisdiction or
  product surface; boundary - requirement that applies only above a size,
  revenue, data, or user threshold; combination - two standards in conflict,
  provider rule stricter than law, accessibility fix that breaks a security
  control. Show source conflicts explicitly and prefer primary sources. A high
  average score must not hide a Launch Blocker Yes item.
- Evidence required: source list with version and access date (T01), clause to
  unit to atomic test to evidence mapping, research notes for current limits,
  prices, policies, and deprecations, and scoring criteria with blocked and
  unverified handling where scoring is used in records only.
- Common misses: blog or forum treated as authority, undated research, scoring
  categories with no evidence, and legal or tax conclusions stated beyond the
  sources checked.
- Pass / Fail / Blocked: Pass only when each applicable requirement is mapped
  to executed tests or a typed finding, Blocked item, or residual uncertainty.
  Fail on unmapped applicable clauses or a score that contradicts Gate A, B, or
  C. Blocked when the authoritative source or owner legal input is unavailable;
  state the gap instead of guessing the requirement.

### Expansion Section 50 - Documentation and maintainability proof

- Concrete units: README, setup, architecture, deployment, rollback, backup
  and restore, incident, support, admin, user, API, contributor, licence,
  changelog, decision record, and runbook documents; each documented command,
  config name, job, integration, and account reference.
- Cases: negative - follow a stale command, restore from an undocumented
  backup, rotate access with no runbook; boundary - fresh maintainer with no
  chat history, first deploy, first rollback, first incident; combination -
  doc says one price, limit, or platform while code and live behaviour say
  another, undocumented job plus undocumented provider plus missing alert.
  Maintainability units include dead code, duplicate logic, oversized modules,
  unclear ownership, and missing tests around critical rules.
- Evidence required: doc to code and live spot checks (T01 and T02 where
  rendered), fresh setup or dry-run output with command and exit code (T18
  class tooling evidence where automated), link check results, runbook
  execution or tabletop record (T17 for restore and rollback), bound to the
  documented baseline.
- Common misses: docs for a different system left in place, secret values
  pasted into docs, backup described but never restore-tested, and ownership
  known only to one person.
- Pass / Fail / Blocked: Pass only when a new maintainer can run, test, deploy,
  roll back, restore, rotate access, and add a feature safely from documents
  plus records. Fail on wrong-system, stale, or unsafe instructions, or a
  critical undocumented job or account. Blocked when safe dry-run or restore
  proof cannot be performed; the gap stays visible in residual uncertainty.

### Expansion Section 51 - Atomic test coverage and evidence binding

- Concrete units: each unit by test-type cell decomposed into atomic tests with
  stable ID, unit IDs, requirement IDs, risk or finding link, objective,
  prerequisites, baseline and environment, role, tenant, plan, and state,
  inputs, reproducible steps, independent expected result, actual result,
  evidence artefact ID, status, tester, timestamp, and retest history.
- Cases: negative - broad label such as security tested offered as a test,
  expected result copied from current behaviour, evidence from an older
  baseline; boundary - zero required tests for a unit, all N/A for a critical
  unit, one test claiming many unrelated cells; combination - rendered UI
  claim supported only by file reference, permission claim supported only by
  screenshot, money claim with no provider or stored-state record. Inadequately
  designed tests are Not Run for gate purposes until redesigned and executed.
- Evidence required: binding by type - T02/T09/T10 rendered, DOM, screenshot,
  console, and network; T03-T07/T12 request, response, or live interaction plus
  stored state; T08 store query reconciled with UI and API; T01 source
  reconciliation; T11 measured load or timing; T13 provider, checkout, webhook,
  and entitlement; T14 received message and delivery record; T15 rendered page
  plus crawl or index artefact; T16 permission, export, deletion, and audit
  log; T17 monitoring, backup, restore, rollback, DNS, and TLS; T18 scanner,
  CI, and branch protection with command and exit code; T19 exact retest on the
  new baseline; T20 adversarial attempt and result. Automated runs record exact
  command, exit code, config or flags, and raw pass, fail, skip, and error
  counts.
- Common misses: arithmetic that does not reconcile, N/A counted as Pass,
  skipped tests hidden inside a green suite, and evidence artefacts with no
  baseline, environment, or timestamp.
- Pass / Fail / Blocked: Pass only when Required equals Pass plus Fail plus
  Blocked plus Not Run, total equals Required plus N/A, each Pass has bound
  evidence of the correct type, and Gate A arithmetic can be recounted from raw
  ledgers. Fail on misbound, stale, or missing evidence for a claimed Pass.
  Blocked tests stay Blocked with owner and next action; Not Run above zero
  prevents Gate A PASS.

### Expansion Section 52 - Combination testing and criticality

- Concrete units: each dimension and value - role, permission, account state,
  tenant, plan, trial, paid, expired, and cancelled state, browser, device, OS,
  viewport, language, RTL and LTR, feature flag, configuration, data state,
  record status, payment state, integration state, cache state, network
  condition, and environment - mapped to the units each dimension can affect.
- Cases: negative - expired plan plus admin role, other tenant plus valid ID,
  flag off plus cached entitled page; boundary - smallest and largest viewport,
  first and last plan state, empty and maximum data; combination - critical
  units require exhaustive relevant combinations unless impossible, unsafe, or
  explicitly owner-accepted as residual risk, while non-critical units require
  at least pairwise coverage and 3-way or higher where interaction is
  plausible, historically buggy, security-sensitive, money-sensitive, or
  state-dependent. Authentication, authorization, tenant isolation, money,
  billing, entitlements, PII, secrets, deletion, export, admin controls,
  webhooks, AI tool execution, and core launch workflows are mandatorily
  Critical and cannot be downgraded without explicit owner approval in records.
- Evidence required: dimension and value matrix, required and executed
  combination counts, combinatorial strength by area, excluded combinations
  with reasons, and atomic test IDs per executed combination, bound to baseline
  and environment (T03-T07/T12, T02/T09/T10, or T13 according to surface).
- Common misses: pairwise claimed with no matrix, criticality downgraded by
  convenience, browser or language tested on one page and assumed everywhere,
  and excluded combinations omitted from residual uncertainty.
- Pass / Fail / Blocked: Pass only when critical combinations are exhaustive
  or each exclusion is impossible, unsafe, or owner-accepted, and non-critical
  strength meets the rule above. Fail on any untested relevant critical
  combination presented as covered. Blocked when a role, plan state, device, or
  provider state needed for a combination is unavailable.

### Expansion Section 53 - Source-code execution coverage

- Concrete units: each first-party module and package; statement or line,
  branch, condition, and function or method coverage; each uncovered function,
  branch, exception handler, permission check, billing rule, state transition,
  job, webhook handler, migration, and business rule.
- Cases: negative - code loaded but never executed counted as covered, test
  that executes a branch with no assertion; boundary - zero-coverage module,
  100 percent line coverage with untested conditions, generated code mixed into
  first-party totals; combination - uncovered error path plus provider failure,
  uncovered permission branch plus lower role, dead code reachable only through
  a stale route. Dead or unreachable code must be proven unreachable or treated
  as a finding or removal candidate.
- Evidence required: coverage report with tool, version, configuration,
  exclusions, command, exit code, and baseline commit (T18), separated by unit,
  integration, end-to-end, manual, and production-like execution where tools
  permit, plus an uncovered-critical list linked to atomic tests or findings.
- Common misses: single overall percentage hiding a critical zero, exclusions
  with no justification, coverage from an older baseline, and percentage
  treated as correctness proof.
- Pass / Fail / Blocked: Pass only when coverage is measured on the audited
  baseline, exclusions are justified, and every uncovered critical branch is an
  atomic test, finding, Blocked item, or justified exclusion. Fail on unlisted
  uncovered critical logic or inflated totals. Blocked when the coverage tool
  cannot run on the real code path; report the limitation and its gate effect.

### Expansion Section 54 - Advanced testing methodologies

- Concrete units and triggers: mutation for critical rules and weak assertions;
  property-based tests for invariants, calculations, parsers, permissions, and
  state rules; fuzzing for inputs, files, APIs, imports, webhooks, and parsers;
  contract tests for APIs, events, webhooks, providers, and consumers;
  model-based tests for workflows and state machines; differential tests
  against an independent oracle, old and new implementation, provider records,
  or database truth; visual regression across states and viewports; fault
  injection and chaos in safe environments for dependencies, queues, cache,
  storage, network, clock, and providers; parallel race and TOCTOU bursts for
  double-spend, coupon reuse, oversell, quota bypass, and duplicate submit;
  endurance for memory, connections, file descriptors, caches, backpressure,
  and circuit breakers; encoding, collation, and calendar tests for 4-byte
  Unicode, normalization, homoglyph spoofing, locale case-folding, RTL, DST,
  month-end, leap dates, timezone, and clock skew.
- Cases: negative - mutated permission or money rule still passes the suite,
  fuzz input crashes a parser or stores unsafe content, contract drift breaks
  a consumer silently; boundary - property at zero, maximum, and overflow,
  leap day, DST transition, month-end renewal; combination - race plus retry
  plus webhook replay, visual change plus RTL plus small viewport, clock skew
  plus token expiry plus billing renewal.
- Evidence required: method, target units, tool, config, command, exit code,
  seed or generated-case reference, failures found, minimized reproducer, and
  links to atomic tests and findings (T11, T18, T19, or T20 by method; T02 for
  visual regression artefacts), bound to baseline and environment.
- Common misses: method named but not run, fuzzing with no corpus or seed,
  mutation score with surviving critical mutants unexplained, and chaos run
  where recovery side effects were never checked.
- Pass / Fail / Blocked: Pass only when each triggered method was executed or
  recorded Blocked or N/A with an audited reason, and failures became typed
  items with reproducers. Fail on surviving critical mutants, unhandled fuzz
  crashes, or contract breaks presented as passes. Blocked when tooling or a
  safe environment is unavailable; applicability may not be silently skipped.

### Expansion Section 55 - Automated test quality and suppression audit

- Concrete units: each existing test, fixture, factory, seed, mock, CI gate,
  required check, skip, quarantine, and retry rule; each compiler, linter,
  typechecker, and scanner suppression, including ts-ignore style comments,
  eslint-disable, nosec, noqa, type ignore, scanner ignore files, relaxed
  strict flags, and package audit overrides.
- Cases: negative - reintroduce the defect safely and the test still passes,
  mock returns success for a failing provider, assertion checks only status
  200 on a money flow; boundary - test passes alone but fails in suite order,
  time or network dependence at midnight or provider delay; combination -
  suppression plus critical rule plus no expiry, skipped test plus required CI
  check plus silent bypass. Each suppression needs scope, reason, owner, expiry
  or review trigger, and linked risk or finding where relevant.
- Evidence required: test inventory with skip and flaky counts, CI configuration
  and required-check output with command and exit code (T18), mutation or
  fault-seeding result where safe (T19/T20 class), and a suppression register
  bound to baseline.
- Common misses: green CI with quarantined critical tests, over-mocking that
  removes the behaviour under test, hardcoded expected success, and suppressions
  copied forward with no owner.
- Pass / Fail / Blocked: Pass only when critical tests fail on the defect and
  pass on the fixed baseline, isolation and cleanup hold, failures block
  release, and suppressions are justified and scoped. Fail on pass-when-broken
  tests, unjustified suppressions, or silent CI bypass. Blocked when defect
  reintroduction cannot be done safely; use mutation or a documented manual
  atomic test instead and record the substitution.

### Expansion Section 56 - Requirements traceability

- Concrete units: each requirement, owner decision, claim, feature, workflow,
  code unit, interface, database structure, integration, atomic test, finding,
  stage item, and gate input.
- Cases: negative - claim with no test, test with no unit, code with no
  requirement, finding with no affected requirement; boundary - requirement
  split across two plans or tenants, owner decision superseding an earlier
  requirement; combination - marketing claim plus code limit plus provider rule
  in conflict, requirement changed after tests were designed. Conflicts are
  findings or owner-decision items, never silently resolved by picking the
  convenient source. Part 4 authority applies: owner format and allowance govern
  execution order, and records stay outside repo and webroot.
- Evidence required: traceability matrix in persistent records (T01) with
  reconciliation counts for requirements total, tested, Blocked, N/A, orphaned,
  and contradicted, each row bound to baseline and artefact IDs.
- Common misses: traceability built from headings instead of units, orphan
  tests counted as coverage, and superseded decisions still driving expected
  results.
- Pass / Fail / Blocked: Pass only when every requirement or claim has an atomic
  test or a Blocked or N/A reason, and every finding traces to units and tests.
  Fail on orphan or contradicted items left unexplained. Blocked when the
  authoritative requirement or owner decision is unavailable or ambiguous.

### Expansion Section 57 - Cross-component and end-to-end workflow testing

- Concrete units: each complete workflow across UI, API, database, jobs,
  queues, email, SMS, push, payments, providers, admin, notifications, reports,
  exports, and recovery paths, including each handoff between components.
- Cases: negative - provider succeeds but entitlement fails, email sent for a
  rolled-back order, admin intervention desynchronizes counts; boundary -
  session expiry mid-workflow, tenant switch mid-workflow, webhook arriving
  before the creating request completes; combination - duplicate submit plus
  webhook replay plus retry, partial failure plus refund plus notification,
  stale cache plus changed plan. Cover happy path, denial, expiry,
  cancellation, refund, retry, duplicate, partial failure, provider delay, and
  recovery where relevant.
- Evidence required: end-to-end atomic tests with role, state, and data shape,
  request and response, stored-state queries (T08), provider records (T13),
  received messages (T14), rendered result (T02), logs and audit trail (T16),
  and cleanup proof, all bound to one baseline and one workflow instance.
- Common misses: component passes presented as workflow proof, notification
  checked in a queue instead of received, and money state checked in UI only.
- Pass / Fail / Blocked: Pass only when visible, stored, provider, log, audit,
  notification, count, and money or entitlement results agree. Fail on any
  disagreement or lost or duplicated side effect. Blocked when a provider,
  inbox, or job path needed for the workflow cannot be exercised safely.

### Expansion Section 58 - Complete state-transition testing

- Concrete units: each stateful entity, state, allowed transition, forbidden
  transition, trigger, actor and role, guard, side effect, notification, money
  effect, audit log entry, and recovery path.
- Cases: negative - direct API attempt bypasses a UI-only rule, terminal state
  transitions again, deleted or cancelled record resurrects; boundary - expiry
  at the exact deadline, stale-version update, double approval and double
  refund; combination - concurrent transitions, out-of-order webhooks,
  interrupted transition plus retry, restore plus replayed event. Test valid,
  invalid, interrupted, repeated, concurrent, out-of-order, expired, cancelled,
  restored, and unexpected sequences.
- Evidence required: state-transition matrix or diagram (T01), atomic test per
  transition class, denied transition request and response (T03-T07/T12),
  stored-state proof after each attempt (T08), and audit-log proof (T16), bound
  to baseline, actor, and record version.
- Common misses: only happy-path transitions tested, guards enforced in UI but
  not API, and side effects checked once instead of per transition.
- Pass / Fail / Blocked: Pass only when allowed transitions succeed with correct
  side effects and forbidden transitions are denied with state unchanged. Fail
  on any bypass, resurrection, double money effect, or missing audit entry.
  Blocked when a state cannot be reached safely with synthetic data; record the
  missing setup instead of marking N/A by convenience.

### Expansion Section 59 - Independent expected results and oracle control

- Concrete units: each atomic test oracle, requirement source, owner decision,
  contract, provider rule, standard clause, calculation, and known-truth data
  set used to derive an expected result.
- Cases: negative - expected result copied from existing code or current live
  behaviour, snapshot updated to match a defect; boundary - money rounding at
  half units, tax at threshold, quota at exact limit, date at DST or leap
  boundary; combination - code, live site, database, docs, and claims disagree
  on the same value. Money, tax, discount, quota, permission, tenant, date and
  time, and count tests need independently calculated expected values.
- Evidence required: named oracle per test (T01), calculation worksheet or
  provider record where relevant (T13), conflict register, and owner decision
  for true ambiguity, bound to the baseline the oracle describes.
- Common misses: oracle chosen after seeing actual output, provider sandbox
  behaviour assumed equal to production rules, and conflicts resolved silently.
- Pass / Fail / Blocked: Pass only when expected results are derived before or
  independently of actual results from an authoritative source. Fail on
  code-derived oracles for critical rules. Blocked when no authoritative source
  exists; raise an owner-decision item and keep affected tests Blocked or Not
  Run, never Pass by assumption.

### Expansion Section 60 - Formal threat modelling and standards mapping

- Concrete units: each asset, actor, trust boundary, entry point, data flow,
  privilege, tenant boundary, admin path, integration, AI or tool execution
  path, supply-chain component, backup, log, and recovery path; each abuse case
  for spoofing, tampering, repudiation, information disclosure, denial of
  service, privilege escalation, fraud, and insider misuse.
- Cases: negative - unauthenticated entry point reaches a privileged flow,
  tenant boundary crossed through search, export, cache, or AI retrieval;
  boundary - expired credential, revoked integration, restored backup with old
  permissions; combination - insider admin access plus masked-data reveal plus
  weak logging, supply-chain update plus unreviewed permission change. Map
  standards to individually verified requirements, units, tests, evidence, and
  findings; a standard name alone is not a pass.
- Evidence required: threat model record and data-flow or boundary list (T01),
  abuse-case atomic tests with recorded attempts (T20 and T03-T07/T12),
  standards mapping, and unresolved threats with owners, updated and retested
  after fixes that move a boundary.
- Common misses: threat model drawn once and never updated, admin and insider
  paths omitted, backups and logs treated as outside the model, and residual
  threats with no owner.
- Pass / Fail / Blocked: Pass only when every material threat has a control
  test, finding, Blocked item, or explicit residual risk. Fail on an unmodelled
  entry point or boundary found during testing. Blocked when architecture,
  provider, or access information needed to model a boundary is unavailable;
  reflect the gap in Gates A and C under section 65.

### Expansion Section 61 - Project-specific test expansion

- Concrete units: domain rules, money flows, tenant model, integrations,
  devices, languages, regulations, provider quirks, historical bugs, support
  themes, error logs, failed jobs, bounce and complaint events, refunds,
  analytics anomalies, feature flags, config options, admin settings, database
  statuses, code branches, and owner decisions specific to the project.
- Cases: negative - historical defect reintroduced by a new code path, provider
  quirk breaks an otherwise valid flow; boundary - largest real tenant shape,
  rarest language or RTL surface, oldest supported device; combination -
  support theme plus log anomaly plus missing atomic test. The universal
  checklist is the minimum, not the maximum. Absence of a checklist trigger is
  recorded as N/A with an objective reason, not silently skipped.
- Evidence required: project-specific expansion register (T01) stating why each
  added area exists, which units it covers, and its atomic tests or findings,
  with evidence bound by surface type and baseline.
- Common misses: generic checklist copied with no project mining, logs and
  support history ignored, and provider quirks discovered only after launch.
- Pass / Fail / Blocked: Pass only when project-specific risks are mined from
  code, data, logs, and history and converted into tests, findings, or reasoned
  N/A entries. Fail on known historical or domain risk left untested without a
  record. Blocked when logs, history, or provider behaviour needed for mining
  are unavailable.

### Expansion Section 62 - Isolated persistent machine-readable records

- Concrete units: inventory, file, account, and service registers, coverage
  ledger, atomic test ledger, evidence register, findings register, dependency
  map, traceability matrix, threat model, coverage reports, stage and task
  register, remediation history, gate analysis, and residual uncertainty
  register, in machine-readable form plus a human-readable index.
- Cases: negative - records committed to the repo, deployed, or placed in a
  webroot; secret value or production or customer data pasted into evidence;
  boundary - records resumable by another AI or human with no chat context,
  counts reconciled after a mode change from AUDIT_ONLY to authorized
  AUDIT_FIX_REAUDIT; combination - chat count, ledger count, and stage count
  disagree, blind packet drawn from records leaks findings. Part 4 rules apply:
  never commit, deploy, publish, or publicly expose records without explicit
  owner authorization, and use synthetic or sanitized evidence with secret
  names and locations only.
- Evidence required: records location and record IDs in the Markdown summary with five information groups,
  format and schema note, reconciliation output across registers (T01), and
  access or exposure check for the records location (T03-T07/T12 where a URL
  could reach it), bound to baseline and mode.
- Common misses: detailed records dumped into chat unasked, prose-only records
  that cannot be recounted, and private data retained because redaction was
  skipped.
- Pass / Fail / Blocked: Pass only when records are isolated, machine-readable,
  reconciled with chat, resumable without chat, and free of secret values and
  production or customer data. Fail on exposure, leakage, or irreconcilable
  counts. Blocked when no isolated local workspace is available; do not fall
  back to repo or webroot storage.

### Expansion Section 63 - Dependency-based regression and change impact

- Concrete units: each dependency edge across units, code modules, APIs,
  database tables, jobs, templates, providers, feature flags, config, caches,
  search and vector indexes, and workflows; each fix or change and its impact
  list.
- Cases: negative - fix passes its exact retest but breaks a dependent report,
  export, or index; boundary - change to a shared helper, schema, or template
  used by every tenant; combination - config change plus cache plus stale
  index, migration plus job plus webhook handler. New units, tests,
  requirements, providers, or config discovered during fixes enter inventory,
  ledger, traceability, threat model, and records before gate verdicts update.
  Incomplete dependency knowledge widens retest scope; it never justifies narrow
  retesting.
- Evidence required: dependency map version, change-impact list, exact retest
  and adjacent, dependent, workflow, state-transition, combination, and visual
  retest IDs with results on the new baseline (T19 plus the surface test type),
  and unresolved impact uncertainty.
- Common misses: retesting only the changed file, forgetting caches and
  indexes, and updating gates before new units are inventoried.
- Pass / Fail / Blocked: Pass only when exact, adjacent, dependent, and
  past-defect regression tests pass on the new baseline. Fail on any dependent
  regression or uninventoried new unit. Blocked when impact cannot be bounded;
  disclose the uncertainty and keep Gate B from PASS for affected launch scope.

### Expansion Section 64 - Genuinely independent verification and blind packet

- Concrete units: inventory completeness, atomic test design, combination
  coverage, code coverage, traceability, threat model, evidence quality,
  findings, fixes, retests, and gate verdicts, each subject to independent
  verification by risk.
- Cases: negative - verifier replays Pass 1 scripts mechanically, blind packet
  contains Pass 1 findings or conclusions, packet contains credential values or
  production or customer data; boundary - verifier samples only low-risk areas,
  critical area reviewed on paper with no re-execution; combination - same-AI
  fresh-context review described as independent, differences between passes
  ignored. The blind packet contains only project scope, baseline commit or
  URLs, environment description, owner constraints, and secure access
  references, until the verifier records its own inventory, expectations, and
  findings. Pass 2 uses independent discovery and exploratory or adversarial
  testing.
- Evidence required: blind packet manifest, verifier independence statement,
  independently sampled or re-executed artefact IDs bound to baseline (surface
  test type per check, T19 for retests, T20 for adversarial work), and a
  difference register resolving each gap as finding, false positive with proof,
  Blocked item, or residual uncertainty.
- Common misses: independence claimed from a new chat alone, summary trusted
  instead of evidence, and critical areas excluded from re-execution.
- Pass / Fail / Blocked: Pass only when the verifier did not create what it
  verifies, critical areas were independently re-executed, and differences are
  resolved on the record. Fail on leaked conclusions, leaked secrets, or ignored
  differences. Blocked when genuine independence is unavailable; then Gate A may
  be PASS only for executed coverage, the limitation appears in header and
  records, and Gate C is at most CONDITIONALLY READY even if the owner accepts
  the limitation as residual risk.

### Expansion Section 65 - Objective completion gates - exact enums and rules

- Concrete units: Gate A Audit Coverage Completion, Gate B Remediation
  Completion, and Gate C Production Readiness, each computed from inventory,
  ledger arithmetic, findings by severity and Launch Blocker value, lifecycle
  states, blocked items, parity, acceptance criteria, and residual uncertainty.
  Exact enums only: Gate A PASS / INCOMPLETE / INSUFFICIENT EVIDENCE; Gate B
  PASS / IN PROGRESS / BLOCKED / N/A (AUDIT_ONLY); Gate C READY /
  CONDITIONALLY READY / NOT READY / INSUFFICIENT EVIDENCE.
- Cases: negative - READY claimed with an open Launch Blocker Yes item,
  CONDITIONALLY READY used to hide an unaccepted blocker, Gate B PASS with a
  Fixed-Unverified item; boundary - zero unchecked tests but failed, blocked,
  inadequately designed, code-oracle, weakly evidenced, combination-omitting,
  or non-representative-environment tests; combination - critical surface
  blocked plus owner-accepted residual risk, AUDIT_ONLY report followed by one
  authorized task converting only that task to AUDIT_FIX_REAUDIT with mode,
  baseline, records, and Gate B updated from N/A (AUDIT_ONLY) to IN PROGRESS
  before changes. A P0 needing immediate containment is alerted at once, with
  only explicitly preauthorized containment taken; otherwise wait for allowance.
- Evidence required: gate analysis in records recounting raw ledgers (T01),
  blocker and lifecycle lists, parity and acceptance artefacts (T17 and surface
  types), and residual uncertainty register, all bound to the frozen baseline.
  Critical-surface rule: if authoritative code, live rendered UI, database or
  data store, authentication or billing, or production config is blocked and
  unverified, Gate A and Gate C are INSUFFICIENT EVIDENCE, never PASS, READY, or
  CONDITIONALLY READY, unless the owner explicitly redefines scope to exclude
  that surface and the reduced scope is stated in header and records.
- Common misses: substitute verdict words, scores or stage completion treated
  as gates, merged or deployed code treated as verified, and HTTP 200 treated
  as readiness.
- Pass / Fail / Blocked: Gate A PASS requires reconciled inventory, ledger rows
  equal to inventory units, Not Run equals 0, unchecked required tests equals 0,
  every N/A reasoned, every Blocked resolved or explicitly owner-accepted as
  residual risk with owner and next action, and traceability, threat,
  combination, code-coverage, and parity coverage reported. Any unaccepted
  Blocked required test makes Gate A INCOMPLETE, or INSUFFICIENT EVIDENCE under
  the critical-surface rule. Gate B PASS requires every P0-P3 launch-scope item
  Verified-Closed with retest evidence, dependency regression complete, and
  regression protection added where technically possible. Gate C READY requires
  Gate A PASS and the applicable remediation condition (see operating rules), no open Launch Blocker Yes, every Conditional
  blocker verified closed, no blocked critical test, no material parity gap,
  and backup, restore, rollback, monitoring, alerts, support, operations,
  legal, privacy, payment, security, and measurable acceptance duties proven.
  Owner-accepted exceptions permit at most CONDITIONALLY READY with each
  condition and risk named; otherwise NOT READY, or INSUFFICIENT EVIDENCE under
  the critical-surface rule.

### Expansion Section 66 - Continuous regression protection

- Concrete units: each discovered defect and its regression test, CI gate,
  pre-deploy check, post-deploy smoke check, scheduled check, or manual release
  checklist entry with owner and execution trigger.
- Cases: negative - regression test skipped, disabled, or flaky while release
  proceeds silently; boundary - defect that cannot be automated and needs a
  documented manual atomic test; combination - critical regression failure plus
  owner override with no record, visual regression plus intentional design
  change with no baseline approval. A regression test must fail on the defect or
  safely reintroduced fault where demonstrable and pass on the fixed baseline.
- Evidence required: regression test IDs linked to findings, CI or release gate
  configuration and output with command and exit code (T18), fail-on-defect
  proof where safe and pass-on-fixed-baseline output (T19), and exceptions with
  justification, bound to baseline.
- Common misses: fix shipped with no protection, protection added but not wired
  into any gate, and manual checklist with no owner or trigger.
- Pass / Fail / Blocked: Pass only when every defect has permanent protection
  where technically possible and critical failures block release or require
  explicit owner approval. Fail on silent bypass or unprotected critical defect.
  Blocked when automation is impossible and no manual atomic test with trigger
  exists yet; record the exception instead of claiming protection.

### Expansion Section 67 - Production environment parity

- Concrete units: code commit or build, runtime, dependencies, config names
  and non-secret values, feature flags, database schema and data shape,
  providers and provider mode, DNS and TLS, cache and CDN, queues and jobs,
  storage, email and payment mode, monitoring, and access roles, compared
  between audit, test, staging, and production.
- Cases: negative - staging passes on a different commit, test provider mode
  hides a live-mode failure, cache or CDN serves stale assets after deploy;
  boundary - schema migrated in one environment only, flag on in test and off
  in production; combination - parity gap plus money, permission, or rendered
  result that the gap invalidates. Verify the live version or commit actually
  serving each URL and how it was proved; repo, staging, and live differences
  are findings or missing units until explained.
- Evidence required: parity matrix (T01), live build proof, config-name
  comparison with secrets redacted, provider mode proof (T13/T14 by surface),
  DNS and TLS artefacts (T17), rendered live checks (T02/T09/T10), and a list
  of invalidated or retested atomic tests, bound to each environment baseline.
- Common misses: parity asserted from deploy logs alone, data shape differences
  ignored, and monitoring present in production but absent where tests ran.
- Pass / Fail / Blocked: Pass only when material differences are listed with
  the results they weaken and affected tests are retested representatively.
  Fail on unexplained live versus repo difference. Blocked when production
  config, build, or provider mode cannot be verified; material parity gaps
  prevent Gate C READY and appear in residual uncertainty.

### Expansion Section 68 - Measurable acceptance criteria

- Concrete units: each criterion for performance, reliability, accessibility,
  security, money accuracy, email delivery, backup and restore time, recovery
  point, support response, capacity, cost, and launch readiness, with metric,
  target, measurement method, environment, data shape, evidence artefact, and
  gate effect if missed.
- Cases: negative - target invented without requirement or owner approval,
  average used where a percentile or maximum was required; boundary - criterion
  met exactly at target, met on small data but not production shape;
  combination - performance target met by disabling a security or accessibility
  control, cost target met by dropping backup or monitoring. Missing thresholds
  that affect launch decisions become owner-decision items or residual
  uncertainty, not silent assumptions.
- Evidence required: acceptance-criteria register linked to requirements,
  atomic tests, measurements, findings, and Gate C analysis, with measured
  output by surface type (T11 for performance and capacity, T14 for delivery,
  T17 for restore and recovery, T02/T09/T10 for accessibility rendering), bound
  to baseline, environment, and data shape.
- Common misses: criteria written after testing to match results, unmeasured
  criteria marked Pass, and gate effect left unstated.
- Pass / Fail / Blocked: Pass only when each launch-relevant criterion is
  measured by its stated method and meets its target, or is a typed finding.
  Fail on a missed target presented as acceptable without owner acceptance.
  Blocked when the target or measurement environment is unavailable.

### Expansion Section 69 - Coverage verification and N/A audit

- Concrete units: inventory completeness, source reconciliation, scenario
  generation, atomic test design, execution, evidence binding, arithmetic,
  traceability, threat coverage, combination coverage, code coverage,
  environment parity, gate calculations, and every N/A or exclusion rationale.
- Cases: negative - sampling where exhaustive coverage is required, broad
  category pass, code-only check for rendered behaviour, UI-only check for a
  permission or data rule; boundary - N/A rate concentrated in one test type,
  exclusion that removes the only critical branch; combination - happy-path
  bias plus single-role, single-browser, or single-tenant bias plus stale
  baseline evidence, deferred items hidden inside stages. Report N/A count and
  percentage by test type and whether each exclusion is objective, verifiable,
  and still covered by provenance, integrity, config, or substitute checks.
- Evidence required: coverage-verification report in records with recounts from
  raw ledgers (T01), N/A and exclusion audit table, discrepancy list, and
  corrected gate verdicts where arithmetic or evidence fails, bound to baseline.
- Common misses: verification that trusts summary counts, N/A accepted without
  reason, and discrepancies noted but gates left unchanged.
- Pass / Fail / Blocked: Pass only when recounts match, exclusions are audited,
  and bias checks find no forbidden sampling or misbound evidence. Fail on
  arithmetic mismatch, unjustified N/A, or hidden deferred work. Blocked when
  raw ledgers or evidence needed for recount are unavailable; gates depending on
  them cannot be PASS or READY.

### Expansion Section 70 - Residual uncertainty and honest assurance

- Concrete units: each remaining risk, untested combination, unavailable tool
  or access path, environment difference, independence limitation,
  weaker-evidence area, Blocked item, owner decision, accepted risk, and
  assumption, with owner, impact, next action, and gate effect.
- Cases: negative - absolute defect-absence claim, bug-free or nothing-left
  wording, promise that no future auditor could find another issue; boundary -
  uncertainty small in count but critical in surface, accepted risk with no
  expiry or review trigger; combination - independence limitation plus parity
  gap plus blocked critical test, each softening assurance together. Residual
  uncertainty appears in persistent records and is summarized in the structured Markdown summary, and gate verdicts reflect it under section 65. Part 4 authority
  still governs output: Markdown summary with five information groups, HIGH / MEDIUM / LOW, POST-LAUNCH
  BACKLOG, fewest stages, Stage 1 Task 1 Broken item / Risk / Fix, then wait
  for allowance unless batch size or do-all was explicitly authorized.
- Evidence required: residual-uncertainty register (T01) linked to atomic
  tests, findings, parity, independence, and gate analysis, plus an assurance
  statement naming scope, baseline, environments, inventory, atomic tests,
  combinations, evidence, independence level, Blocked items, and residual
  uncertainty.
- Common misses: uncertainty buried in records but absent from the header,
  accepted risks with no owner, and assurance stronger than the evidence bound
  to the baseline.
- Pass / Fail / Blocked: Pass only when uncertainty is disclosed, owned, and
  reflected in Gates A, B, and C with exact enums. Fail on any absolute
  defect-absence claim or undisclosed material limitation. Blocked items remain
  Blocked with next action; they are never converted to assurance by wording.
