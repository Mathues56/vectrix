"""Scan tracked files and committed history for credential material.

This is a defensive, offline check: it looks for high-signal credential shapes
(GitHub/OpenAI/AWS tokens, private-key headers, inline URL credentials) and for
files that should never be committed. It never prints or stores the matched
secret value -- only the path, line number and a category label.

Run locally with `python scripts/security_scan.py`. The Quality Gate runs it in
CI so a new secret is caught at review time.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# (label, compiled pattern). Patterns match the credential shape; the report
# never echoes the matched text.
PATTERNS = (
    ("GitHub token",
     re.compile(rb"\bgh[pousr]_[A-Za-z0-9]{20,}\b|github_pat_[A-Za-z0-9_]{20,}")),
    ("OpenAI-style key", re.compile(rb"\bsk-[A-Za-z0-9]{32,}\b")),
    ("AWS access key", re.compile(rb"\bAKIA[0-9A-Z]{16}\b")),
    ("Google API key", re.compile(rb"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("Slack token", re.compile(rb"\bxox[baprs]-[A-Za-z0-9-]{10,}")),
    ("Private key header",
     re.compile(rb"-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----")),
    ("Inline URL credential",
     re.compile(rb"[a-z][a-z0-9+.-]*://[^\s:/@\"']+:[^\s/@\"']+@", re.IGNORECASE)),
)

# Paths that must never be tracked.
FORBIDDEN_NAMES = (
    re.compile(r"(^|/)\.env(\.|$)"),
    re.compile(r"(^|/)\.npmrc$"),
    re.compile(r"(^|/)\.pypirc$"),
    re.compile(r"(^|/)id_rsa$"),
    re.compile(r"\.pem$"),
    re.compile(r"credentials\.json$"),
    re.compile(r"secrets\.json$"),
    re.compile(r"\.sqlite$"),
    re.compile(r"\.(?:sql|db)$"),
)

# Files whose only matches are detection literals or test fixtures.
ALLOWLIST = {
    "scripts/security_scan.py",
    "scripts/packaging/build_distribution.py",
    "tests/distribution/test_distribution.py",
}

# Binary-ish extensions are skipped: patterns are text-oriented.
SKIP_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".woff", ".woff2", ".ico"}


def tracked_files() -> list[str]:
    out = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT)
    return [n.decode("utf-8") for n in out.split(b"\0") if n]


def scan_tree() -> list[dict]:
    findings: list[dict] = []
    for rel in tracked_files():
        for pattern in FORBIDDEN_NAMES:
            if pattern.search(rel):
                findings.append({"kind": "forbidden-file", "path": rel,
                                 "detail": pattern.pattern})
                break
        if rel in ALLOWLIST or Path(rel).suffix.lower() in SKIP_SUFFIXES:
            continue
        path = ROOT / rel
        if not path.is_file():
            continue
        data = path.read_bytes()
        for label, pattern in PATTERNS:
            for match in pattern.finditer(data):
                line = data.count(b"\n", 0, match.start()) + 1
                findings.append({"kind": label, "path": rel, "line": line})
    return findings


def scan_history(limit: int = 500) -> list[dict]:
    """Scan added lines in recent commits, skipping allowlisted files.

    Values are never emitted. Matches are reported against the file the diff
    hunk belongs to so allowlisted detection literals do not raise alarms.
    """
    findings: list[dict] = []
    try:
        log = subprocess.check_output(
            ["git", "log", f"-n{limit}", "-p", "--no-color", "--all",
             "--diff-filter=ACMR"],
            cwd=ROOT, stderr=subprocess.DEVNULL,
        )
    except subprocess.CalledProcessError:
        return findings

    current = None
    for raw in log.split(b"\n"):
        if raw.startswith(b"+++ b/"):
            current = raw[len(b"+++ b/"):].decode("utf-8", "replace")
            continue
        if raw.startswith(b"--- a/"):
            continue
        if not raw.startswith(b"+") or raw.startswith(b"+++"):
            continue
        if current in ALLOWLIST:
            continue
        added = raw[1:]
        for label, pattern in PATTERNS:
            if pattern.search(added):
                findings.append({"kind": label, "path": current or "(unknown)",
                                 "line": None,
                                 "detail": "match present in added history line"})
    return findings


def main() -> int:
    findings = scan_tree() + scan_history()
    if findings:
        for item in findings:
            where = item["path"]
            if item.get("line"):
                where += f":{item['line']}"
            print("SECURITY FINDING:", item["kind"], "->", where)
        print(f"Security scan: FAIL ({len(findings)} findings). Secret values are never printed.")
        return 1
    print("Security scan: PASS (no credential shapes or forbidden files found)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
