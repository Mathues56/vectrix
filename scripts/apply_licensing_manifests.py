"""Apply audited licensing records to every registered component manifest.

This is the "apply" half of the licensing audit. It reads the evidence produced
by ``scripts/audit_licensing.py`` (in-memory, same classification logic) and
writes a ``licensing`` record into each ``component.json``. It never invents a
license: the license string and redistribution flag follow from the audited
classification and the owner's authorship declaration, not from the absence of
a field.

Rules applied (see docs/governance/licensing-policy.md):

* first-party ........................ MIT, redistribution allowed.
* first-party-with-third-party-deps .. MIT for the authored source,
                                       redistribution allowed, third-party
                                       resources declared with their own
                                       licenses and notices.
* third-party-material-unresolved .... license ``null``, redistribution
                                       blocked, with a blockedReason. The
                                       component stays visible for inspection.

Idempotent: re-running produces the same records. Preserves each file's CRLF
line endings and 2-space indentation so diffs stay minimal.

Run: ``python scripts/apply_licensing_manifests.py [--check] [--dry-run]``
"""

from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "components" / "registry"

COPYRIGHT = "Copyright (c) 2025-2026 Matheus Soares"

# Import the audit module so classification and manifests share one source of
# truth (no drift between the report and the written records).
_SPEC = importlib.util.spec_from_file_location(
    "vectrix_audit_licensing", ROOT / "scripts" / "audit_licensing.py"
)
_audit = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(_audit)

POLICY_DOC = "docs/governance/licensing-policy.md"


def build_record(identifier: str, result: dict) -> dict:
    status = result["status"]
    third_party = [
        {
            "name": item["name"],
            "kind": item["kind"],
            "license": item["license"],
            "embedded": item["embedded"],
            "notice": item["notice"],
        }
        for item in result["thirdParty"]
    ]

    if status == _audit.FIRST_PARTY:
        return {
            "status": "first-party",
            "license": "MIT",
            "redistributionAllowed": True,
            "copyright": COPYRIGHT,
            "provenance": {
                "basis": (
                    "Owner authorship declaration: created by the project "
                    "owner; no third-party code, library or artwork found in "
                    "the package."
                ),
                "evidence": [
                    "reports/audits/licensing-authorship.json",
                    "ATTRIBUTIONS.md",
                    POLICY_DOC,
                ],
            },
        }

    if status == _audit.FIRST_PARTY_WITH_DEPS:
        return {
            "status": "first-party-with-third-party-dependencies",
            "license": "MIT",
            "redistributionAllowed": True,
            "copyright": COPYRIGHT,
            "provenance": {
                "basis": (
                    "Authored source is first-party under the owner authorship "
                    "declaration. Listed third-party resources keep their own "
                    "licenses and must ship with their notices."
                ),
                "evidence": [
                    "reports/audits/licensing-authorship.json",
                    "THIRD_PARTY_NOTICES.md",
                    POLICY_DOC,
                ],
            },
            "thirdParty": third_party,
        }

    if status == _audit.THIRD_PARTY_UNRESOLVED:
        names = ", ".join(item["name"] for item in third_party) or "unknown material"
        return {
            "status": "third-party-material-unresolved",
            "license": None,
            "redistributionAllowed": False,
            "copyright": COPYRIGHT,
            "provenance": {
                "basis": (
                    "The package embeds material whose redistribution rights "
                    "are not established. It remains visible for inspection "
                    "but is not cleared for export, bundling or redistribution."
                ),
                "evidence": [
                    "reports/audits/licensing-authorship.json",
                    POLICY_DOC,
                ],
            },
            "thirdParty": third_party,
            "blockedReason": (
                "Unresolved third-party material: " + names + ". "
                "Confirm the source license or replace the material before "
                "clearing redistribution."
            ),
        }

    return {
        "status": "unverified",
        "license": None,
        "redistributionAllowed": False,
        "copyright": COPYRIGHT,
        "provenance": {
            "basis": "Insufficient source to classify; held blocked.",
            "evidence": ["reports/audits/licensing-authorship.json"],
        },
        "blockedReason": "Source could not be classified.",
    }


def serialise(manifest: dict, newline: str) -> bytes:
    return (json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").replace(
        "\n", newline
    ).encode("utf-8")


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true",
                        help="verify manifests already match the audit; "
                             "write nothing and exit non-zero on drift")
    parser.add_argument("--dry-run", action="store_true",
                        help="report what would change without writing")
    args = parser.parse_args(argv)

    registry = json.loads(
        (REGISTRY / "registry.json").read_text(encoding="utf-8-sig")
    )
    entries = registry.get("components", [])

    changed = 0
    drift = 0
    for entry in sorted(entries, key=lambda x: x.get("id", "")):
        identifier = entry.get("id", "")
        directory = REGISTRY / identifier
        manifest_path = directory / "component.json"
        raw = manifest_path.read_bytes()
        newline = "\r\n" if b"\r\n" in raw else "\n"
        manifest = json.loads(raw.decode("utf-8-sig"))

        result = _audit.classify(directory, manifest)
        record = build_record(identifier, result)
        updated = dict(manifest)
        updated["licensing"] = record

        desired = serialise(updated, newline)
        if desired == raw:
            continue

        changed += 1
        if args.check:
            drift += 1
            print(f"DRIFT: {identifier}")
            continue
        if args.dry_run:
            print(f"WOULD UPDATE: {identifier} -> {record['status']}")
            continue
        manifest_path.write_bytes(desired)

    if args.check:
        print(f"Licensing record drift: {drift} component(s)")
        return 1 if drift else 0

    verb = "would update" if args.dry_run else "updated"
    print(f"Licensing manifests: {verb} {changed} component(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
