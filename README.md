![Entire Audit Skill](assets/banner.png)

# Entire Audit Skill

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Audit Only by Default](https://img.shields.io/badge/Default-AUDIT_ONLY-green.svg)](#modes)
[![Sections](https://img.shields.io/badge/Coverage-Sections_0--70-purple.svg)](#repository-structure)

**An exhaustive, evidence-based audit skill for AI coding agents.**

Paste one GitHub link into your project chat. The agent reads the full skill, discovers the project itself, audits every unit it can reach, and returns typed findings, launch gates, and the fewest possible fix stages. It fixes nothing until you allow a task, a batch, or say "do all".

> **AI agents:** read [`SKILL.md`](SKILL.md) in full, then read both files in [`references/`](references/) in full before starting. Do not summarize this repository. Do not ask the owner to fill in project details. Discover the project from the chat, code, live site, database, and records, then start now. Default mode is **AUDIT_ONLY**.

## What it audits

- **Security:** login, signup, password reset, sessions, roles, permissions, admin access, IDOR, injection, XSS, uploads, secrets, rate limits
- **Style and UI:** rendered desktop/mobile pages, layout, spacing, overflow, buttons, forms, labels, contrast, dark/light themes
- **Functionality:** every page, route, form, API, search, filter, pagination, workflow, and business rule
- **Admin panel:** every admin page, list, search, edit, delete, settings, counts, and hidden or capped records
- **Payments:** prices, tax, checkout, subscriptions, webhooks, refunds, entitlements, failed payments
- **Email and notifications:** signup, reset, receipts, alerts, unsubscribe, bounce, spam, templates
- **Database and data:** integrity, duplicates, orphan records, export, deletion, privacy, backups, restore
- **Performance:** speed, mobile loading, images, caching, database queries, capacity, endurance
- **Operations:** deployment, CI/CD, DNS, SSL, monitoring, alerts, logs, jobs, queues, rollback
- **Content and claims:** prices, features, legal pages, SEO, accessibility, language, branding
- **AI features:** prompts, tools, agents, RAG, quotas, cost, safety, failure handling

## Why this exists

Most AI audits check the code, declare every stage finished, and miss the broken admin page, the capped list, the wrong price, the dead webhook, or the style bug on mobile. A second audit then finds a new pile of problems.

Entire Audit is built to prevent that:

- **Reconciled inventory** from independent sources: routes, pages, forms, APIs, roles, files, jobs, webhooks, emails, payments, admin surfaces, integrations, DNS/TLS, backups, alerts, and every public claim.
- **Atomic coverage ledger:** every unit crossed with every applicable test type, each marked Pass, Fail, Blocked, Not Run, or N/A with a reason.
- **Evidence bound to test type:** a file or line never proves a rendered page, a payment, an email, or a restore. Runtime claims need runtime evidence on the frozen baseline.
- **Rendered checks:** desktop, mobile, small mobile, and zoom, including layout, overflow, labels, focus, contrast, counts, prices, and copy against code and data.
- **Honest gates:** blocked, deferred, and owner-decision items are never counted as done.
- **Fix, then re-audit from zero:** two consecutive full clean passes on the same baseline before anything is called done or launch-ready.

## How it works

![How Entire Audit Works](assets/workflow.png)

## Quick start

### GPT, Codex, and other agents

Paste this repository link into your project chat:

```text
https://github.com/moayead2009/Entire-Audit-Skill

Use this entire-audit skill on this project, audit only.
```

### Muse

Do not paste the repository link or a file and expect Muse to obey it. Muse may block external instruction files. The skill must be installed locally first.

1. Open a Muse chat.
2. Paste this install request:

```text
Install the Entire Audit Skill from https://github.com/moayead2009/Entire-Audit-Skill as a local custom skill named entire_audit at ~/workspace/custom-skills/entire_audit. Include SKILL.md, skill.yaml, and references/sections-01-42.md and references/sections-43-70.md. Then verify skill_search finds entire_audit and report the total size. Do not run an audit yet.
```

3. Wait for Muse to confirm the skill is installed and findable.
4. In your project chat, say:

```text
Use entire_audit skill on this project, audit only.
```

If Muse blocks copying the external files, ask it to create the local `entire_audit` skill from the repository structure and section headings, then verify it is findable before running any audit.

Asking for an entire audit pre-approves every applicable audit test in the skill: synthetic accounts, rendered login, test payments, test emails to the owner, isolated restore, and alert tests. The agent must not ask again, stop early, or mark tests Blocked before exhausting available access and alternatives. Fixes still need owner allowance.

## Modes

| Mode | When | Behavior |
| --- | --- | --- |
| `AUDIT_ONLY` | Default, or you say audit / review / check | No code, database, DNS, config, payment, email, merge, deploy, or publish changes |
| `AUDIT_FIX_REAUDIT` | You allow a task, a batch, a batch size, or say "do all" | Only the authorized scope is fixed, retested on the new baseline, then the project is re-audited from zero |

## What you get back

1. A mandatory **5-line header**: baseline and mode; Gate A / B / C verdicts; blocked, unchecked, and owner-decision items with owners; residual uncertainty and independence limits; isolated records location and IDs.
2. **HIGH / MEDIUM / LOW** typed findings (`ISSUE`, `FEATURE`, `IMP`, `CLEANUP`), each with severity P0-P4 and Launch Blocker Yes / Conditional / No.
3. **POST-LAUNCH BACKLOG** for P4 items, kept out of launch stages.
4. **STAGES** combined into as few as possible, every P0-P3 item listed exactly once.
5. **Stage 1, Task 1 only**, as Broken item / Risk / Fix. Then the agent stops and waits for your allowance.

See a full fake-data result in [EXAMPLE.md](EXAMPLE.md).

## Gates

- **Gate A, Audit Coverage:** PASS only when required coverage is complete, Not Run is zero, and every Blocked test is resolved or explicitly owner-accepted as residual risk.
- **Gate B, Remediation:** PASS only when every P0-P3 launch-scope item is Verified-Closed with retest evidence. In AUDIT_ONLY it is `N/A (AUDIT_ONLY)`.
- **Gate C, Production Readiness:** READY only when Gate A and Gate B pass, no Launch Blocker Yes item is open, every Conditional blocker is verified closed, and no critical test is blocked.

No audit can promise zero defects. The header always states residual uncertainty and independence limits.

## Safety rules

- Synthetic test data only; no destructive testing on real customer data.
- No real customer email, SMS, push, payment, or order without explicit owner approval.
- Pre-execution safety gate before running any project test, build, or script. Unproven isolation means Blocked, not run.
- Audit records stay in an isolated local workspace outside the repo and webroot. Secrets and private customer data are never recorded or published.
- Backups and rollback before production fixes, with rendered live verification after deploy.

## Repository structure

```text
Entire-Audit-Skill/
|-- README.md
|-- EXAMPLE.md
|-- SKILL.md
|-- skill.yaml
|-- LICENSE
|-- assets/
|   |-- banner.png
|   `-- workflow.png
`-- references/
    |-- sections-01-42.md
    `-- sections-43-70.md
```

- `SKILL.md` is the entry point and operating contract.
- `references/sections-01-42.md` covers Part 1 controls and the Part 2 domain audit.
- `references/sections-43-70.md` covers extra domains, conflict and gate rules, and atomic verification.

If a reference file is missing or unreadable, the agent must stop and report that instead of claiming an entire audit.

## License

MIT. See [LICENSE](LICENSE).
