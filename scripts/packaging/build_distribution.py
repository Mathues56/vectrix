from __future__ import annotations

import hashlib
import json
import subprocess

from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]

REPORT = ROOT / "reports" / "distribution" / "manifest.json"

ALLOWED_ROOTS = (
    "components/",
    "dashboards/",
    "collections/",
    "apps/explorer/",
    "packages/cli/",
    "licenses/",
)

ALLOWED_EXTENSIONS = {
    ".html",
    ".css",
    ".js",
    ".mjs",
    ".json",
    ".svg",
    ".md",
    ".py",
    ".txt",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".woff",
    ".woff2",
}

BLOCKED_NAMES = {
    ".git",
    ".env",
    ".npmrc",
    ".pypirc",
    "credentials.json",
    "secrets.json",
    "node_modules",
    "__pycache__",
}

MAX_FILE_SIZE = 25 * 1024 * 1024

SECRET_PATTERNS = (
    b"-----BEGIN PRIVATE KEY-----",
    b"-----BEGIN RSA PRIVATE KEY-----",
    b"-----BEGIN OPENSSH PRIVATE KEY-----",
)


def tracked_files():
    result = subprocess.check_output(
        ["git", "ls-files", "-z"],
        cwd=ROOT,
    )

    tracked = [
        name.decode("utf-8")
        for name in result.split(b"\0")
        if name
    ]

    # Include files that are staged or awaiting their first commit but are
    # present in the working tree and not ignored. This keeps the audit
    # inventory accurate before the commit that introduces them.
    pending = subprocess.check_output(
        ["git", "ls-files", "-z", "--others", "--exclude-standard"],
        cwd=ROOT,
    )

    tracked.extend(
        name.decode("utf-8")
        for name in pending.split(b"\0")
        if name
    )

    return sorted(set(tracked))


def inspect_file(relative):
    source = ROOT / relative

    if not relative.startswith(ALLOWED_ROOTS):
        return None, "outside-distribution-scope"

    if any(
        part.lower() in BLOCKED_NAMES
        or part.lower().startswith(".env.")
        for part in Path(relative).parts
    ):
        return None, "blocked-name"

    if source.suffix.lower() not in ALLOWED_EXTENSIONS:
        return None, "unsupported-extension"

    if source.is_symlink():
        return None, "symbolic-link"

    if not source.resolve().is_relative_to(ROOT):
        return None, "outside-repository"

    if not source.is_file():
        return None, "missing-file"

    if source.stat().st_size > MAX_FILE_SIZE:
        return None, "file-size-limit"

    content = source.read_bytes()

    if any(pattern in content for pattern in SECRET_PATTERNS):
        return None, "potential-private-key"

    return {
        "path": relative,
        "size": len(content),
        "sha256": hashlib.sha256(content).hexdigest(),
    }, None


def main():
    accepted = []
    excluded = []

    for relative in tracked_files():
        record, reason = inspect_file(relative)

        if record:
            accepted.append(record)

        elif relative.startswith(ALLOWED_ROOTS):
            excluded.append({
                "path": relative,
                "reason": reason,
            })

    manifest = {
        "schema_version": 1,
        "package": "vectrix-ui",
        "version": "0.1.0",
        "mode": "audit-only",
        "files": accepted,
        "excluded": excluded,
        "total_files": len(accepted),
        "total_bytes": sum(
            file["size"] for file in accepted
        ),
    }

    REPORT.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    REPORT.write_text(
        json.dumps(
            manifest,
            indent=2,
            sort_keys=True,
        ) + "\n",
        encoding="utf-8",
    )

    print("=" * 58)
    print("VECTRIX | DISTRIBUTION BUILD ENGINE")
    print("=" * 58)

    print(f"Candidate files : {len(accepted)}")
    print(f"Excluded files  : {len(excluded)}")
    print(f"Total bytes     : {manifest['total_bytes']}")
    print("Integrity       : SHA-256")
    print("Mode            : AUDIT ONLY")
    print("Publication     : BLOCKED")
    print(f"Manifest        : {REPORT}")


if __name__ == "__main__":
    main()
