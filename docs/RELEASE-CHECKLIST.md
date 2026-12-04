# Release checklist

- Static validator passes at exact revision.
- Verify full original base and expansion sections and no requirement loss; review conflicts and safety.
- Run all agent evaluation scenarios on intended hosts, including actual isolated fixture and independent review; record evidence and platform versions.
- Verify links, install from pinned revision, Markdown report, checkpoints and authorization.
- Scan full Git history using a maintained secret scanner in a trusted local environment; redact output; rotate any exposed credentials. Never claim a clean history from pattern checks alone.
- Only after all required verification, create annotated version tag and GitHub Release with changelog, tested matrix and limitations. Do not publish stable release before gates pass.
- Optional promotion: render assets/social-preview.svg to PNG and set repository social preview, Discussions, demo recording and directory submission after host compatibility is verified. Do not present mock demos as real execution.
