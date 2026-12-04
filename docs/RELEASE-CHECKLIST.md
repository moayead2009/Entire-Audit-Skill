# Release checklist

- Static validator passes at exact revision.
- Verify full original base and expansion sections and no requirement loss; review conflicts and safety.
- Run all agent evaluation scenarios on intended hosts, including actual isolated fixture and independent review; record evidence and platform versions.
- Verify links, install from pinned revision, Markdown report, checkpoints and authorization.
- Scan full Git history using a maintained secret scanner in a trusted local environment; redact output; rotate any exposed credentials. Never claim a clean history from pattern checks alone.
- A clearly labeled prerelease may be published after structural, policy, synthetic and secret-scanning checks pass, with explicit limitations. Only after all required native and independent verification may a stable version tag and GitHub Release be published.
- Optional promotion: set repository social preview using assets/social-preview.png, enable Discussions, publish a clearly labeled synthetic demo and list the release candidate in the public directory. Do not present mock demos as real execution.
