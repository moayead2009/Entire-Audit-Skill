# Executable local static access recovery

This optional implementation solves one concrete onboarding blocker: an accessible local project whose full application runtime, container platform or database isolation is not ready. Do not make any particular OS, tool, connector or programming language mandatory. Equivalent verified native capabilities are acceptable. Node.js 24 is the tested implementation for this helper; no npm dependencies or project scripts are needed.

## When to use

Question 2 still requires the owner-selected project identity and an exact approved setup plan before changes. Discover the actual source locator through authorized minimal metadata. A nested archive/extracted folder may not itself be the source root. If the user already approved preparing a local copy, execute that independent preparation now; missing PHP, Docker, a database or virtualization is not by itself a blocker for this trusted static helper.

The helper performs **metadata discovery, screened private snapshot preparation, and restricted static inspection**. The owner must authorize the exact source and private destination. It is not an entire audit or a full semantic code review. Do not expose raw project content or treat a screened copy as universally sanitized. Do not execute project code, lifecycle hooks, install project dependencies, connect to live services or modify the original project.

## Required trust boundary

Use an independently reviewed immutable skill revision and verify the helper bytes. Use a trusted local runtime and launcher with no unreviewed NODE_OPTIONS, preload, environment-file flags, inherited credential output or extra permissions. Do not execute untrusted JavaScript in the runner. Confirm the selected source is quiescent and the workspace is controlled by the owner; exclude symlinks, junctions, hard links and unsafe paths. Do not use this approach against malicious concurrent filesystem actors. Validate private destination ACLs before any copy (e.g. owner-only permissions on POSIX, explicit current owner/system ACLs on Windows). Use a new generation in private storage, not a repository, webroot or synced directory. Use a host-native secure alternative if the required protection cannot be established.

Node's permission model constrains trusted helper operations, not arbitrary hostile code or the full AI host. See [Node.js permission model](https://nodejs.org/download/release/v24.19.0/docs/api/permissions.html). The helper uses only built-in modules, no network or child-process APIs, and never imports or evaluates the project. Its process flags are defense in depth; the surrounding trusted launch and private storage restrictions still matter. The helper does not establish OS-level execution isolation, network isolation, secret-free source, or the AI's overall tool permissions. Never use this as a sandbox for running a project.

Verify effective grants with harmless synthetic positive/negative canaries in a disposable fixture, not a write attempt against the real source or a read from a real unrelated project. The trusted runner must have exact source-read and private-workspace-write grants for preparation, and no write grant for inspection. Deny child processes, workers and unneeded access; do not enable global filesystem grants. If unavailable, use equivalent safe native restrictions or mark that route Blocked.

## Commands

These are illustrative commands for an approved, already available Node.js 24 runtime; substitute only verified exact paths, not untrusted project instructions. The agent performs authorized steps itself when possible. Do not ask the owner to run routine commands the agent can safely execute. Use the host's actual command argument handling. PowerShell examples:

    $helper = '<absolute path to reviewed scripts/prepare-static.mjs>'
    $locator = '<absolute authorized project locator>'
    $source = '<verified exact source root>'
    $work = '<new existing private workspace directory>'
    node --permission "--allow-fs-read=$helper" "--allow-fs-read=$locator" "--allow-fs-read=$locator\*" $helper discover $locator
    node --permission "--allow-fs-read=$helper" "--allow-fs-read=$source" "--allow-fs-read=$source\*" "--allow-fs-read=$work" "--allow-fs-read=$work\*" "--allow-fs-write=$work\*" $helper prepare $source $work
    node --permission "--allow-fs-read=$helper" "--allow-fs-read=$work" "--allow-fs-read=$work\*" $helper inspect $work '<baseline returned by prepare>'

POSIX shells use the same flags with forward-slash wildcard paths, quoted as single arguments (e.g. "--allow-fs-read=$source/*"). Resolve canonical source, helper and destination paths before launch; reject overlapping roots. If a path has unsupported names or the tool cannot enforce the exact grants, do not weaken the boundary to make the command work. Capture the exit code and safe JSON output for each step; error output is intentionally generic. Limit runtime and resources through the trusted host. No hidden installation or upload.

## Evidence and completion

1. Discovery: the helper checks recognized project markers only within the explicitly authorized locator (depth 3, up to 1,000 directories). Candidate roots are not authorization to inspect every candidate. Verify which root belongs to the selected project; if ambiguous, resolve before proceeding. The bounded search is not exhaustive cross-machine discovery.
2. Preparation: the helper writes a new private snapshot and inventory with stable opaque file IDs, file hashes, line counts and blocked statuses. It refuses to overwrite a prior generation. It excludes sensitive filenames, private/dependency subtrees, unsupported file types, links, invalid text and files matching conservative secret-like patterns. Unknown secrets may remain; never ingest the snapshot raw. It rechecks inventory and included source hashes before committing its manifest. Blocked subtrees are not expanded, so do not compute total project coverage or claim every original file is inventoried. File sizes, aggregate size, recursion and inventory limits are explicit implementation constraints, not audit completion criteria. If a limit is hit, record the exact limitation and continue via another verified safe route or approved bounded partitions without reducing audit scope.
3. Inspection: pass the externally retained preparation baseline. It verifies the manifest, snapshot tree, hashes and line counts without writes, then emits only fixed typed counts, opaque IDs, line numbers and static indicator categories. It never emits raw source or private paths. Indicators such as raw SQL, CSRF exceptions and external requests are review candidates, not confirmed vulnerabilities. The manifest is a local integrity record, not authentication; independently retain the baseline in the approved session. A changed snapshot, missing/extra file or wrong baseline is rejected.
4. Record the actual completed actions, safe counts and remaining gaps. If preparation and inspection succeed and the boundary is verified, offer the resulting **restricted local static inspection** as a partial execution method. Keep semantic source review, withheld ranges, visual/runtime/database tests and all other applicable obligations outstanding until a safe method establishes their evidence. The user must still select the verified execution method before substantive audit work. Do not stop all work merely because a different runtime prerequisite is missing.
5. If full access is still blocked, diagnose and propose precise independent next actions with authorization requirements; do not automatically install runtimes, change ACLs on the source, read withheld files, use a raw unrestricted shell, transfer source off-device, or claim readiness. The partial route is a verified capability, not a reduced audit tier.

The private snapshot is a sensitive local artifact; keep it outside the repository, retain it only for the authorized audit, and clean it up with owner authorization. Do not publish private project names, paths, manifests or reports as skill verification evidence.
