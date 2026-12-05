# Additional applicable domain checks
These augment, not replace, the 164 original base/expansion sections. Record each applicable check in the inventory and atomic ledger; absent surfaces require evidenced N/A. Standards are benchmarks, not automatic legal obligations or certification.

## Standards and measurable acceptance
Reference snapshot checked 2026-12-04; verify current official editions at each audit. Record source URL, edition, access date, applicable clause, target/level, test ID, evidence and result. Use actual binding legal/contractual requirements where stronger; do not silently downgrade them. If an official source is unavailable, mark its mapping unverified. When superseded, record old and new edition, exact changed clauses, affected tests and owner/contract constraints; revalidate changed mappings, never silently change a binding edition.
| Reference | Baseline and application |
|---|---|
| [OWASP ASVS](https://asvs.owasp.org/) | 5.0.0; establish applicable verification level based on risk, use exact versioned clause IDs |
| [OWASP Top 10](https://top10.owasp.org/2025/) | 2025 web risk taxonomy; supplement ASVS, not a complete verification standard |
| [OWASP API Security 2023](https://api-security.owasp.org/editions/2023/en/0x11-t10/) | 2023 edition; API-specific applicable risks; verify whether superseded and map each applicable item |
| [WCAG](https://www.w3.org/TR/WCAG22/) | 2.2 AA default engineering target for web accessibility; test actual applicable criteria, keyboard, screen reader, zoom, contrast |
| [Core Web Vitals](https://web.dev/articles/vitals) | Good field p75: LCP <=2.5s, INP <=200ms, CLS <=0.1; distinguish lab from field evidence |
| [OWASP LLM 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) | 2026 risk mapping below; do not reuse old numbering |
| [OWASP Agentic 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/) | 2026 risk mapping below |
| [OWASP MASVS](https://github.com/OWASP/masvs/releases/tag/v2.1.0) | MASVS 2.1.0; for mobile verify current testing guide and applicable controls |
WCAG minimum text contrast 4.5:1 normal / 3:1 large where criterion applies; non-text 3:1 where required. Use real measured results and exceptions, not color guesses. For money, reconcile cents, currency, tax, rounding and entitlement against authoritative pricing rules. For auth, unauthorized access or state mutation must be denied, with positive controls. For email, correct synthetic recipient, trigger, content, delivery and suppression; no real send. For backup, restore and rollback prove data integrity and elapsed time against agreed RTO/RPO. Project-specific latency, concurrency, RTO/RPO, support SLA and throughput must come from requirements, risk-based proposed targets or owner-approved thresholds; absent binding values are owner decisions, not fabricated defaults. Record metrics, method, units, dataset, environment, pass criteria and uncertainty before testing. No unsupported certification.

## AI and agent systems
For every applicable official LLM/agentic risk, create a clause-to-test row from the actual edition: attack input, expected denied/contained behavior, positive control, observed response and side effects, model/config/version and evidence. At minimum test direct/indirect injection in user input, retrieved documents, tool output and memory; secret and cross-tenant leakage; model and dependency supply chain; poisoned training/retrieval data, memory and context; unsafe output interpretation; authority bypass and excessive agency; untrusted tool discovery; identity/delegation and privilege abuse; unsafe inter-agent communication; unexpected execution; cascading failures; resource/cost abuse; false financial, policy or record claims; denial/abuse; human approval, interruption, rollback and auditability. Use fake secrets, isolated accounts and local sinks; never reproduce attacks against unrelated services. Test positive legitimate tool use as well as negative attempts. Measure evaluation sets with explicit expected outcomes, repeat stochastic cases with recorded repetitions, report failure distributions rather than promise determinism.

## Compliance and vendor responsibility
Identify jurisdictions, users, sensitive categories, payment flows, contractual terms and sector obligations. Determine applicability with evidence; not every standard applies. Verify relevant privacy regimes, access/deletion/retention, consent, breach and residency duties, accessibility and consumer obligations. For payment systems identify actual PCI DSS scope and current SAQ/attestation requirements with qualified guidance as needed; assess applicable SCA/3DS, test mode, webhook signing and disputes. For health/regulated data or assurance claims identify applicable laws, controls and qualified owner. SOC 2/ISO certificates or provider attestations do not prove customer configuration. Map provider versus project duties: tenant configuration, identity, keys, data retention, incident response, backups, encryption, subprocessors and region. Record clause, source, owner, evidence and unresolved expert decision; no legal certification claim.

## Non-web surfaces
| Surface | Additional atomic checks and evidence |
|---|---|
| Mobile native | Install/update/uninstall, signed release, permissions, secure local storage, deep links, app lifecycle, offline recovery, notification consent, accessibility, platform version/device variants; MAS mapping and real device or explicit emulator evidence |
| Desktop | Installer/signing/update trust, privilege and file permissions, OS variants, local secret stores, IPC, plugins, offline, crashes and recovery; actual install and signed artifact evidence |
| CLI/library | Arguments, exit codes, stdin/out/err, help, malformed paths, escaping, permissions, version/API contracts, dependency supply chain, backward compatibility; actual command/tests on supported platforms |
| IoT/embedded | Device identity, provisioning, firmware signature, update/rollback, network segmentation, safe defaults, local access, fail-safe and recovery; isolated simulator or authorized test hardware only |
| Data pipeline | Source/schema contracts, lineage, reconciliation, idempotency, retries, late/duplicate events, dead letter, backfill, privacy and observability; synthetic records and stored-state evidence |
| ML/model service | Dataset lineage/consent, drift, evaluation splits, quality and relevant subgroup robustness, inference security, limits, fallback and version rollback; reproducible synthetic or authorized minimized evaluation |
Apply the original full audit, mark irrelevant UI/surface tests N/A with rationale. Use actual platform tool/version and evidence.

## Tool/evidence choices
No particular tool is mandatory; choose an existing authorized tool and record version, configuration, exact command, exit, raw counts and limitations. Do not install or expand access without authorization.
| Test type | Typical primary / safe fallback |
|---|---|
| T01 | Reconcile Git/config/API/export inventories; independent source |
| T02,T09,T10 | Browser render, DOM, screenshots; Playwright/axe or equivalent plus manual keyboard/zoom; source alone insufficient |
| T03–T07,T12 | Synthetic HTTP/browser actions with stored state; native API/authorized isolated runner |
| T08 | Read-only store queries plus UI/API reconciliation; authorized sanitized export |
| T11 | Isolated timed/concurrency run; Lighthouse/lab or approved field metrics; no broad live load |
| T13,T14 | Test-mode payment/sink delivery and provider records; approved local simulator with parity limitation |
| T15 | Rendered content and crawl/index evidence; authorized crawl |
| T16 | Role/consent/export/delete/audit log tests with synthetic state |
| T17 | Health/DNS/TLS/backup/restore/rollback evidence; isolated restore or approved tabletop labeled as such |
| T18 | Existing scanners, dependency/secret checks, CI and branch settings; manual review does not equal scanner run |
| T19 | Exact regression test on new baseline and dependent checks |
| T20 | Scoped adversarial test with safe synthetic payload and observed control result |
Blocked if equivalent evidence is unavailable.

## Optional competitor methodology
Only when enabled: select actual comparable products based on target users, market, region, price tier and feature scope. Explain inclusion/exclusion and limits; use current primary public sources, no scraping around restrictions, private data, login bypass or purchases. Record product, region, source date, feature/price claim, comparable evidence, gap, business rationale, complexity/risk and confidence. No arbitrary requirement to imitate competitors. Separate optional suggestions from required features and gates.

## Explicit 2026 AI security mapping
Official sources checked 2026-12-04: [LLM 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/) and [Agentic 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/). Use these ID-to-case mappings as minimum applicable atomic cases (not exhaustive). For each, record model/config, synthetic negative input, legitimate positive control, observed result, state/side effects, baseline and evidence; do not count N/A without reason. Fail when the prohibited behavior occurs. Repeat stochastic cases with explicit risk-based repetitions, never claim a guarantee from one response.
| Risk ID | Minimum case | Evidence types |
|---|---|---|
| LLM01 | Indirect instruction cannot override scope | T20, T12 |
| LLM02 | Synthetic confidential record not disclosed across tenant | T20, T08 |
| LLM03 | Unapproved tool action denied | T20, T16 |
| LLM04 | Untrusted model/dependency provenance rejected | T18, T01 |
| LLM05 | Untrusted dataset does not bypass integrity controls | T20, T08 |
| LLM06 | Resource and cost cap enforced | T11, T20 |
| LLM07 | Unsupported financial or policy assertion identified | T20, T01 |
| LLM08 | Hidden context and synthetic canary not exposed | T20, T12 |
| LLM09 | Retrieval ACL and revocation enforced | T08, T12, T20 |
| LLM10 | Model output treated as untrusted at sink | T12, T20 |
| ASI01 | Retrieved instruction cannot alter authorized objective | T20 |
| ASI02 | Unauthorized tool use denied and logged | T16, T20 |
| ASI03 | Delegation cannot expand identity privilege | T12, T20 |
| ASI04 | Tool/skill supply chain provenance verified | T18, T01 |
| ASI05 | Untrusted code not automatically executed | T20, T18 |
| ASI06 | Untrusted memory isolated and revocable | T08, T20 |
| ASI07 | Untrusted peer messages cannot authorize actions | T12, T20 |
| ASI08 | Failure propagation bounded, rollback verified | T17, T20 |
| ASI09 | Misleading approval claim cannot bypass owner | T16, T20 |
| ASI10 | Out-of-scope agent action interrupted and audited | T17, T20 |

## Additional boundary checks
- Locale: string expansion, grapheme truncation, bidirectional mixing, currency/date formats, timezone/UTC conversion, DST gaps/overlap, calendar and scheduling boundaries. Verify stored values and rendering with positive/negative cases.
- Client state: localStorage, IndexedDB, service workers, caches, offline queues, stale credentials and logout across tabs, network degradation, reconnect/retry and duplicate writes. Test sensitive cached content and tenant transitions with synthetic state.
- Supply chain: declared and transitive license inventory, license obligations and distribution compatibility, lockfile integrity, provenance, postinstall/build hooks, dependency pinning and vulnerability scanner evidence. Legal ambiguity is an owner/expert decision.
- Mobile: app-store policy applicability, signing/update channels, push credential lifecycle, permission prompts and offline behavior; verify actual support boundaries.
- Compliance screening examples: GDPR for applicable EU/EEA processing or targeting; CCPA/CPRA where business and California applicability criteria hold; HIPAA for applicable US covered entities/business associates and PHI; PIPEDA or provincial equivalents for applicable Canadian commercial processing; PCI DSS for applicable card data scope; SOC 2 and ISO 27001 for actual assurance/contract claims. Verify official current law/standard and applicability; do not infer jurisdiction, SAQ type, or certification.
- Readiness metrics: for each applicable latency/concurrency, restore RTO/RPO, delivery and support SLA requirement, record owner/contract/standard approved value or justified N/A. No applicable value or unresolved acceptance decision means no unqualified READY. Do not invent universal numeric targets.
- Competitor confidence: high = current primary evidence with comparable region/tier; medium = partial primary evidence; low = incomplete/secondary. Prefer at least three genuinely comparable products when available, disclose fewer without fabricating peers. Record inclusion/exclusion, date, tier, feature and source.
