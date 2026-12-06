# Reviewed runtime-only installation

The skill is GPL-3.0-only; retain LICENSE and NOTICE.md in the runtime distribution. Earlier MIT grants and third-party licenses remain intact. The public GitHub repository is the development source, including automated fixtures, maintenance scripts, demo generation and CI. It is not the minimal executable installation. A bare repository link starts onboarding; it never authorizes downloading or running these developer utilities.

For native installation, verify a full immutable reviewed source commit and build or copy only the explicit runtime file set in runtime-files.json. This preserves all 164 indexed original sections, all governing rules, schemas, templates and optional runtime helpers; it excludes tests, CI, demo/browser launch, development scripts and repository metadata. The approved runtime helpers contain no child-process or network APIs. The executable local static recovery helper may write only an explicitly approved private snapshot through its verified trusted-process boundary; see [local static access recovery](STATIC-SETUP.md). It does not execute project code. They are not whole-host security boundaries. The optional Ajv-dependent helpers require separately approved locked dependencies; ordinary text-based skill use requires no package installation or Node.

A maintainer or trusted local developer can reproduce a package from the reviewed checkout (Node 22+ only for this optional developer operation):

    node scripts/runtime-package.mjs /private/new/entire-audit

Choose a new directory outside the source checkout. The builder accepts only its fixed allowlist and writes RUNTIME-MANIFEST.json with each included file's source name, byte count and SHA-256. The runtime-package.json source is copied as package.json without development or lifecycle scripts; the lockfile remains pinned. Review the manifest against the trusted source revision before installing. A manifest is an integrity inventory, not an independent signature or safety certification. Alternatively copy the listed files manually from the pinned source, mapping runtime-package.json to package.json. Do not copy the build script, tests, demo tools, .git, or developer workflows. An official packaged release, when available, must be independently verified against its source commit.

Use your host's documented project-local skill directory and existing restricted permissions. Do not give an unrestricted AI access to a personal computer or production credentials. AUDIT_ONLY is an instruction, not a sandbox. If the host cannot enforce project-scoped read-only access, pre-ingestion filtering, and isolated synthetic execution, use a restricted sanitized export or block the affected checks. Never disable host security to install or use the skill.

The runtime package is not a native-host certification. The external security assessment and end-to-end agent enforcement are separate requirements.

## Verify a built passive runtime package

The trusted packager prints the SHA-256 digest of the complete runtime manifest. Independently retain it together with the reviewed immutable source identity. From a separately authenticated reviewed copy of scripts/verify-runtime.mjs, run the verifier with the canonical runtime directory and that retained manifest digest. The verifier rejects incomplete manifests, extra/missing/modified files and unsafe paths/links. A manifest stored only in the package, or a verifier authenticated only by itself, is not a trust root. Verify before any dependency installation. The experimental native adapter is a separate reviewed source component, not part of the passive runtime package; see [native adapter usage](NATIVE-ADAPTER.md).
