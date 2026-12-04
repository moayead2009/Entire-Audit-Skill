# Release candidate verification

Baseline tested: c1e4be5ca8ae71d5030d5ff7e7d45c1599c478bc. This is a documented verification checkpoint, not a stable-release certification.

| Check | Result |
|---|---|
| GitHub tree | 44 files at tested baseline |
| Original section headings | All 164 base/expansion headings retained; exact heading order compared during update |
| Reference index | All 164 ranges verified against committed source text |
| Frontmatter and size | Static metadata checks passed; 94-line entry point at tested baseline |
| Fixture arithmetic | 12 required, 14 total, 10 executed; reconciled |
| Safety defaults | Audit-only; optional suggestions/benchmarking and production writes disabled |
| Selected local Markdown links | 23 resolved against the GitHub tree |
| Deterministic policy unit tests | 13/13 passed with Node; both local test source Git blob hashes exactly matched committed files |
| Prior history pattern screening | 17 historical text snapshots checked for common recognizable credential formats; zero matches in those snapshots |
| GitHub Actions | Workflow configured; no completed run verified |
| Full native agent tests | Not run; no host marked verified |
| Full history secret scanner | Not run; limited patterns cannot establish a clean history |
| Stable release | Not published; verification prerequisites incomplete |

The local execution environment could not resolve github.com for a full clone. The static checks above were run directly against retrieved GitHub content, and policy test files were reproduced locally and hash-verified before executing. These are selected checks, not a full execution of the repository validator or a proof of AI behavior. Native install/evaluation, independent review, full security scan and stable-release gate remain open. See RELEASE-CHECKLIST.md.
