# Release checklist

- Static validator passes at exact revision.
- Verify full original base and expansion sections and no requirement loss; review conflicts and safety.
- Run all agent evaluation scenarios on intended hosts, including actual isolated fixture and independent review; verify actual scoped read-only access, denied synthetic cross-project reads and writes, pre-ingestion protection, hostile metadata/source, egress isolation, pinned revision, and denied permission expansion; record evidence and platform versions. Do not infer enforcement from instructions or helper tests.
- Verify links, install from pinned revision, Markdown report, checkpoints and authorization.
- Scan full Git history using a maintained secret scanner in a trusted local environment; redact output; rotate any exposed credentials. Never claim a clean history from pattern checks alone.
- A clearly labeled prerelease may be published after structural, policy, synthetic and secret-scanning checks pass, with explicit limitations. Only after all required native and independent verification may a stable version tag and GitHub Release be published.
- Public promotion must describe release-candidate limitations prominently and must not claim safe unrestricted/production use or universal native compatibility. Optional promotion: set repository social preview using assets/social-preview.png, enable Discussions, publish a clearly labeled synthetic demo and list the release candidate in the public directory. Do not present mock demos as real execution.

Record the exact immutable candidate SHA, GitHub Actions run, test count, install layout verification, full-history scan scope and external security assessment in the release evidence. Do not require a source file to contain its own commit hash; a signed/tagged release note or separate evidence record referencing the verified revision is appropriate. Tiered reduced-audit modes are intentionally not release criteria. External HIGH findings must be independently reassessed or formally resolved with defensible evidence before stable publication.

- Build the reviewed runtime-only package, verify every copied file hash and 164 original sections, verify no developer fixture/test/CI/browser process launch or lifecycle scripts are included, and test actual host installation from that package before claiming native support. Scan the full source and runtime package separately, disclose both results, and never treat static findings as automatically confirmed exploits or a clean runtime scan as proof of whole-agent safety.
