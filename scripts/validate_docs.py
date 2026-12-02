"""Validate the actual Markdown documentation instead of a nonexistent docs app."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = (
    "docs/architecture/registry-engine.md",
    "docs/specifications/component-contract.md",
    "docs/specifications/visual-engineering.md",
    "docs/README.md",
)
LINK = re.compile(r"(?<!!)\[[^\]]+\]\(([^)]+)\)")


def validate(root: Path = ROOT) -> list[str]:
    problems: list[str] = []
    documents = root / "docs"
    files = sorted(documents.rglob("*.md")) if documents.is_dir() else []
    for name in REQUIRED:
        if not (root / name).is_file():
            problems.append("Missing documentation: " + name)
    if not files:
        problems.append("Documentation folder contains no Markdown files")

    for file in files:
        try:
            content = file.read_text(encoding="utf-8-sig")
        except (OSError, UnicodeError) as exc:
            problems.append(f"{file.relative_to(root)}: {exc}")
            continue
        if not content.strip().startswith("#"):
            problems.append(f"{file.relative_to(root)}: missing heading")
        for link in LINK.findall(content):
            target = link.strip().split()[0].strip("<>").split("#", 1)[0]
            if not target or target.startswith(("https://", "http://", "mailto:", "tel:")):
                continue
            dest = (file.parent / target).resolve()
            if not dest.is_relative_to(root.resolve()) or not dest.exists():
                problems.append(f"{file.relative_to(root)}: broken local link {target}")
    return problems


def main() -> int:
    errors = validate()
    for error in errors:
        print("DOCS ERROR:", error)
    if errors:
        print(f"Documentation integrity: FAILED ({len(errors)} issues)")
        return 1
    print("Documentation integrity: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
