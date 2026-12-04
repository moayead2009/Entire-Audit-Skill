# Compatibility matrix

Installation layout and actual agent execution are separate. Project-local skills CLI layout installation was verified for three targets during RC.1 and repeated on RC.2 intermediate revision a35dc2d807de1968d2faed3182281d8635b95517; required reference files matched byte-for-byte. See the RC.2 release notes for final pinned-revision verification. These are not native invocation tests.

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
