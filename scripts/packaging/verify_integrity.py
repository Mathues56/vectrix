from __future__ import annotations

import hashlib
import json
import re
import sys

from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[2]

MANIFEST = ROOT / "reports/distribution/manifest.json"

REPORT = ROOT / "reports/distribution/integrity.json"

ALLOWED_ROOTS = (
    "components/",
    "dashboards/",
    "collections/",
    "apps/explorer/",
    "packages/cli/",
    "licenses/",
)

MAX_FILE_SIZE = 25 * 1024 * 1024


def calculate_hash(path):
    digest = hashlib.sha256()

    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(65536), b""):
            digest.update(chunk)

    return digest.hexdigest()


def finding(code, path, message):
    return {
        "code": code,
        "path": path,
        "message": message,
    }


def validate_record(record):

    if not isinstance(record, dict):
        return False

    relative = record.get("path")
    size = record.get("size")
    digest = record.get("sha256")

    return (
        isinstance(relative, str)
        and bool(relative)
        and type(size) is int
        and 0 <= size <= MAX_FILE_SIZE
        and isinstance(digest, str)
        and re.fullmatch(r"[a-f0-9]{64}", digest) is not None
    )


def verify_file(record):

    relative = record["path"]
    parsed = PurePosixPath(relative)

    if (
        parsed.is_absolute()
        or ".." in parsed.parts
        or "\\" in relative
        or ":" in relative
        or parsed.as_posix() != relative
        or not relative.startswith(ALLOWED_ROOTS)
    ):
        return finding(
            "VIG-004",
            relative,
            "Invalid distribution path",
        )

    source = ROOT / relative

    for parent in (source, *source.parents):
        if parent == ROOT:
            break

        if parent.is_symlink():
            return finding(
                "VIG-005",
                relative,
                "Symbolic link rejected",
            )

    if not source.resolve().is_relative_to(ROOT):
        return finding(
            "VIG-004",
            relative,
            "Path outside repository",
        )

    if not source.is_file():
        return finding(
            "VIG-001",
            relative,
            "File not found",
        )

    if source.stat().st_size != record["size"]:
        return finding(
            "VIG-002",
            relative,
            "File size mismatch",
        )

    if calculate_hash(source) != record["sha256"]:
        return finding(
            "VIG-003",
            relative,
            "SHA-256 mismatch",
        )

    return None


def main():

    errors = []
    verified = 0
    records = []

    try:
        manifest = json.loads(
            MANIFEST.read_text(encoding="utf-8")
        )

        if not isinstance(manifest, dict):
            raise ValueError("Invalid manifest structure")

        if manifest.get("schema_version") != 1:
            raise ValueError("Unsupported schema version")

        records = manifest.get("files")

        if not isinstance(records, list) or not records:
            raise ValueError("Invalid or empty file inventory")

        if manifest.get("total_files") != len(records):
            raise ValueError("Manifest file count mismatch")

    except (OSError, ValueError) as exc:
        print(f"[VIG-008] {exc}")
        return 1

    seen = set()

    for record in records:

        if not validate_record(record):
            errors.append(finding(
                "VIG-006",
                "<invalid>",
                "Invalid manifest record",
            ))
            continue

        relative = record["path"]
        identity = relative.casefold()

        if identity in seen:
            errors.append(finding(
                "VIG-007",
                relative,
                "Duplicate or conflicting path",
            ))
            continue

        seen.add(identity)

        try:
            error = verify_file(record)

        except (OSError, ValueError, RuntimeError):
            error = finding(
                "VIG-006",
                relative,
                "File verification failed",
            )

        if error:
            errors.append(error)
        else:
            verified += 1

    report = {
        "schema_version": 1,
        "engine": "vectrix-integrity",
        "algorithm": "SHA-256",
        "total_files": len(records),
        "verified_files": verified,
        "errors": errors,
        "error_count": len(errors),
        "status": "PASS" if not errors else "FAIL",
    }

    REPORT.parent.mkdir(parents=True, exist_ok=True)

    REPORT.write_text(
        json.dumps(
            report,
            indent=2,
            sort_keys=True,
        ) + "\n",
        encoding="utf-8",
    )

    print("=" * 58)
    print("VECTRIX | INTEGRITY VERIFICATION ENGINE")
    print("=" * 58)
    print(f"Total files    : {len(records)}")
    print(f"Verified files : {verified}")
    print(f"Errors         : {len(errors)}")
    print("Algorithm      : SHA-256")
    print(f"Status         : {report['status']}")
    print(f"Report         : {REPORT}")

    for error in errors[:20]:
        print(
            f"[{error['code']}] "
            f"{error['path']} | "
            f"{error['message']}"
        )

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
