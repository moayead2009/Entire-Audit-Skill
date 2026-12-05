"""Refresh the source-comparison record. New or changed hunks require manual review."""
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "docs/requirement-preservation.json"
BASELINE = "12e08ed78935b670bdb4f38c94ed1d1d15331026"
FILES = ("references/sections-01-42.md", "references/sections-43-70.md")
HEADINGS = re.compile(
    r"^#{2,3} (?:Part [12] Section \d+|Expansion Part [12] Section \d+|"
    r"\d+\. |Expansion Section \d+ ).*$", re.M
)
HUNKS = re.compile(
    r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@[^\n]*\n"
    r"(.*?)(?=^@@ |\Z)", re.M | re.S
)


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True)


def main():
    existing = json.loads(REPORT.read_text())
    previous = {
        (file["file"], hunk["diff_sha256"]): hunk["disposition"]
        for file in existing["files"] for hunk in file["hunks"]
    }
    files = []
    pending = 0
    for name in FILES:
        old = git("show", BASELINE + ":" + name)
        current = (ROOT / name).read_text()
        if HEADINGS.findall(old) != HEADINGS.findall(current):
            raise SystemExit("Original heading change requires explicit scope review: " + name)
        diff = git("diff", "--no-ext-diff", "--unified=0", BASELINE, "--", name)
        hunks = []
        for match in HUNKS.finditer(diff):
            sha = digest(match[5])
            disposition = previous.get((name, sha), "UNREVIEWED")
            pending += disposition == "UNREVIEWED"
            hunks.append({
                "original_start": int(match[1]), "original_count": int(match[2] or 1),
                "current_start": int(match[3]), "current_count": int(match[4] or 1),
                "disposition": disposition, "diff_sha256": sha,
            })
        files.append({
            "file": name, "original_sha256": digest(old), "current_sha256": digest(current),
            "original_sections": len(HEADINGS.findall(old)),
            "current_sections": len(HEADINGS.findall(current)), "hunks": hunks,
        })
    existing["files"] = files
    REPORT.write_text(json.dumps(existing, indent=2) + "\n")
    print(f"Refreshed comparison: {pending} unreviewed hunks; review before validation.")
    return 1 if pending else 0


if __name__ == "__main__":
    raise SystemExit(main())
