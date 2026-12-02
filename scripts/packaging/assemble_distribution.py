from __future__ import annotations

import hashlib
import json
import re
import sys
import tempfile

from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[2]

MANIFEST = ROOT / "reports/distribution/manifest.json"
APPROVAL = ROOT / "reports/distribution/approved.json"
DESTINATION = ROOT / "src/vectrix_cli/data"

ALLOWED_ROOTS = (
    "components/",
    "dashboards/",
    "collections/",
    "apps/explorer/",
    "packages/cli/",
    "licenses/",
)

MAX_FILE_SIZE = 25 * 1024 * 1024
MAX_TOTAL_SIZE = 250 * 1024 * 1024
MAX_FILES = 10000


def sha256(content):
    return hashlib.sha256(content).hexdigest()


def is_link(path):
    return path.is_symlink() or getattr(
        path, "is_junction", lambda: False
    )()


def validate_path(relative):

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
        or any(
            part.endswith((".", " "))
            or any(ord(char) < 32 for char in part)
            or re.fullmatch(
                r"(?i)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?",
                part
            )
            for part in path.parts
        )
    ):
        raise RuntimeError(f"Invalid path: {relative}")

    source = ROOT / relative

    for parent in (source, *source.parents):
        if parent == ROOT:
            break

        if is_link(parent):
            raise RuntimeError(f"Link rejected: {relative}")

    if not source.resolve().is_relative_to(ROOT):
        raise RuntimeError("Source outside repository")

    return source


def load_records():

    raw = MANIFEST.read_bytes()
    manifest = json.loads(raw)

    if manifest.get("schema_version") != 1:
        raise RuntimeError("Unsupported manifest")

    records = manifest["files"]

    if (
        not isinstance(records, list)
        or not records
        or len(records) > MAX_FILES
        or len(records) != manifest["total_files"]
    ):
        raise RuntimeError("Invalid file inventory")

    seen = set()
    total = 0

    for record in records:

        relative = record["path"]
        validate_path(relative)

        size = record["size"]
        digest = record["sha256"]

        if (
            type(size) is not int
            or not 0 <= size <= MAX_FILE_SIZE
            or not isinstance(digest, str)
            or not re.fullmatch(r"[a-f0-9]{64}", digest)
        ):
            raise RuntimeError("Invalid integrity record")

        identity = relative.casefold()

        if identity in seen:
            raise RuntimeError("Duplicate resource path")

        seen.add(identity)
        total += size

        if total > MAX_TOTAL_SIZE:
            raise RuntimeError("Distribution size limit")

    return records, sha256(raw)


def assemble(records, manifest_hash):

    if not APPROVAL.is_file():
        raise RuntimeError(
            "Distribution approval missing"
        )

    approval = json.loads(
        APPROVAL.read_text(encoding="utf-8")
    )

    if (
        approval.get("manifest_sha256") != manifest_hash
        or approval.get("security_reviewed") is not True
        or approval.get("license_reviewed") is not True
    ):
        raise RuntimeError(
            "Distribution approval invalid or incomplete"
        )

    for parent in (DESTINATION, *DESTINATION.parents):
        if parent == ROOT:
            break
        if is_link(parent):
            raise RuntimeError("Destination link rejected")

    if DESTINATION.exists():
        if not DESTINATION.is_dir():
            raise RuntimeError("Invalid destination")
        if any(DESTINATION.iterdir()):
            raise RuntimeError("Destination is not empty")

    DESTINATION.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    with tempfile.TemporaryDirectory(
        dir=DESTINATION.parent
    ) as temporary:

        stage = Path(temporary) / "data"
        stage.mkdir()

        for record in sorted(
            records, key=lambda item: item["path"]
        ):

            relative = record["path"]
            source = validate_path(relative)

            with source.open("rb") as stream:
                content = stream.read(MAX_FILE_SIZE + 1)

            if (
                len(content) != record["size"]
                or sha256(content) != record["sha256"]
            ):
                raise RuntimeError(
                    f"Integrity failure: {relative}"
                )

            target = stage / relative

            target.parent.mkdir(
                parents=True,
                exist_ok=True,
            )

            target.write_bytes(content)

        if DESTINATION.exists():
            DESTINATION.rmdir()

        stage.rename(DESTINATION)


def main():

    try:

        records, manifest_hash = load_records()

        print("=" * 60)
        print("VECTRIX | STANDALONE ASSEMBLY ENGINE")
        print("=" * 60)

        print(f"Resources      : {len(records)}")
        print(f"Manifest hash  : {manifest_hash}")

        if sys.argv[1:] == ["--assemble"]:

            assemble(records, manifest_hash)

            print("Assembly       : COMPLETE")

        elif not sys.argv[1:]:

            print("Mode           : PLAN ONLY")
            print("Copy operation : DISABLED")

        else:
            raise RuntimeError("Invalid arguments")

        print("Publication    : BLOCKED")
        print("Status         : PASS")

        return 0

    except (
        OSError,
        RuntimeError,
        ValueError,
        TypeError,
        KeyError,
    ) as exc:

        print(f"[ERROR] {exc}")

        return 1


if __name__ == "__main__":
    sys.exit(main())
