import json
import re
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


def document_title(path):
    """Read the original <title> text of a standalone document."""

    try:
        text = path.read_text(encoding="utf-8-sig", errors="replace")
    except OSError:
        return None

    match = re.search(r"<title[^>]*>(.*?)</title>", text, re.I | re.S)

    if not match:
        return None

    value = re.sub(r"\s+", " ", match.group(1)).strip()

    return value or None


def readme_summary(path):
    """Return the first descriptive paragraph of a README, without inventing."""

    try:
        text = path.read_text(encoding="utf-8-sig", errors="replace")
    except OSError:
        return None

    paragraphs = []

    for block in re.split(r"\n\s*\n", text):
        line = " ".join(part.strip() for part in block.strip().splitlines())

        if not line or line.startswith("#") or line.startswith("##"):
            continue

        paragraphs.append(line)

    # Prefer a descriptive sentence over a terse version caption; never invent.
    for paragraph in paragraphs:
        if paragraph.startswith(("Open ", "## ", "Version ", "V1", "V2", "V3", "V4", "V5")):
            continue
        return paragraph

    return paragraphs[0] if paragraphs else None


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

            # Prefer an explicitly stored/approved name; otherwise read the
            # original document title so the catalog reflects the dashboard
            # itself rather than a slug.
            # The original document title is authoritative; fall back to a
            # stored name, then to the directory slug.
            name = document_title(
                ROOT / sources["html"]
            ) if sources.get("html") else None

            if not name:
                name = existing.get("name")

            if not name:
                name = directory.name.replace("-", " ").title()

            description = existing.get("description")

            if not description:
                description = readme_summary(directory / "README.md")

            items.append({
                "id": identifier,
                "name": name,
                "description": description or "",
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
