# Compatibility matrix

Installation layout and actual agent execution are separate. Project-local skills CLI layout installation was verified for three targets during RC.1 and repeated on final RC.2 revision 7a5db649dfe18d62f362c042babe422dc4d21dfe; required reference files matched byte-for-byte. See [RC.2 release notes](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.2) and [RC.3 release notes](https://github.com/moayead2009/Entire-Audit-Skill/releases/tag/v1.0.0-rc.3) for exact pinned-revision evidence. These are not native invocation tests.

| Host | Intended route | Installation layout tested | End-to-end audit tested |
|---|---|---|---|
| Muse | Custom skill + capability detection | Not run | Not run |
| Codex | Agent Skills or repository instruction | Pass: project-local CLI layout | Not run |
| Claude Code | Agent Skills | Pass: project-local CLI layout | Not run |
| ChatGPT | Repository access / supported skill host | Repository read verified | Partial: selected synthetic checks, no full independent audit |
| Cursor | Supported skill host or repo instructions | Pass: project-local CLI layout | Not run |
| Gemini CLI | Supported skill host or repo instructions | Not run | Not run |
| Hermes / other agents | Native tools + repository instructions | Not run | Not run |

For each host record exact host/version, installed revision, discovery, reference access, browser/runtime tests, sandbox and authority enforcement, optional modules, report formatting, interruption/resume, and remediation/independent verification results. Use tests/EVALUATIONS.md. Never mark a platform supported based solely on prompt compatibility.

Before any operational compatibility claim, verify enforced project-scoped read-only access, pre-ingestion filtering of source and output, rejection of synthetic cross-project access, isolated execution and denial of unauthorized actions on that specific host. An agent obeying instructions once is not a security boundary; the actual host permissions must constrain it. The restricted metrics interface and its automated tests establish only that interface's behavior, not native AI enforcement. See the enforced security boundary scenarios in tests/EVALUATIONS.md.
