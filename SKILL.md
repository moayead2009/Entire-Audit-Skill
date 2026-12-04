# Entire Audit

## Mandatory references

Before starting any entire audit, read both reference files in full and apply every applicable section:

- `references/sections-01-42.md` - Part 1 controls (sections 0-11) and Part 2 domain audit (sections 1-42).
- `references/sections-43-70.md` - Part 3 extra domains (43-50), Part 4 conflict and gate rules, and Part 5 atomic verification (51-70).

Do not substitute this summary for the references. If a reference file is missing or unreadable, stop and report that instead of claiming an entire audit.

## Start and authority

- Start immediately when the user asks for an entire audit. Discover the project, URLs, repo, roles, rules, baseline, and constraints yourself. Ask nothing the records can answer.

- Use AUDIT_ONLY by default. Make no code, database, DNS, config, permission, server, payment, email, merge, deploy, or publish change in AUDIT_ONLY.

- Convert only an owner-authorized task, batch, stated batch size, or do all instruction to AUDIT_FIX_REAUDIT. Update mode, baseline, records, and Gate B before changing anything.

- Respect project boundaries the user already set, including held root moves, live payments, mass email, and owner-decision items. Mark those Blocked or Owner Decision. Never count them done.

- Keep records in an isolated local workspace outside the repo and webroot. Never commit, deploy, publish, or expose records, secrets, credential values, or private customer data.

## Execution mandate: do every applicable test, do not ask again

- Asking for an entire audit is approval to run every applicable audit test in this skill. Do not ask the owner to approve, allow, or say "do it" again for any test already required here.
- This pre-approval covers, inside audit scope: reading code, database, server, logs, and config names; rendered desktop/mobile/zoom checks; synthetic accounts and synthetic data; rendered login and role checks; test-mode payments and webhooks; test emails to the owner or approved test inboxes; isolated backup restore; alert tests; adversarial checks on synthetic data; and cleanup back to baseline counts.
- Use every access already available before calling anything Blocked: repo, server, database, browser, saved logins through their approved flow, provider test modes, logs, and records. "Not tried", "safe read-only only", "no synthetic test attempted", and "waiting for owner to say do it" are not Blocked reasons.
- If one route fails, try the next real route: another browser, API, CLI, direct database read, provider dashboard, isolated copy, or synthetic equivalent. Record each attempt and result.
- Blocked is a last resort only, after exhausting available access and alternatives. Every Blocked item must name the exact external blocker, attempts made, evidence, owner, and next action. Owner-decision items and boundaries the owner already set (held root move, live payments, mass email, real customer contact) stay Blocked or Owner Decision; never break them to finish a test.
- Do not stop early, do not finish with Not Run items, and do not report done while resolvable Blocked items remain. Keep working until every applicable test is Pass, Fail, N/A with reason, or truly Blocked under the rule above.
- This mandate is for audit tests only. Fixes still need owner allowance: a task, a batch, a stated batch size, or "do all".

## Inventory and coverage

- Freeze the baseline first. Record live and repo commit or version, URLs, environment, date, mode, and whether live matches repo.

- Build a reconciled inventory from independent sources. Cover every route, page, form, API, role, file, job, webhook, email flow, payment flow, admin surface, integration, service, container, DNS and TLS item, backup, alert, and claim the project actually has.

- Build a unit by test-type coverage ledger. Use atomic statuses Pass, Fail, Blocked, Not Run, and N/A with a reason for every N/A.

- Reconcile the ledger arithmetic. Required atomic tests equal Pass plus Fail plus Blocked plus Not Run. Total atomic tests equal required plus N/A. Gate A PASS needs Not Run zero and unchecked required tests zero.

- Bind evidence to the frozen baseline and the test type. File or line evidence alone never proves a runtime, money, email, privacy, operations, supply-chain, regression, or adversarial test.

- Apply a pre-execution safety gate before running any project test, build, or script. If isolation from live databases, live credentials, and outbound customer, payment, or email endpoints cannot be proven, mark execution Blocked and do not run it.

- Use synthetic data only for live checks. Clean it up and verify counts return to baseline. Read private data in aggregate only unless the user explicitly needs a named staff identity.

## What to test

- Test rendered desktop, mobile, small mobile, and zoom views. Check layout, overflow, tap targets, labels, focus, contrast, copy, counts, prices, and every public claim against code and data.

- Test authentication, authorization, roles, claim and reset flows, sessions, rate limits, enumeration, masking, reveal logging, export, deletion, retention, and audit logs.

- Test money end to end in test mode only unless live payment work is explicitly authorized. Check price, tax, receipt, webhook, refund or credit wording, entitlement, and failure paths.

- Test email end to end with approved test recipients only. Check sender, reply-to, unsubscribe, suppression, bounce handling, consent, footer, queue, retry, and caps. Warn the user before any test that floods an inbox.

- Test operations. Check health, alerts, disk, cert renewal, backups, isolated restore, rollback, logs, container limits, dependency and secret scanning, branch protection, deploy gates, SSH and sudo scope, DNS, DMARC, DKIM, SPF, CAA, and indexing controls.

- Include realtime, broker, CLI, desktop, embed, infrastructure as code, cloud IAM, container, migration, cache, search, vector, agent, suppression, time-of-check to time-of-use, endurance, encoding, calendar, subresource integrity, and source-map checks when the project has those surfaces. Mark absent surfaces N/A with a reason.

- Run adversarial checks for injection, cross-site scripting, IDOR, privilege escalation, token replay, upload abuse, and secret exposure. Record the attempt and the observed result.

## Findings and gates

- Type every finding as ISSUE, FEATURE, IMP, or CLEANUP with a stable ID. Give severity P0 to P4 and Launch Blocker Yes, Conditional, or No. Put P4 only in POST-LAUNCH BACKLOG.

- Never claim no defects exist. State residual uncertainty and independence limits in the header. Same-agent review is not independent verification.

- Use Gate A for coverage, Gate B for verified closure, and Gate C for launch readiness. In AUDIT_ONLY, Gate B is N/A (AUDIT_ONLY).

- Gate A PASS needs complete required coverage. Every Blocked required test must be resolved or explicitly owner-accepted as residual risk with owner and next action recorded.

- Gate B PASS needs every P0 to P3 launch-scope item Verified-Closed with retest evidence. Blocked, Owner Decision, Deferred, Accepted Risk, Open, Fixing, or Fixed-Unverified items prevent Gate B PASS.

- Gate C READY needs Gate A PASS and Gate B PASS, no open Launch Blocker Yes item, every Launch Blocker Conditional item verified closed, no blocked critical test, and no material environment parity gap. Owner-accepted exceptions permit at most Gate C CONDITIONALLY READY.

- Scores and recommendations are supporting analysis only. Never let them replace or soften Gate A, B, or C, and never put them in the concise chat report.

## Report format

- Show exactly a 5-line header first. Line 1 baseline and mode. Line 2 Gate A, B, and C. Line 3 blocked, unchecked, and owner-decision items with owners. Line 4 residual uncertainty and independence. Line 5 isolated records location and IDs.

- Then show HIGH, MEDIUM, and LOW typed findings only, numbered in order. Then POST-LAUNCH BACKLOG for P4.

- Then show STAGES combined into as few stages as possible, each stage listing its task IDs. If there are no P0 to P3 items, write STAGES none.

- Then show Stage 1, Task 1 only as Broken item, Risk, and Fix. If there are no P0 to P3 items, write Stage 1, Task 1 none. Do not invent a task.

- End by waiting for allowance. Fix nothing and move to no next task or stage until the user allows a task, a batch, a stated batch size, or says do all.

## Fix and re-audit

- In AUDIT_FIX_REAUDIT, make only the authorized task or batch changes. Back up first where the project requires it, verify rendered live behavior after deploy, and prove protected clients or counts unchanged.

- Retest each fixed item on the new baseline with evidence matched to its test type. Mark it Verified-Closed only after retest passes.

- After fixes, re-audit from zero on the new baseline. Require two consecutive full clean passes on the same baseline before claiming done or launch-ready.

- Prepare a blind handoff packet when independent re-audit is needed. Include scope, baseline, environment description, constraints, and secure access references only. Never include credential values or private data.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.
