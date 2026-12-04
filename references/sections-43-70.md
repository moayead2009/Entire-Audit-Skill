# Entire Audit Sections 43-70

These sections are mandatory. They strengthen the inventory, coverage ledger,
atomic tests, evidence, findings, stages, and gates. They do not replace the
owner output format: 5-line header, HIGH / MEDIUM / LOW typed items,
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
  Scores never replace Gate A/B/C and never appear in concise chat.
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
  5-line header, HIGH / MEDIUM / LOW, POST-LAUNCH BACKLOG, fewest stages,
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
  in the 5-line header. Detailed records are not dumped into chat unless the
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

Gate C READY requires Gate A PASS and Gate B PASS, no open Launch Blocker Yes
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
  5-line chat header. Gate verdicts must reflect it under section 65.
- Absolute defect-absence claims are never permitted. Never promise bug-free,
  nothing left, or that no future auditor could find another issue.
- Assurance statements must name scope, baseline, environments, inventory,
  atomic tests, combinations, evidence, independence level, blocked items, and
  residual uncertainty.
- Evidence: residual-uncertainty register with owner, impact, next action, and
  gate effect for each item.
