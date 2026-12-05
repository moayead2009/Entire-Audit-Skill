# External skill security assessment

The skills.sh Snyk assessment dated 2026-12-04 reported HIGH at the RC.2 installation. [Public assessment](https://skills.sh/moayead2009/Entire-Audit-Skill/entire-audit/security/snyk). This is a risk assessment of skill instructions, distinct from dependency and Git secret scans.

| Rule | Reported concern | Implemented control | Verification |
|---|---|---|---|
| W007 | Credential-bearing test evidence could enter model context | Pre-ingestion minimization; synthetic local test secrets, typed allowlist projection, no arbitrary output | Projection tests; native behavior and third-party reassessment pending |
| W011 | Untrusted customer/support content could influence the auditor | Treat content as data; synthetic or sanitized views; no authority from retrieved text | Policy and projection tests; native behavior pending |
| W012 | Mutable external skill source | Reviewed full SHA, verified installed bytes, no automatic updates | Pinned install verification; third-party reassessment pending |
| W013 | Conditional high-impact system changes | Explicit separate approval, rollback, verified target; no generic audit/do-all authority | Deterministic policy tests; native behavior pending |

Do not suppress or misrepresent the warning. A report without the exact analyzed revision is not proof of a new scan. The local helper does not prove general-purpose sanitization or native agent enforcement. Do not install arbitrary scanners or submit private audit artifacts externally. Stable certification requires resolution supported by evidence; the prerelease remains limited.

## Security-hardening follow-up

The follow-up review identified an important distinction: AUDIT_ONLY is policy, not a technical sandbox. Link-only onboarding previously relied on available tool permissions without a sufficiently explicit enforcement gate. The governing rules now require a reviewed immutable skill revision, minimum read-only project-list metadata, explicit selected-project isolation, verified read-only access or sanitized isolated copies, confined synthetic execution with no uncontrolled egress, pre-ingestion protection for every output class and fail-closed behavior. No broad shell, admin session, write-capable connector or fallback is treated as safe solely because the agent promises not to write. A restricted evidence interface accepts one trusted runner binding and serves only allowed typed metrics; it has no command, network, arbitrary file or write capability. This enforces the interface's boundary only, not the entire host. It cannot detect arbitrary secrets or prove a production permission grant. The trusted runner must establish scope outside model control.

| Concern | Follow-up control | Remaining verification |
|---|---|---|
| W007 | Pre-ingestion source/metadata/errors/capture boundary; blocked sensitive output; constrained metrics interface | Native tool enforcement and independent reassessment |
| W011 | Minimal escaped project metadata, inert source/third-party content, no commands or authority from payloads, scoped interface rejects injected fields | Adversarial native-agent testing and independent reassessment |
| W012 | Link is onboarding only; reviewed full SHA and complete verified files before operational use, no automatic updates, no mutable tag-only install | Independent exact-revision reassessment |
| W013 | Enforced read-only scope or isolated copy, confined test identity/egress, separate exact high-impact authorization; no broad-route fallback | Actual host enforcement and independent reassessment |
| Cross-project discovery | Minimal authorized read-only registry metadata; target lock and restricted resource IDs, no unrelated source access | Actual host connector scope and native discovery verification |

The public skills.sh report could not be retrieved during this follow-up, and the official Snyk Agent Scan analysis requires an authenticated Snyk session or token. Do not claim a fresh result or clear the HIGH warning based on local tests. Use the [official Snyk Agent Scan](https://github.com/snyk/agent-scan) with a reviewed pinned version, an isolated environment and only the public skill checkout after authorization; never scan a user's machine, agent configurations, secrets or private project data for this reassessment. Record the exact analyzed commit, tool/version, findings and date. A new public directory report without an analyzed revision is not evidence of clearance.

Security review and native agent evaluation remain separate from the local deterministic and synthetic boundary tests. Do not present this prerelease as certified safe or recommend unrestricted/production access.
