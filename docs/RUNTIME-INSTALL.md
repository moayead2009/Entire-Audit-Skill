# Reviewed runtime-only installation

The skill is GPL-3.0-only; retain LICENSE and NOTICE.md in the runtime distribution. Earlier MIT grants and third-party licenses remain intact. The public GitHub repository is the development source, including automated fixtures, maintenance scripts, demo generation and CI. It is not the minimal executable installation. A bare repository link starts onboarding; it never authorizes downloading or running these developer utilities.

For native installation, verify a full immutable reviewed source commit and build or copy only the explicit runtime file set in runtime-files.json. This preserves all 164 indexed original sections, all governing rules, schemas, templates and optional runtime helpers; it excludes tests, CI, demo/browser launch, development scripts and repository metadata. The approved runtime helpers contain no child-process or network APIs. The executable local static recovery helper may write only an explicitly approved private snapshot through its verified trusted-process boundary; see [local static access recovery](STATIC-SETUP.md). It does not execute project code. They are not whole-host security boundaries. The optional Ajv-dependent helpers require separately approved locked dependencies; ordinary text-based skill use requires no package installation or Node.

A maintainer or trusted local developer can reproduce a package from the reviewed checkout (Node 22+ only for this optional developer operation):

    node scripts/runtime-package.mjs /private/new/entire-audit

Choose a new directory outside the source checkout. The builder accepts only its fixed allowlist and writes RUNTIME-MANIFEST.json with each included file's source name, byte count and SHA-256. The runtime-package.json source is copied as package.json without development or lifecycle scripts; the lockfile remains pinned. Review the manifest against the trusted source revision before installing. A manifest is an integrity inventory, not an independent signature or safety certification. Alternatively copy the listed files manually from the pinned source, mapping runtime-package.json to package.json. Do not copy the build script, tests, demo tools, .git, or developer workflows. An official packaged release, when available, must be independently verified against its source commit.

Use your host's documented project-local skill directory and existing authorized access. AUDIT_ONLY is an instruction, not a sandbox. Ordinary source inspection may use existing exact nonmutating reads; prefer enforced read-only access and disclose when absent. Restricted sanitized exports are optional fallbacks. For sensitive/live data and executable tests require actual appropriate filtering and isolation. Never disable host security to install or use the skill.

The runtime package is not a native-host certification. The external security assessment and end-to-end agent enforcement are separate requirements.
