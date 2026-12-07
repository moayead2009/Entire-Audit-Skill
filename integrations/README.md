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
