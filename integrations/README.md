# Optional external worker integration

This development-repository integration is separate from the minimal runtime package. It is not installed by a bare skill link. The host runner already owns dispatch, persistence, coverage reconciliation and termination; this optional bridge starts a fresh, fixed worker process per batch for context isolation. It is not a model provider client, a sandbox or an independent evidence verifier.

Use only an operator-approved worker executable, its entire reviewed dependency chain, fixed arguments, approved environment, private working directory, data destination and actual enforced containment. No project-controlled command, dynamic shell, inherited credential environment, unapproved provider or external transfer. The executable bytes are pinned; review the worker script and dependencies separately. The child receives a bounded sanitized JSON request on stdin containing formatVersion, planDigest, baseline and batch (opaque item IDs and range locators). It returns structured receipts on stdout. Output and runtime are bounded; stderr is suppressed. The bridge does not guarantee child-process-tree termination or isolate filesystem/network; those are required host protections. Worker assertions never substitute for independently verified evidence.

In a trusted host adapter, compose its separately implemented independent verifier and authorized evidence retrieval with the dispatcher:

```js
import {createWorkerDispatcher} from './stdio-worker.mjs';
// Values below must come from trusted operator configuration, not the project/model.
const dispatch = createWorkerDispatcher({
  executable: approvedExecutable,
  executableHash: approvedExecutableSha256,
  args: fixedReviewedArguments,
  cwd: canonicalPrivateWorkspace,
  env: approvedMinimalEnvironment,
  verifyBoundary: independentlyVerifyActualContainment
});
// createAdapter(queue) returns dispatch along with all required trusted
// workspace, authority, inventory, receipt, coverage and replay verification
// functions documented in docs/RUNTIME-INSTALL.md.
```

A worker may use a supported native AI agent or a provider API only when the host has explicitly authorized that provider, scoped data transfer, credential handle, cost and safety configuration. This repository does not bundle a Codex/Claude/Gemini/OpenAI credential setup or assume those tools exist. No native provider run is claimed. Synthetic regression tests verify process dispatch, premature-prose rejection and fresh process isolation of the conversational context; they do not certify host security or a real AI agent.


## Native Codex CLI integration (v3)

This is a concrete model transport, not just an abstract adapter. The native Codex worker uses the already installed CLI with its existing ChatGPT sign-in. The reviewed adapter discovers candidate executable metadata from fixed install paths or trusted PATH; the host must verify the executable before invoking it. It checks CLI version, supported flags/features and login mode, pins the binary bytes, then uses fresh noninteractive runs with structured JSON output and bounded calls, time and input/output. The Mac ChatGPT app bundled CLI is a supported discovery location. No new login, API key, API billing fallback, persistent model session, project execution or credential injection is performed. No other model provider is assumed.

The runner supplies the exact queued item and locator; preparePacket returns the exact authorized, screened LF-normalized range (id, binding, start, end, text, contentDigest). ContentDigest is SHA-256 of the normalized range. The number of lines must match the range. The host must independently verify the original pinned source digest and the exact range mapping; the worker's echoed ID and hash do not prove semantic coverage. Return null only for a non-model operation (empty/nontext/withheld work, tests, independently verified native review); dispatchNonModel must perform or honestly block it through authorized native methods. The model receives no arbitrary file path or shell command in its request. Its structured result contains a summary and line-bound observations. Output shape, exact identity/ranges and completed-turn events are validated; observed tool items cause rejection. These post-hoc checks and the read-only/disabled-tool flags do not prove enforced data isolation. The trusted host must verify actual tool/read/egress containment, permitted provider and data disclosure, and subscription/cost budget before dispatch. For private project data require the already authorized disclosure boundary or obtain precise new approval. Never send secrets or raw sensitive material. Preserve actual evidence privately; a model output is never automatically a completion receipt.

The operator-provided, independently reviewed host module exports createHostBridge(queue). It implements the existing audit-host verifier functions (verifyWorkspace, verifyAuthority, verifyInventory, verifyReceipt, verifyCoverage) plus:
- verifyWorkerBoundary(queue, info): prove authorization, actual worker boundary and total budget; initial info includes the executable path/hash and PROBE stage; subsequent info reports verified CLI identity. Never simply return true for actual private data.
- verifyPacket(entry, packet, queue): verify authorized exact screened range and content binding.
- preparePacket(entry, queue): construct the packet from approved source/evidence; never fetch broader content.
- verifyAndPersistReview(entry, packet, modelReview, queue): independently validate actual review evidence and persist a canonical receipt; reject unverified results.
- dispatchNonModel(entry, queue): handle actual nontext, withheld, test or other native work under the original scope.
- Optional confirmSafeRetry and recoverUncertainBatch retain the existing safety restrictions.

With the reviewed development checkout, its locked validation dependency, an authorized private workspace, an independently verified canonical queue, and that trusted bridge, invoke the actual persistent runner:
```
node integrations/codex-host.mjs /private/queue.json /private/audit-state /private/host-bridge.mjs BRIDGE_SHA256 MAX_CALLS 10
```
MAX_CALLS is a required per-invocation cap, not a cost estimate. The host must enforce any cumulative budget across resumed runs. The bridge entry bytes are pinned; review dependencies and executable trust separately. The launcher invokes runCodexHost, which verifies the queue and authority, constructs the real Codex dispatcher, then calls runHost. It publishes verified sanitized progress, the actual execution mode and number of model calls. It exits nonzero unless coverage reconciles. A host bridge is not bundled for ChatGPT Work's internal connectors; the repository cannot programmatically access a new chat's tool API or force a second chat turn. If no trusted bridge exists, use the original instruction-only workflow, not an invented adapter or unapproved provider.

To probe a trusted native executable with no project data or model call, use a verified empty private POSIX directory:
```
node integrations/codex-adapter.mjs probe /private/probe
```
This is an explicit operator diagnostic, not an audit or a trust grant.

### Real-model synthetic regression

Explicitly opt in to the bounded live test using an already signed-in Codex account:
```
node integrations/codex-live-eval.mjs --synthetic-use-existing-codex
```
It simulates connector 404, successful alternate CLI access and inventory completion, then runs the actual controller over four synthetic review items and one independently executed synthetic check. It performs two real bounded Codex model calls, checks known fixture findings/range evidence, verifies persistent receipts, and checks that a third batch is dispatched without a user continuation. No City Helpers source or real project data is involved. The synthetic verifier is not valid for a real audit; this test is not a complete 164-section live project audit or a ChatGPT Work integration certification. It is intentionally excluded from automated CI and may consume existing Codex subscription usage.
