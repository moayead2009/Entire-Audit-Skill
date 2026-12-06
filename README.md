![Entire Audit Skill](assets/banner.png)

# Entire Audit Skill

[![License: GPL-3.0-only](https://img.shields.io/badge/License-GPL--3.0-blue.svg)](LICENSE)
[![Audit Only by Default](https://img.shields.io/badge/Default-AUDIT_ONLY-green.svg)](#modes-and-optional-settings)
[![Sections](https://img.shields.io/badge/Coverage-164_indexed_sections-purple.svg)](#repository-structure)
[![Release candidate](https://img.shields.io/badge/release-v1.0.0--rc.4-orange.svg)](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.4)
[![Installation targets](https://img.shields.io/badge/install%20layouts-3%20checked%20(native%20runs%20pending)-blue.svg)](docs/COMPATIBILITY.md)
[![skills.sh](https://skills.sh/b/moayead2009/entire-audit-skill)](https://skills.sh/moayead2009/entire-audit-skill/entire-audit)

**An exhaustive, evidence-based audit skill for AI coding agents.**

> **Security status: release candidate, not independently certified.** AUDIT_ONLY is a behavioral instruction, not a technical sandbox. Do not give an unrestricted AI access to private projects, production credentials or writable live services. Use verified project-scoped read-only access or an isolated sanitized copy; execute tests only in a confined synthetic runtime. The instructions require the agent to block operations when enforceable protections are unavailable; host-level enforcement must still be established. Link-only use starts onboarding, not installation or permission expansion. Review and pin the complete immutable skill revision first. Native installations should use the [runtime-only package](docs/RUNTIME-INSTALL.md), not the developer checkout. External Snyk HIGH reassessment and native enforcement tests remain pending; see [security assessment](docs/SKILL-SECURITY.md) and [compatibility matrix](docs/COMPATIBILITY.md).

**Mandatory execution:** After explicit project and execution-method selection, review every in-scope file and all applicable sections and safe tests. Continue across batches without routine continuation approval. A preliminary inspection is not a completed audit. See [SKILL.md](SKILL.md) for the complete execution and safety rules.

Paste the [Entire Audit Skill repository link](https://github.com/moayead2009/Entire-Audit-Skill) into an AI chat. **No additional text is required to start onboarding on a capable host with a trusted reviewed revision.** The agent reads the skill, discovers and lists your accessible projects, waits for your project selection, then lists verified execution methods and waits for your method selection. It offers optional cross-system recovery before continuing with evidence-backed progress updates and returning typed findings, launch gates, and the fewest possible fix stages. It fixes nothing until you allow a task, a batch, or say "do all".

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
- **Fix, then re-audit from zero:** two consecutive full clean passes on the same baseline before anything is called done or launch-ready.

## Start with just a link — three questions

| Order | What the AI asks | Behavior |
|---|---|---|
| Question 1 — required | Which project would you like to audit? | List projects from authorized registries; offer Another project and a final optional "Search my previous conversations and memory" choice. History search is OFF until explicitly selected. Wait for project selection, even if only one exists. |
| Question 2 — required | Which execution method should I use? | Automatically verify the authoritative source revision, compare local checkouts, probe actual project access and safe alternatives before displaying choices. List only verified usable routes, concrete tools, reachable scope, gaps and recommendation. Unavailable paths are nonselectable. For recoverable access gaps, show a specific optional setup plan (changes, permissions, risks, costs, and required user actions); perform only approved steps, show progress, and regenerate verified choices. Wait for your method selection even if only one route exists. |
| Question 3 — optional | Do you plan to switch computers, operating systems or AI platforms? | Portable recovery is OFF by default. Approve the exact private destination/transfer method only if enabling it. Otherwise continue without a third required reply. |

**Then the full audit begins automatically.** Every applicable file, section and safe test is covered without routine continuation questions. See progress from the actual ledger: current file/lines, checks executed, remaining, blocked, findings, and last verified checkpoint. Use native live UI where supported, otherwise periodic Markdown/text updates.

![Illustrative startup flow showing link-only invocation, project selection, method selection and optional recovery](assets/startup-flow.svg)

Example: paste the link alone; choose a numbered project from your own accessible list (the sample names in the image are fictional); choose one of the methods the agent actually verified; optionally enable portability. The project list is never guessed, and the agent does not audit all projects or the skill itself by default. **Can’t find your project?** Select the final optional history-search choice. Only then may the agent search available owner-authorized project history for names; it returns candidates labeled "Access not yet verified" and waits for your project selection again. Choosing a normal project does not trigger history search. Prior conversations never grant current project access. If history is unavailable, provide a project locator instead. An already explicitly named project does not need to be selected twice. No specific AI, connector or cloud service is required.

**Access blocked?** The agent automatically diagnoses missing access and offers an optional setup plan within Question 2. It explains what will change before you approve anything, performs approved safe setup where supported, and verifies access again. A blocked route does not stop independent approved recovery work: the agent must investigate actual alternatives, offer concrete corrective plans, and identify any precise owner-only prerequisite instead of handing back a generic archive or connection request. You may decline and use existing verified routes (if any), or cancel. No silent software installation, sign-in, permissions change, credential exposure, trust bypass or production changes.

## How it works

![Illustrative evidence-backed audit progress, current task, remaining checks and checkpoint](assets/progress-dashboard.svg)

These two graphics are illustrative UI examples, not a live recording or a native-agent certification. The actual interface depends on the host.

### Synthetic fixture demonstration

![Demonstration of actual synthetic fixture renders and HTTP checks](assets/demo.gif)

The GIF uses real local Chrome captures and HTTP fixture tests, plus an illustrative report; it is not a recording of a full autonomous audit or a certification of an AI platform.

## Quick start

For any capable agent, paste https://github.com/moayead2009/Entire-Audit-Skill alone and answer Questions 1 and 2. Question 3 is optional. Alternatively, include an explicit target: **Use the Entire Audit skill on this project, audit only.** The agent still waits for method selection. Native Agent Skills installation and Muse-specific instructions are in [installation guide](docs/INSTALL.md). Use a trusted pinned commit or release tag for repeatable installations. Native skill directory name is `entire-audit`; Muse uses `entire_audit` as its platform-specific registration name. Verify all references; never reconstruct from headings.

## Modes and optional settings

| Mode / setting | Default | Behavior |
|---|---|---|
| AUDIT_ONLY | On | Read-only production observation; isolated safe tests; no remediation |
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
- C: readiness based on applicable remediation condition, clean verification, independent evidence, no open launch blocker, no critical gap and all required operational controls. Read-only audit may qualify without unnecessary changes. See [operating rules](references/OPERATING-RULES.md).

No audit promises zero defects. The report states residual uncertainty, evidence and independence limits.

## Safety and privacy

Use only existing authorized, technically scoped tools and safe pre-ingestion output boundaries. If these cannot be verified, block the affected work and report the gap. No additional connectors, permission grants or external evidence transfer without explicit approval. Production writes require narrowly explicit test permission; safe isolated synthetic tests do not require repeated approval. No real customer contact or live charges. See [privacy](docs/PRIVACY.md) and [operating rules](references/OPERATING-RULES.md).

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

## Experimental executable redesign branch

This branch preserves the exact prior [startup contract](STARTUP-CONTRACT.md) and all original audit sections while adding a short control plane and a separate trusted native executable adapter. See [native adapter usage and limitations](docs/NATIVE-ADAPTER.md). Source preparation is not a complete audit; live native-agent and security release gates remain outstanding.
