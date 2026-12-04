# Compatibility matrix

Installation layout and actual agent execution are separate. Project-local skills CLI installation was verified for three targets at revision 1b8b5926f1de1e98b2bb0e1b1b1ba24f0be16d72; required reference files matched byte-for-byte. These are not native invocation tests.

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
