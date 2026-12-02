"""Vectrix registry integrity validator. No component files are modified."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REQUIRED = ("index.html", "styles.css", "script.js", "README.md")


def safe_child(base: Path, relative: str) -> Path:
    if not isinstance(relative, str) or not relative.strip():
        raise ValueError("Missing or invalid relative path")
    root = base.resolve()
    target = (root / relative).resolve()
    if not target.is_relative_to(root):
        raise ValueError(f"Path escapes registry: {relative}")
    return target


def validate(root: Path) -> dict:
    directory = root / "components" / "registry"
    errors: list[str] = []
    checked = 0
    registry_path = directory / "registry.json"
    try:
        registry = json.loads(registry_path.read_text(encoding="utf-8-sig"))
        entries = registry["components"]
        if not isinstance(entries, list):
            raise ValueError("components must be an array")
    except (OSError, ValueError, KeyError, TypeError) as exc:
        return {"status": "failed", "checked": 0, "errors": [f"Registry: {exc}"]}

    seen: set[str] = set()
    for entry in entries:
        if not isinstance(entry, dict):
            errors.append("Registry entry is not an object")
            continue
        identifier = entry.get("id")
        if not isinstance(identifier, str) or not identifier:
            errors.append("Registry entry has no valid id")
            continue
        if identifier in seen:
            errors.append(f"Duplicate component ID: {identifier}")
            continue
        seen.add(identifier)
        checked += 1
        try:
            manifest_path = safe_child(directory, entry.get("manifest"))
            if manifest_path.parent.name != identifier:
                errors.append(f"{identifier}: manifest outside component directory")
                continue
            manifest = json.loads(manifest_path.read_text(encoding="utf-8-sig"))
            if manifest.get("id") != identifier:
                errors.append(f"{identifier}: manifest id mismatch")
            for key in ("name", "version", "category", "kind"):
                if not isinstance(manifest.get(key), str) or not manifest[key].strip():
                    errors.append(f"{identifier}: missing {key}")
            component_dir = manifest_path.parent
            for name in REQUIRED:
                if not (component_dir / name).is_file():
                    errors.append(f"{identifier}: missing {name}")
            for key in ("html", "css", "javascript"):
                value = manifest.get("entry", {}).get(key)
                target = safe_child(component_dir, value)
                if not target.is_file():
                    errors.append(f"{identifier}: missing source {key} ({value})")
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
            errors.append(f"{identifier}: {exc}")

    return {"status": "passed" if not errors else "failed", "checked": checked, "errors": errors}


def main() -> int:
    result = validate(ROOT)
    result["generatedAt"] = datetime.now(timezone.utc).isoformat()
    target = ROOT / "reports" / "quality" / "latest.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"VECTRIX QUALITY: {result['status'].upper()} | {result['checked']} components | {len(result['errors'])} errors")
    for error in result["errors"][:30]:
        print("ERROR:", error)
    return 0 if result["status"] == "passed" else 1


if __name__ == "__main__":
    raise SystemExit(main())
