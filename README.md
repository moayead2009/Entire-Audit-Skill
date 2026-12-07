![Entire Audit Skill](assets/banner.png)

# Entire Audit Skill

[![License: GPL-3.0-only](https://img.shields.io/badge/License-GPL--3.0-blue.svg)](LICENSE)
[![Audit Only by Default](https://img.shields.io/badge/Default-AUDIT_ONLY-green.svg)](#modes-and-optional-settings)
[![Sections](https://img.shields.io/badge/Coverage-164_indexed_sections-purple.svg)](#repository-structure)
[![Release candidate](https://img.shields.io/badge/release-v1.0.0--rc.4-orange.svg)](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.4)
[![Installation targets](https://img.shields.io/badge/install%20layouts-3%20checked%20(native%20runs%20pending)-blue.svg)](docs/COMPATIBILITY.md)
[![skills.sh](https://skills.sh/b/moayead2009/entire-audit-skill)](https://skills.sh/moayead2009/entire-audit-skill/entire-audit)

**An exhaustive, evidence-based audit skill for AI coding agents.**

> **Security status: release candidate, not independently certified.** AUDIT_ONLY is a behavioral instruction, not a technical sandbox. Start ordinary authorized project source inspection using exact read-only operations through existing tools. Prefer restricted read-only access when available; a snapshot is optional. Live private/production data and executable tests require stronger enforced safety controls. Never bypass host permissions or expose sensitive material. Review and pin the invoked skill revision. External security reassessment and full native-agent testing remain pending.

**Mandatory execution:** After explicit project selection and verified automatic route selection, review every in-scope file and all applicable sections and safe tests. Continue across batches without routine continuation approval. A preliminary inspection is not a completed audit. See [SKILL.md](SKILL.md) for the complete execution and safety rules.

Paste the [Entire Audit Skill repository link](https://github.com/moayead2009/Entire-Audit-Skill) into an AI chat. On a capable host using a trusted reviewed revision, select your project from the authorized list; the agent automatically chooses the clear best verified safe route and starts. No routine method, snapshot-preparation approval or portability question when existing access and private workspace boundaries are verified. Default PROJECT_ONLY, AUDIT_ONLY; infrastructure and formal release certification are optional.

> **AI agents:** Start with [SKILL.md](SKILL.md), then follow its operating rules, reference index and mandatory domain checks. Load sections in batches without skipping coverage. Default is AUDIT_ONLY.

## What it audits

- **Security:** login, signup, password reset, sessions, roles, permissions, admin access, IDOR, injection, XSS, uploads, secrets, rate limits
- **Style and UI:** rendered public and admin desktop/mobile pages, professional design quality, consistency, layout, spacing, overflow, buttons, forms, labels, contrast, dark/light themes
- **Functionality:** every page, route, form, API, search, filter, pagination, workflow, and business rule
- **Admin panel:** every admin page, list, search, edit, delete, settings, counts, and hidden or capped records
- **Payments:** prices, tax, checkout, subscriptions, webhooks, refunds, entitlements, failed payments
- **Email and notifications:** signup, reset, receipts, alerts, unsubscribe, bounce, spam, templates
- **Database and data:** integrity, duplicates, orphan records, export, deletion, privacy, backups, restore
- **Performance:** speed, mobile loading, images, caching, database queries, capacity, endurance
- **Operations:** deployment, CI/CD, DNS, SSL, monitoring, alerts, logs, jobs, queues, rollback
- **Content and claims:** prices, features, legal pages, SEO, accessibility, language, branding
- **AI features:** prompts, tools, agents, RAG, quotas, cost, safety, failure handling
- **Product opportunities:** essential missing features, optional new features and optional competitor research

## Why this exists

Most AI audits check the code, declare every stage finished, and miss the broken admin page, the capped list, the wrong price, the dead webhook, or the style bug on mobile. A second audit then finds a new pile of problems.

Entire Audit is built to prevent that:

- **Reconciled inventory** from independent sources: routes, pages, forms, APIs, roles, files, jobs, webhooks, emails, payments, admin surfaces, integrations, DNS/TLS, backups, alerts, and every public claim.
- **Atomic coverage ledger:** every unit crossed with every applicable test type, each marked Pass, Fail, Blocked, Not Run, or N/A with a reason.
- **Evidence bound to test type:** a file or line never proves a rendered page, a payment, an email, or a restore. Runtime claims need runtime evidence on the frozen baseline.
- **Rendered checks:** desktop, mobile, small mobile, and zoom, including layout, overflow, labels, focus, contrast, counts, prices, and copy against code and data.
- **Honest gates:** blocked, deferred, and owner-decision items are never counted as done.
- **Fix, then re-audit from zero:** complete project re-audit after authorized fixes; dual clean passes and blind independence only for optional formal release certification.

<a id="start-with-just-a-link--three-questions"></a>

## Start with just a link

**Native Codex integration (v3):** The optional [native worker bridge](integrations/README.md) now invokes an existing signed-in Codex CLI, validates structured per-range outputs and connects to the persistent host runner. The live synthetic regression exercises two actual model calls and three automatically dispatched batches after a simulated connector failure and verified fallback. A trusted host bridge and existing approved scope, data, cost and isolation boundaries remain mandatory. This is not automatic ChatGPT Work integration; a pasted link cannot register a host adapter or prevent a chat platform from ending a turn.

**Persistent execution (v2):** The [work queue](scripts/work-queue.mjs) automatically enumerates all indexed sections and governing controls, exact file ranges and mapped atomic tests. The [host runner](scripts/audit-host.mjs) provides actual external batch dispatch, private on-disk checkpoints, resume and canonical ledger validation when connected to a reviewed trusted adapter. A separate optional [worker integration](integrations/README.md) supports fresh external worker processes. A bare link still works in instruction-only chat mode, but cannot make a chat platform start another turn. Native provider-specific integrations remain unverified.

**Continuation reliability:** The skill now defines a pre-terminal work gate and includes a dependency-free [execution controller](scripts/audit-runner.mjs) for hosts with a trusted adapter. It rejects premature completion, checkpoints each batch and dispatches pending work. Ordinary chat uses the same instruction-level fallback; pasting a link alone cannot force a chat platform to continue or create a background process. Native end-to-end agent enforcement is not claimed without integration testing.

1. Paste the skill link. Select an actually discoverable project (or provide an exact project locator). Optional history search is off until requested.
2. The AI verifies the authoritative source and safe existing access, automatically selects the clear highest-coverage route, and starts. Ask only for genuine ambiguity, no usable access, or separate required setup authorization. Do not probe servers, SSH or production by default.
3. Review actual progress and the complete 18-section report. Local checkpoints are automatic where supported; portable export is opt-in only on request.

The existing startup-flow graphic is historical and does not govern this simplified workflow. Infrastructure-only obligations are out of scope by default, but applicable unavailable project evidence remains Blocked.

## How it works

![Illustrative evidence-backed audit progress, current task, remaining checks and checkpoint](assets/progress-dashboard.svg)

These two graphics are illustrative UI examples, not a live recording or a native-agent certification. The actual interface depends on the host.

### Synthetic fixture demonstration

![Demonstration of actual synthetic fixture renders and HTTP checks](assets/demo.gif)

The GIF uses real local Chrome captures and HTTP fixture tests, plus an illustrative report; it is not a recording of a full autonomous audit or a certification of an AI platform.

## Quick start

Paste https://github.com/moayead2009/Entire-Audit-Skill and select your project. Alternatively name the project explicitly. The AI automatically selects the verified safe route when clear. The skill does not require a server, Docker or an executable adapter.

## Modes and optional settings

| Mode / setting | Default | Behavior |
|---|---|---|
| AUDIT_ONLY | On | Read-only project audit; safe isolated tests when available; no remediation |
| PROJECT_ONLY | On | Full project artifact audit; no live infrastructure discovery |
| include_infrastructure | Off | Explicitly requested live infrastructure only |
| formal_release_certification | Off | Optional independent production-release certification |
| AUDIT_FIX_REAUDIT | Off | Only current explicitly authorized remediation |
| suggest_features | Off | Optional new feature suggestions separate from findings |
| competitor_research | Off | Optional market research; required requirements and standards remain mandatory |
| budgets | Unset | Optional time/token/API-cost limits with checkpoint/resume |
| report | Markdown tables | Structured summary, severity, style, improvements, features, blockers, roadmap and evidence |

Example: `Use Entire Audit, audit only, suggest_features=true, competitor_research=true.`

## What you get back

Readable Markdown tables in the chat: executive summary, coverage statistics, readiness gates, category breakdown, P0–P3 findings, style/UI/UX, improvements, missing essential features, unused components, optional feature suggestions, blocked items, P4 backlog, implementation roadmap, next task, evidence and limitations. See [example](EXAMPLE.md) and [report contract](references/REPORT-FORMAT.md). Suggestions never block launch or authorize work. Canonical IDs reconcile with the private ledger.

## Gates

- A: complete reconciled coverage and evidence; critical missing evidence prevents PASS.
- B: verified remediation, or N/A (AUDIT_ONLY).
- C: scoped project readiness based on complete applicable evidence and no open launch blockers. Formal production certification additionally requires opted-in infrastructure, dual clean passes and independent evidence. See [operating rules](references/OPERATING-RULES.md).

No audit promises zero defects. The report states residual uncertainty, evidence and independence limits.

## Safety and privacy

Use existing authorized tools for exact project source reads; prefer enforced read-only access, disclose its absence, and never mutate the project. Separate static inspection from isolated runtime tests and live private data. No new permissions, connector installation or external evidence transfer without explicit approval. Keep sensitive material out of model output; block affected unsafe operations only. See [privacy](docs/PRIVACY.md) and [operating rules](references/OPERATING-RULES.md).

## Repository structure

| Path | Purpose |
|---|---|
| SKILL.md | Universal entry point and capability adaptation |
| skill.yaml | Muse registration metadata |
| references/sections-01-42.md, sections-43-70.md | Preserved detailed audit requirements and expansions |
| references/INDEX.md, manifest.json | Chunked section inventory |
| references/OPERATING-RULES.md | Safety, configuration, checkpoints and gates |
| references/DESIGN-AND-PRODUCT.md | Mandatory design/product checks and elective opportunities |
| references/REPORT-FORMAT.md | Markdown report contract |
| templates/, schemas/ | Private record structure and validation schemas |
| scripts/, tests/ | Static validation and evaluation fixtures |
| docs/ | Installation, compatibility, verification, troubleshooting, security and privacy |
| references/domains/ | 82 generated paired-topic modules; exact source alternative |
| references/AGENT-INDEX.md | Compact topic and mandatory control index |
| references/control-checklist.json | Governing and annex coverage registry |
| scripts/redact.mjs, scripts/records.mjs | Optional local projection, fingerprints and reconciliation |
| scripts/onboarding.mjs, scripts/session-protocol.mjs | Deterministic onboarding model, progress and checkpoint integrity helpers |
| scripts/scoped-evidence.mjs | Optional restricted read-only metric interface for trusted runners; not a host sandbox |
| [Local static access recovery](docs/STATIC-SETUP.md), scripts/prepare-static.mjs | Executable metadata-only root discovery, screened private snapshot, pinned-baseline read-only inspection; independent from application runtime availability |
| scripts/source-selection.mjs | Evidence-backed source freshness selection; rejects stale checkout bindings and separates metadata from verified access |
| scripts/inventory-reconcile.mjs | Reconcile immutable tracked-tree metadata against screened, withheld, missing and excluded-subtree entries without exposing paths |
| scripts/discover-remote.mjs, scripts/remote-selection.mjs | Project-associated trust metadata reconciliation; rejects historical/rescue servers and separates current identity from enforced access |
| runtime-files.json, scripts/runtime-package.mjs | Explicit reviewed runtime package; excludes developer tests, demo subprocesses and CI |
| assets/startup-flow.svg, assets/progress-dashboard.svg | Illustrative startup and live-progress visuals |
| package.json, package-lock.json | Locked optional validator dependencies |
| requirements-demo.txt | Optional demonstration generation dependency |

The [execution protocol](references/EXECUTION-PROTOCOL.md) defines safety, capability probes, bounded reference batches, stable IDs and checkpoint fingerprints. [Domain annexes](references/DOMAIN-ANNEXES.md) add applicable standards and non-web checks. The [checklist](references/checklist.json) indexes all mandatory-if-applicable source sections; it does not replace reading the source. Entire audits can be lengthy: estimate work from the actual inventory and checkpoint rather than reducing required coverage.

For chat-only agents, start with the [compact agent index](references/AGENT-INDEX.md) and read paired topic modules in bounded batches; avoid loading the detailed generated checklist as prompt text. Prefer a reviewed pinned checkout or native skill install. A URL alone may be insufficient on hosts with fetch limits.

## Status and validation

Release candidate 1.0.0-rc.4. Codex, Cursor and Claude Code installation layouts were verified through the skills CLI; native agent execution is not yet independently verified; see [compatibility matrix](docs/COMPATIBILITY.md). [![Static validation](https://github.com/moayead2009/Entire-Audit-Skill/actions/workflows/validate.yml/badge.svg)](https://github.com/moayead2009/Entire-Audit-Skill/actions/workflows/validate.yml)

Run `npm ci --ignore-scripts --no-audit --no-fund`, `npm run validate` and `npm test` from the repository root; the validator checks metadata, exact index ranges and hashes, schemas, sample records, links/anchors and report structure. See [verification results](docs/VERIFICATION.md), [changelog](CHANGELOG.md), [contributing](CONTRIBUTING.md) and [security reporting](SECURITY.md). Stable release requires the documented verification gate. The local source comparison is documented in [requirement preservation](docs/REQUIREMENT-PRESERVATION.md). The external skills.sh Snyk HIGH warning has not yet been independently cleared. See [security assessment](docs/SKILL-SECURITY.md).

## License

Copyright (c) 2026 Mouaiad Hejazi — original creator of Entire Audit Skill. Official source: [moayead2009/Entire-Audit-Skill](https://github.com/moayead2009/Entire-Audit-Skill).

The current source is licensed under the GNU General Public License, version 3 only (GPL-3.0-only). You may use, modify, and redistribute the skill, including commercially, subject to the GPL. Distributed modified versions must comply with GPL terms, preserve applicable notices and identify changes. Using the skill to audit a separate project does not by itself relicense that project or its data. Previous MIT grants remain valid for the earlier material. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
