"""Inventory every registered component file for distribution review.

This report is deliberately separate from the licensing-authorship audit:
it records file coverage and integrity hashes without assigning or changing
any license, authorship, or redistribution permission.

Run: python scripts/audit_distribution_integrity.py
Writes: reports/audits/distribution-integrity.json
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "components" / "registry"
OUTPUT = ROOT / "reports" / "audits" / "distribution-integrity.json"

TEXT_SUFFIXES = {
    ".css", ".html", ".js", ".json", ".md", ".py", ".svg",
    ".toml", ".txt", ".xml", ".yaml", ".yml",
}


def inventory_component(directory: Path) -> dict:
    """Inventory files recursively without following symlinks."""
    records = []
    for path in sorted(directory.rglob("*")):
        relative = path.relative_to(directory).as_posix()

        if path.is_symlink():
            records.append({
                "path": relative,
                "kind": "symlink",
                "inspection": "not-followed",
                "sha256": None,
            })
            continue

        if not path.is_file():
            continue

        try:
            raw = path.read_bytes()
        except OSError as exc:
            records.append({
                "path": relative,
                "kind": "file",
                "inspection": "read-error",
                "error": type(exc).__name__,
                "sha256": None,
            })
            continue

        digest = hashlib.sha256(raw).hexdigest()
        suffix = path.suffix.lower()
        is_text_candidate = suffix in TEXT_SUFFIXES

        if is_text_candidate:
            try:
                raw.decode("utf-8-sig")
                inspection = "utf8-text-inventoried"
            except UnicodeDecodeError:
                inspection = "text-candidate-not-utf8"
        else:
            inspection = "unsupported-format"

        records.append({
            "path": relative,
            "kind": "file",
            "suffix": suffix,
            "inspection": inspection,
            "sizeBytes": len(raw),
            "sha256": digest,
        })

    counts = {}
    for record in records:
        key = record["inspection"]
        counts[key] = counts.get(key, 0) + 1

    incomplete = any(
        record["inspection"] != "utf8-text-inventoried"
        for record in records
    )

    return {
        "fileCount": sum(record["kind"] == "file" for record in records),
        "recordCount": len(records),
        "inspectionCounts": counts,
        "coverage": "incomplete" if incomplete else "text-files-inventoried",
        "files": records,
    }


def audit(root: Path = ROOT) -> dict:
    registry_root = root / "components" / "registry"
    registry_path = registry_root / "registry.json"
    registry = json.loads(registry_path.read_text(encoding="utf-8-sig"))
    entries = registry.get("components")

    if not isinstance(entries, list):
        raise ValueError("Invalid component registry")

    items = []
    for entry in sorted(entries, key=lambda item: item.get("id", "")):
        identifier = entry.get("id")
        if not isinstance(identifier, str) or not identifier:
            raise ValueError("Invalid component identifier")

        directory = registry_root / identifier
        if not directory.is_dir():
            raise FileNotFoundError(f"Component directory missing: {identifier}")

        items.append({
            "id": identifier,
            **inventory_component(directory),
        })

    return {
        "schemaVersion": 1,
        "audit": "distribution-integrity",
        "scope": (
            "Recursive file inventory and SHA-256 integrity hashes. "
            "This report does not determine licenses or redistribution rights."
        ),
        "totalComponents": len(items),
        "totalFiles": sum(item["fileCount"] for item in items),
        "incompleteComponents": sum(
            item["coverage"] == "incomplete" for item in items
        ),
        "items": items,
    }


def main() -> int:
    report = audit()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print("VECTRIX DISTRIBUTION INTEGRITY INVENTORY")
    print("Components:", report["totalComponents"])
    print("Files:", report["totalFiles"])
    print("Components with uninspected file formats:", report["incompleteComponents"])
    print("Report:", OUTPUT.relative_to(ROOT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
