# Installation

Use the repository URL in a capable agent chat, ask it to read SKILL.md and all applicable indexed sections. Access to a URL alone is not proof of installation. Native Agent Skills: clone into a directory called entire-audit under the platform's documented skills directory, or clone elsewhere and copy the full directory to the documented location. Consult current native documentation for supported paths.

```sh
git clone https://github.com/moayead2009/Entire-Audit-Skill.git entire-audit
cd entire-audit
# Replace the placeholder with a reviewed commit SHA or published release tag.
git checkout --detach <reviewed-commit-or-tag>
node scripts/validate.mjs
```

Node is needed only for the optional repository validator. The audit itself needs appropriate read-only repo, browser, test environment and other authorized access; missing tools reduce provable scope.

## Muse
Ask Muse to install the complete repository as a local custom skill named entire_audit, using its current supported installation mechanism (previous setup used ~/workspace/custom-skills/entire_audit). Include SKILL.md, skill.yaml and every reference, schema and template. Verify discovery through its actual skill search tool, verify all files and exact pinned revision. If external copying is blocked, stop installation and report the restriction; do not reconstruct from headings. Native Agent Skills uses the hyphenated directory name; Muse registration may differ.

## Codex / Claude Code / other native skill hosts
Use the host's documented Agent Skills installation directory and name entire-audit. Verify the skill is discoverable and can read references. For chat-only agents, use the repository link or attach the complete reviewed skill; a link without retrieval is insufficient. No host-specific installation is claimed tested; see COMPATIBILITY.md.

Invoke: Use Entire Audit on this project, audit only. Optional: suggest_features=true; competitor_research=true. Do not provide passwords or tokens in chat. Fixes require separate scoped approval.
