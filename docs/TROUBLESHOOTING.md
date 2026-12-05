# Troubleshooting

| Problem | Action |
|---|---|
| Skill not discoverable | Verify host-supported path, entire-audit directory, frontmatter and full checkout; Muse registration name may differ. |
| References inaccessible | Try authorized alternative read methods; record missing sections and incomplete gate. |
| Context or budget exhausted | Save checkpoint and report remaining test IDs; resume after baseline check. |
| Browser/server/database unavailable | Try existing authorized equivalent; mark Blocked with evidence and owner. |
| Unsafe test isolation | Do not execute; use isolated sandbox, mock or test sink. |
| Optional suggestions absent | Enable suggest_features=true; competitor_research is separate. |
| Output not Markdown | Ask agent to apply REPORT-FORMAT.md; verify counts and IDs. |
| Baseline changed | Invalidate stale evidence, rerun affected tests and full remediation re-audit. |
| External connector needed | Existing tools first; explicit approval for new connector or permissions. |

## Diagnostic procedure
Record host/version, pinned skill revision, effective mode and optional settings, exact missing capability, sanitized command/tool result, exit code, affected section/test IDs and checkpoint. Never attach credentials or populated audit records to a public issue.
- Codex/Cursor/Claude Code: check current documented project-local skill location and discovery; verify canonical name and complete files. Project-local skills CLI layout is not proof of native discovery.
- Muse: verify actual custom skill registration and actual tool discovery; if the search tools are unavailable, use native fallback.
- Gemini CLI/Hermes/other: use the installed host's official discovery mechanism; do not assume a command or path exists.
- Local validator: use Node 22+, npm ci --ignore-scripts, npm run validate; capture exact errors. Regenerate manifest/checklist/INDEX only after intentional source changes, never to hide loss.
- Private ledger: node scripts/records.mjs reconcile < /private/path/ledger.json (POSIX shell; equivalent trusted local stdin stream on other hosts); inspect errors and correct records before reporting.
- Resume: compare fingerprints and revision, do not replay writes; mark stale evidence and remaining Not Run if drift cannot be resolved.

## Worked diagnostics
- A manifest mismatch after editing a reference is a validation failure. Inspect the changed source and regenerate both indexes with node scripts/index-references.mjs --write and node scripts/coverage-modules.mjs --write; rerun validation; never regenerate to hide removed obligations.
- Missing safe browser evidence: record the render/DOM capability gap and affected test IDs. Use a sanitized local or synthetic render if authorized. If no equivalent, Blocked, never Pass from CSS.
- Checkpoint mismatch: record changed scope/config/permissions and affected cases; migrate privately, rerun affected cases and preserve old evidence only as historical.
