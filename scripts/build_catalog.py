import json
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "components" / "registry"
OUTPUT = ROOT / "apps" / "explorer" / "catalog.json"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def safe_path(base, value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Invalid path")

    target = (base / value).resolve()

    if not target.is_relative_to(base.resolve()):
        raise ValueError(f"Unsafe path: {value}")

    return target


def relative(path):
    return path.relative_to(ROOT).as_posix()


def build():
    registry = read_json(REGISTRY / "registry.json")
    previous = read_json(OUTPUT) if OUTPUT.is_file() else {"items": []}
    previous_by_id = {item["id"]: item for item in previous.get("items", [])
                      if isinstance(item, dict) and isinstance(item.get("id"), str)}

    items = []
    seen = set()
    warnings = []

    for entry in registry["components"]:

        identifier = entry["id"]

        if identifier in seen:
            raise ValueError(f"Duplicate ID: {identifier}")

        seen.add(identifier)

        manifest_path = safe_path(
            REGISTRY, entry["manifest"]
        )

        manifest = read_json(manifest_path)
        directory = manifest_path.parent

        if manifest.get("id") != identifier:
            raise ValueError(f"Manifest mismatch: {identifier}")

        sources = {}

        for kind, default in {
            "html": "index.html",
            "css": "styles.css",
            "javascript": "script.js"
        }.items():

            path = safe_path(
                directory,
                manifest.get("entry", {}).get(kind, default)
            )

            if path.is_file():
                sources[kind] = relative(path)
            else:
                warnings.append(f"{identifier}: Missing {kind}")

        items.append({
            "id": identifier,
            "name": manifest.get("name", identifier),
            "type": "component",
            "category": manifest.get("category", "other"),
            "version": manifest.get("version", "unknown"),
            "status": entry.get("status", "unknown"),
            "preview": sources.get("html"),
            "sources": sources,
            "origin": manifest.get("origin", {}),
            "validation": manifest.get("validation", {})
        })

    for folder, kind in [
        ("dashboards", "dashboard"),
        ("collections", "collection")
    ]:

        base = ROOT / folder

        if not base.exists():
            continue

        for directory in sorted(base.iterdir()):

            if not directory.is_dir():
                continue

            sources = {}

            for key, filename in {
                "html": "index.html",
                "css": "styles.css",
                "javascript": "script.js"
            }.items():

                path = safe_path(directory, filename)

                if path.is_file():
                    sources[key] = relative(path)

            identifier = kind + ":" + directory.name
            existing = previous_by_id.get(identifier, {})
            items.append({
                "id": identifier,
                "name": existing.get("name", directory.name.replace("-", " ").title()),
                "type": kind,
                "category": kind,
                "version": existing.get("version", "unknown"),
                "status": "registered",
                "preview": sources.get("html"),
                "sources": sources,
                "origin": {},
                "validation": existing.get("validation", {})
            })

    counts = Counter(item["type"] for item in items)

    catalog = {
        "schemaVersion": 1,
        "name": "Vectrix",
        "counts": dict(counts),
        "warnings": warnings,
        "items": items
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    OUTPUT.write_text(
        json.dumps(catalog, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8"
    )

    print("=" * 48)
    print("VECTRIX | REGISTRY DISCOVERY ENGINE")
    print("=" * 48)

    for key, value in counts.items():
        print(f"{key:<20} {value}")

    print(f"{'Total entries':<20} {len(items)}")
    print(f"{'Warnings':<20} {len(warnings)}")
    print(f"Catalog: {relative(OUTPUT)}")


if __name__ == "__main__":
    build()
