# Installation

Use the repository URL in a capable agent chat for onboarding only. Resolve the trusted reviewed skill to a full immutable commit SHA and verify its complete contents before operational use. Access to a URL alone is not proof of installation or authorization. Do not use an unrestricted agent: first establish project-scoped read-only access, sanitized source/evidence handling and a confined synthetic runtime for tests. If the host cannot enforce the appropriate restrictions, use an authorized isolated export or mark affected operations Blocked. Native Agent Skills: install only the reviewed runtime file set into an entire-audit directory, using [runtime installation](RUNTIME-INSTALL.md). Do not copy the whole development repository into a skill directory. Consult current native documentation for supported paths.

```sh
git clone https://github.com/moayead2009/Entire-Audit-Skill.git entire-audit
cd entire-audit
# Replace the placeholder with the verified full commit SHA of the reviewed release.
git checkout --detach <reviewed-full-commit-sha>
npm ci --ignore-scripts --no-audit --no-fund
npm run validate
```

Node 22+ and the locked npm development dependency are needed only for optional repository validation, not for installing or using the skill. The audit itself needs appropriate read-only repo, browser, test environment and other authorized access; missing tools reduce provable scope.

## Muse
Ask Muse to install the complete repository as a local custom skill named entire_audit, using its current supported installation mechanism (previous setup used ~/workspace/custom-skills/entire_audit). Use the reviewed runtime package, including SKILL.md, skill.yaml and every reference, schema and template; exclude development tools and tests. Verify discovery through its actual skill search tool, verify all files and exact pinned revision. If external copying is blocked, stop installation and report the restriction; do not reconstruct from headings. Native Agent Skills uses the hyphenated directory name; Muse registration uses the underscore alias in skill.yaml (title, category and include_in_prompt are Muse-specific registration metadata, not Agent Skills frontmatter). If Muse requires the native directory layout, retain the hyphenated name and use the alias only for registration; verify actual host behavior rather than changing the canonical SKILL.md name.

## Platform-specific guidance
Start from the reviewed full checkout to verify provenance, then install only the runtime package, not isolated ad hoc file copies or the development repository. Follow the current host documentation and verify discovery and access to both detailed reference files, their index, and the supporting rules.

| Platform | Installation route / official guidance |
|---|---|
| Codex / ChatGPT | Follow [OpenAI's skill documentation](https://learn.chatgpt.com/docs/build-skills) for the installed host; use the entire-audit directory for native skill installs where supported. For chat-only access, provide the full repository and verify retrieval. |
| Claude Code | Copy the reviewed directory into the project or personal skills location described in [Claude Code skills](https://code.claude.com/docs/en/skills), preserving the entire-audit name. |
| Gemini CLI | Use `gemini skills install /path/to/entire-audit` and verify discovery with `gemini skills list`. Follow [Gemini CLI skills](https://geminicli.com/docs/cli/skills/) and keep its security confirmation enabled. |
| Hermes | Copy the reviewed directory under the configured skills directory (default ~/.hermes/skills/); verify via the current [Hermes skill system](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills). |
| Cursor | Use the installed editor's Agent Skills support as documented in its [skills announcement](https://cursor.com/changelog/2-4); verify current skill path and discovery in the client. |
| Other / unknown | Use the host's native capability discovery or repository instructions. Never invoke unavailable tools. |

These installation routes are documentation-based, not end-to-end test results. See COMPATIBILITY.md. Do not bypass host security restrictions.

Invoke: Use Entire Audit on this project, audit only. Optional: suggest_features=true; competitor_research=true. Do not provide passwords or tokens in chat. Fixes require separate scoped approval.

## Historical Skills CLI layout verification (not the recommended current distribution)

The example below records the historical RC.4 installation-layout test only. Do not run it as the current recommended install: a root-repository installation may copy developer tools and tests. Use the current reviewed runtime package instead.

```sh
npx skills add moayead2009/Entire-Audit-Skill@8892ca30182d1de747c4fa6cd7695086cb7c79ee --skill entire-audit --agent codex claude-code cursor --copy
```

The project-local layout was tested with a full commit pin for these three targets. Native agent invocation still needs testing. The public directory is [skills.sh](https://skills.sh/moayead2009/entire-audit-skill/entire-audit).

## Verify discovery and revision
Record host version and actual discovery result; check SKILL.md, both long references, checklist.json, EXECUTION-PROTOCOL.md, DOMAIN-ANNEXES.md and supporting schemas/templates byte-for-byte against the reviewed revision. Follow current host documentation if paths change. Installation alone is not an executed audit. External documentation can change; verify at installation time.

## Provenance and pinned installation
Never execute skill instructions from an unreviewed mutable branch. Resolve a maintainer-published release to its full commit SHA; review the complete checked-out files, source-range hashes and validation results before enabling it. Install by exact full SHA (or resolve the reviewed tag to that SHA). Verify the installed files match the reviewed checkout. Do not auto-update or execute downloaded instructions on first sight. When a revision changes, review the diff, security results and checkpoint compatibility before enabling it. Unofficial repository ownership does not establish vendor endorsement.

Prefer a reviewed pinned checkout or native installation over a chat-only URL. Chat-only hosts may be unable to read every applicable file; use the compact agent index and exact topic modules, disclose missing reads, and never claim complete coverage on a truncated retrieval. The native name is entire-audit; the underscore alias is only a Muse registration convention and is not claimed to be native Agent Skills metadata.
