from __future__ import annotations

import hashlib
import json
import sys

from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[2]

MANIFEST = ROOT / "reports/distribution/manifest.json"

DESTINATION = ROOT / "src/vectrix_cli/data"

REPORT = ROOT / "reports/distribution/embedded.json"

ALLOWED_ROOTS = (
    "components/",
    "dashboards/",
    "collections/",
    "apps/explorer/",
    "packages/cli/",
    "licenses/",
)

MAX_FILE_SIZE = 25 * 1024 * 1024


def safe_path(relative):

    if not isinstance(relative, str):
        raise RuntimeError("Invalid path type")

    path = PurePosixPath(relative)

    if (
        path.is_absolute()
        or ".." in path.parts
        or "\\" in relative
        or ":" in relative
        or path.as_posix() != relative
        or not relative.startswith(ALLOWED_ROOTS)
    ):
        raise RuntimeError(f"Invalid path: {relative}")

    return path


def inspect_record(record):

    if not isinstance(record, dict):
        raise RuntimeError("Invalid manifest record")

    relative = record["path"]

    safe_path(relative)

    source = ROOT / relative

    if not source.resolve().is_relative_to(ROOT):
        raise RuntimeError(f"Outside repository: {relative}")

    for parent in (source, *source.parents):
        if parent == ROOT:
            break

        if parent.is_symlink():
            raise RuntimeError(f"Symbolic link: {relative}")

    if not source.is_file():
        raise RuntimeError(f"Missing file: {relative}")

    if source.stat().st_size > MAX_FILE_SIZE:
        raise RuntimeError(f"File exceeds limit: {relative}")

    content = source.read_bytes()

    if len(content) != record["size"]:
        raise RuntimeError(f"Size mismatch: {relative}")

    digest = hashlib.sha256(content).hexdigest()

    if digest != record["sha256"]:
        raise RuntimeError(f"Hash mismatch: {relative}")

    return {
        "path": relative,
        "size": len(content),
        "sha256": digest,
    }


def main():

    try:

        manifest = json.loads(
            MANIFEST.read_text(encoding="utf-8")
        )

        records = manifest["files"]

        if manifest["schema_version"] != 1:
            raise RuntimeError("Unsupported manifest schema")

        if not records:
            raise RuntimeError("Empty manifest")

        if manifest["total_files"] != len(records):
            raise RuntimeError("Invalid file count")

        seen = set()
        verified = []

        for record in records:

            entry = inspect_record(record)

            identity = entry["path"].casefold()

            if identity in seen:
                raise RuntimeError(
                    f"Duplicate path: {entry['path']}"
                )

            seen.add(identity)
            verified.append(entry)

        report = {
            "schema_version": 1,
            "engine": "vectrix-embedded-builder",
            "mode": "dry-run",
            "status": "PASS",
            "verified_files": len(verified),
            "total_bytes": sum(
                entry["size"] for entry in verified
            ),
            "destination": "src/vectrix_cli/data",
            "publication_allowed": False,
            "files": verified,
        }

        REPORT.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        REPORT.write_text(
            json.dumps(
                report,
                indent=2,
                sort_keys=True,
            ) + "\n",
            encoding="utf-8",
        )

        print("=" * 60)
        print("VECTRIX | EMBEDDED RESOURCE BUILDER")
        print("=" * 60)

        print(f"Verified files : {len(verified)}")
        print(f"Total bytes    : {report['total_bytes']}")
        print("Integrity      : SHA-256")
        print("Mode           : DRY RUN")
        print("Copy operation : DISABLED")
        print("Publication    : BLOCKED")
        print("Status         : PASS")

        return 0

    except (OSError, ValueError, KeyError, TypeError, RuntimeError) as exc:

        print(f"[ERROR] {exc}", file=sys.stderr)

        return 1


if __name__ == "__main__":
    sys.exit(main())
