"""Check standalone preview source and runtime isolation without claiming browser approval."""
from __future__ import annotations

import json
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DASHBOARDS = ("022", "023")
SOURCES = ("index.html", "styles.css", "script.js", "component.json", "README.md")


class PreviewParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.scripts = []
        self.styles = []
        self.panels = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if tag == "link" and a.get("rel") == "stylesheet":
            self.styles.append(a.get("href"))
        if tag == "article":
            self.panels += 1


def validate(root: Path = ROOT) -> dict:
    registry = root / "components" / "registry"
    items = json.loads((registry / "registry.json").read_text(encoding="utf-8-sig"))["components"]
    checked, errors = 0, []
    original = {}
    for n in DASHBOARDS:
        source = list((root / "dashboards").glob(f"{n}-*/script.js"))
        if len(source) != 1:
            errors.append(f"Dashboard {n}: expected one original source")
        else:
            original[n] = source[0].read_bytes()

    for item in items:
        ident = item.get("id", "")
        if not any(ident.startswith(n + "-") for n in DASHBOARDS):
            continue
        checked += 1
        folder = registry / ident
        for name in SOURCES:
            if not (folder / name).is_file():
                errors.append(f"{ident}: missing {name}")
        if not all((folder / name).is_file() for name in SOURCES):
            continue
        n = ident[:3]
        markup = (folder / "index.html").read_text(encoding="utf-8-sig")
        script = (folder / "script.js").read_bytes()
        parser = PreviewParser()
        parser.feed(markup)
        if len(parser.ids) != len(set(parser.ids)):
            errors.append(f"{ident}: duplicated HTML IDs")
        if parser.scripts != ["script.js"] or parser.styles != ["styles.css"]:
            errors.append(f"{ident}: invalid local entry references")
        if parser.panels > 1:
            errors.append(f"{ident}: multiple dashboard panels remain in DOM")
        if script == original.get(n):
            errors.append(f"{ident}: full dashboard JavaScript was copied")
        manifest = json.loads((folder / "component.json").read_text(encoding="utf-8-sig"))
        validation = manifest.get("validation", {})
        if validation.get("browserTested") is not True and validation.get("approved") is True:
            errors.append(f"{ident}: cannot approve without browser tests")
    return {"checked": checked, "errors": errors, "status": "passed" if not errors else "failed"}


def main() -> int:
    result = validate()
    print(f"Standalone previews: {result['status'].upper()}, checked {result['checked']}, errors {len(result['errors'])}")
    for error in result["errors"][:50]:
        print("ERROR:", error)
    return 0 if not result["errors"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
