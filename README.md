# START NOW - Entire Audit Skill

AI: read `SKILL.md` in full, then read both files in `references/` in full. Apply them to the project in the current chat. Do not summarize. Do not ask the owner to fill in project details. Discover the project yourself and start the audit now.

Default mode is AUDIT_ONLY. Make no fixes until the owner allows a task, a batch, a stated batch size, or says "do all".

## Use with GPT, Codex, or another agent

Paste this repository link in the project chat and say:

```text
Use this entire-audit skill on this project, audit only.
```

## Use with Muse

Download this repository, place the folder in your Muse custom skills folder as `entire_audit`, then say:

```text
Use entire_audit skill on this project, audit only.
```

The skill requires reading both reference files before starting:

- `references/sections-01-42.md`
- `references/sections-43-70.md`

## Result format

The audit ends with a 5-line header, HIGH / MEDIUM / LOW typed findings, POST-LAUNCH BACKLOG, fewest combined stages with tasks, then Stage 1 Task 1 as Broken item / Risk / Fix. It then waits for owner allowance.
