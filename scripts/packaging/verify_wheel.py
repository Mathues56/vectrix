from __future__ import annotations

import hashlib
import json
import sys
import zipfile

from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[2]

REPORT = ROOT / "reports/distribution/wheel.json"

MANIFEST = ROOT / "reports/distribution/manifest.json"

PREFIX = "vectrix_cli/data/"

MAX_FILES = 20000

MAX_BYTES = 300 * 1024 * 1024


def inspect_wheel(wheel, require_embedded=False):

    errors = []
    embedded = {}

    with zipfile.ZipFile(wheel) as archive:

        entries = archive.infolist()

        if len(entries) > MAX_FILES:
            raise RuntimeError("Wheel entry limit exceeded")

        if sum(e.file_size for e in entries) > MAX_BYTES:
            raise RuntimeError("Wheel size limit exceeded")

        seen = set()

        for entry in entries:

            original_name = entry.orig_filename
            name = entry.filename

            if "\\" in original_name:
                raise RuntimeError(
                    f"Unsafe original wheel path: {original_name}"
                )

            if "\x00" in original_name:
                raise RuntimeError(
                    "Null byte in original wheel path"
                )

            if original_name != name:
                raise RuntimeError(
                    f"Normalized wheel path rejected: {original_name}"
                )
            path = PurePosixPath(name)

            if (
                path.is_absolute()
                or ".." in path.parts
                or "\\" in name
                or ":" in name
            ):
                raise RuntimeError(
                    f"Unsafe wheel path: {name}"
                )

            identity = name.casefold()

            if identity in seen:
                raise RuntimeError(
                    f"Duplicate wheel entry: {name}"
                )

            seen.add(identity)

            if (
                name.startswith(PREFIX)
                and not entry.is_dir()
            ):

                content = archive.read(entry)

                embedded[name[len(PREFIX):]] = {
                    "size": len(content),
                    "sha256": hashlib.sha256(
                        content
                    ).hexdigest(),
                }

        required = (
            "vectrix_cli/__init__.py",
            "vectrix_cli/launcher.py",
            "vectrix_cli/runtime.py",
        )

        for name in required:

            if name.casefold() not in seen:
                errors.append(
                    f"Missing runtime module: {name}"
                )

    if require_embedded or embedded:

        manifest = json.loads(
            MANIFEST.read_text(encoding="utf-8")
        )

        expected = {
            record["path"]: {
                "size": record["size"],
                "sha256": record["sha256"],
            }
            for record in manifest["files"]
        }

        for name, record in expected.items():

            if name not in embedded:
                errors.append(
                    f"Missing resource: {name}"
                )

            elif embedded[name] != record:
                errors.append(
                    f"Integrity mismatch: {name}"
                )

        for name in embedded.keys() - expected.keys():
            errors.append(
                f"Unexpected resource: {name}"
            )

    return {
        "schema_version": 1,
        "engine": "vectrix-wheel-verifier",
        "wheel": wheel.name,
        "sha256": hashlib.sha256(
            wheel.read_bytes()
        ).hexdigest(),
        "embedded_files": len(embedded),
        "embedded_bytes": sum(
            item["size"]
            for item in embedded.values()
        ),
        "mode": (
            "embedded-candidate"
            if embedded else "launcher-only"
        ),
        "errors": errors,
        "error_count": len(errors),
        "status": "FAIL" if errors else "PASS",
        "publication_allowed": False,
    }


def main():

    try:

        arguments = sys.argv[1:]

        require_embedded = (
            "--require-embedded" in arguments
        )

        arguments = [
            arg for arg in arguments
            if arg != "--require-embedded"
        ]

        if len(arguments) != 1:
            raise RuntimeError(
                "Provide exactly one wheel path"
            )

        wheel = Path(arguments[0]).resolve()

        report = inspect_wheel(
            wheel,
            require_embedded,
        )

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
        print("VECTRIX | WHEEL VERIFICATION ENGINE")
        print("=" * 60)

        print(f"Package        : {report['wheel']}")
        print(f"Mode           : {report['mode']}")
        print(f"Embedded files : {report['embedded_files']}")
        print(f"Embedded bytes : {report['embedded_bytes']}")
        print(f"Errors         : {report['error_count']}")
        print(f"Status         : {report['status']}")
        print("Publication    : BLOCKED")

        for error in report["errors"][:20]:
            print(f"[ERROR] {error}")

        return 1 if report["errors"] else 0

    except (
        OSError,
        ValueError,
        TypeError,
        KeyError,
        RuntimeError,
        zipfile.BadZipFile,
    ) as exc:

        print(f"[ERROR] {exc}")

        return 1


if __name__ == "__main__":
    sys.exit(main())
