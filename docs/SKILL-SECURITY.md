# External skill security assessment

The skills.sh Snyk assessment dated 2026-12-04 reported HIGH at the RC.2 installation. [Public assessment](https://skills.sh/moayead2009/Entire-Audit-Skill/entire-audit/security/snyk). This is a risk assessment of skill instructions, distinct from dependency and Git secret scans.

| Rule | Reported concern | Implemented control | Verification |
|---|---|---|---|
| W007 | Credential-bearing test evidence could enter model context | Pre-ingestion minimization; synthetic local test secrets, typed allowlist projection, no arbitrary output | Projection tests; native behavior and third-party reassessment pending |
| W011 | Untrusted customer/support content could influence the auditor | Treat content as data; synthetic or sanitized views; no authority from retrieved text | Policy and projection tests; native behavior pending |
| W012 | Mutable external skill source | Reviewed full SHA, verified installed bytes, no automatic updates | Pinned install verification; third-party reassessment pending |
| W013 | Conditional high-impact system changes | Explicit separate approval, rollback, verified target; no generic audit/do-all authority | Deterministic policy tests; native behavior pending |

Do not suppress or misrepresent the warning. A report without the exact analyzed revision is not proof of a new scan. The local helper does not prove general-purpose sanitization or native agent enforcement. Do not install arbitrary scanners or submit private audit artifacts externally. Stable certification requires resolution supported by evidence; the prerelease remains limited.
