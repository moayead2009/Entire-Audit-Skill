# Trusted native executable adapter

This experimental redesign separates the short startup control plane, the passive runtime package, and a separately reviewed **trusted host adapter**. It is not an arbitrary-code sandbox, a credential broker, a connector service, or an autonomous cross-platform agent. It does not give an AI new access rights. Use native host alternatives for unsupported surfaces and retain the original enforcement and approval rules.

## Supported executable workflow

The adapter is shipped in the reviewed repository's adapters directory, not in the default passive runtime archive. Authenticate the complete immutable source and adapter before running it. The host, not the owner typing additional commands, prepares the exact private scope from authorized project metadata and actual available tools.

| Command | Actual operation |
|---|---|
| verify-runtime | Verify every runtime file against the externally retained manifest digest and exact file set. |
| probe-access / resolve-source | Execute fixed authenticated GitHub API metadata requests or read-only operations against a verified simple local bare Git authority; compare existing checkouts without executing their Git configuration. |
| discover-ssh | Parse only explicitly authorized static configuration/include files and existing trust metadata, including hashed known_hosts entries. No live SSH authentication, no key contents or new trust. Unsupported directives remain blocked. |
| prepare-static | Re-probe authority, validate the independently approved exact plan digest, create new private POSIX storage, test synthetic restrictions, acquire verified Git blobs or select explicit local root, run the restricted screening and inspection helpers, reconcile inventory, retain receipts. |
| reconcile-inventory | Reverify retained receipt, immutable tree metadata, screening manifest and actual snapshot bytes; report counts, never infer semantic completion. |
| inventory-page | Page all authoritative tracked entries, including withheld/missing entries, by opaque IDs. |
| structure-page | Page fixed vocabulary structural indicators for eligible screened code and some verified acquired withheld code. Not full semantic review or redacted raw code. |
| detect-runtime | Read verified screened manifests; identify known stack/dependency/service/lock requirements. No application code execution, installation or runtime readiness claim. |

## Scope and trust

The launcher must independently establish exact existing authority and the real approved setup decision. Scope/plan/receipt hashes bind the reviewed bytes; anyone able to create a hash could create a matching document, so they are NOT authentication, permission grants or enforcement. Do not expose the raw scope, manifests, paths, credentials, native stdout/stderr or acquired content to the model. Retain independent digests in the host's private session. Execute the reviewed adapter only in an appropriate trusted setup context; do not put untrusted project code into it. Use quiescent sources and protected private storage. On POSIX, preparation verifies owner-only permissions and rejects unverified macOS ACLs. Windows preparation needs the existing verified native Windows ACL and restricted-helper route; this adapter does not claim Windows ACL enforcement. Metadata operations do not require Node's permission flag; the static preparation path requires a compatible reviewed restricted Node implementation (tested Node 24). A host without Node or with no native adapter may use genuinely equivalent verified native tools; do not silently use advisory permissions.

The scope is a private JSON object with project and round opaque IDs; exact authority; authorized checkout candidates; canonical reviewed executable locators; and, for setup, an already private workspace parent and unused destination name. It may include a verified runtime package locator and independently retained manifest digest. The exact GitHub authority is kind github with locator owner/repository and optional intended ref; authenticate through the existing native client profile, using the authorized home locator and optional approved ghConfig locator. A local-bare authority must be a simple existing authorized bare Git repository with no unsafe config/alternate object store. Explicit local-only scope uses authority null, localOnly true and one selected checkout. No checkout command is executed in existing project roots. Unsupported Git index/config/object formats, larger limits and unsupported archives are explicit blockers rather than implicit fallback. For GitHub acquisition, the adapter verifies every materialized regular file against the pinned Git blob ID; links/submodules are not followed or executed and remain explicit inventory obligations. Private acquisition is permitted only by the exact approved plan; no raw source goes to the conversation.

A scope for remote configuration metadata may include sshProfiles, each containing id, approved alias, authorityHost, authorityPort, associationRef, exact config, explicitly authorized includes, home, trustFiles and identityLocators. Identity locators are compared only as metadata, never opened. No username is guessed. Static parsing deliberately rejects unsupported Match or command-capable directives; a hashed trust match is only a candidate, not strict host authentication. Native SSH authentication and effective remote scope verification remain separate verified operations. Never circumvent a tool denial.

## Commands for the trusted host

Resolve placeholders automatically from the selected project and actual authorized host capabilities. The owner only supplies necessary project/method choices and exact approval, not routine shell commands or technical configuration. These are fixed argument-vector interfaces; do not interpolate untrusted text into a shell.

    node adapters/audit-ctl.mjs verify-runtime "$runtime" "$independent_manifest_sha256"
    node adapters/audit-ctl.mjs probe-access "$private_scope_file" "$scope_sha256"
    node adapters/audit-ctl.mjs discover-ssh "$private_scope_file" "$scope_sha256"
    node adapters/audit-ctl.mjs prepare-static "$private_scope_file" "$scope_sha256" "$owner_approved_plan_sha256"
    node adapters/audit-ctl.mjs reconcile-inventory "$private_scope_file" "$scope_sha256" "$retained_receipt_sha256"
    node adapters/audit-ctl.mjs inventory-page "$private_scope_file" "$scope_sha256" "$retained_receipt_sha256" 1 100
    node adapters/audit-ctl.mjs structure-page "$private_scope_file" "$scope_sha256" "$retained_receipt_sha256" F-000001 1 50
    node adapters/audit-ctl.mjs detect-runtime "$private_scope_file" "$scope_sha256" "$retained_receipt_sha256"

Use the actual returned next_start or next_start_line until the requested inventory or range is fully accounted for, without sampling. Structural indicators cannot establish semantic review; sensitive/unsupported ranges remain outstanding. Revalidate actual permission and identity boundaries separately; the adapter's receipts alone cannot make an unrestricted AI shell a selectable read-only route. A changed plan or baseline needs a newly reviewed exact approval, and no overwrite of a previous workspace is permitted.

## Known incomplete capabilities

The current executable implementation covers GitHub and verified local bare/current/local-only source preparation, not arbitrary providers or host connectors. It does not automatically obtain new permissions, perform live SSH authentication, run production observation, install locked application dependencies, boot an arbitrary project's real application, run browser/database tests against that application, perform full semantic review or autonomously operate every native agent host. It does not offer Python parity or certify all Node versions/OSes. The original security and full-audit contracts remain mandatory. A real application runtime requires a reviewed, approved stack-specific plan and actual isolated startup/readiness evidence, not a generated plan or generic Docker smoke test. Do not merge or promote the experimental redesign as complete before those gaps, native fresh-conversation evaluations and independent security reassessment are resolved.
