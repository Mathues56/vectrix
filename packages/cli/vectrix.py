from __future__ import annotations

import argparse
import json
import shutil
import sys

from collections import Counter
from pathlib import Path


VERSION = "0.1.0"

ROOT = Path(__file__).resolve().parents[2]

REGISTRY = ROOT / "components" / "registry"


def banner():

    print()
    print("=" * 54)
    print(" VECTRIX | DEVELOPER TOOLKIT")
    print(f" CLI VERSION {VERSION}")
    print("=" * 54)


def read_json(path):

    return json.loads(
        path.read_text(encoding="utf-8-sig")
    )


def load_registry():

    data = read_json(REGISTRY / "registry.json")

    entries = data.get("components")

    if not isinstance(entries, list):
        raise ValueError("Invalid component registry")

    seen = set()

    for entry in entries:

        identifier = entry.get("id")

        if not isinstance(identifier, str) or not identifier:
            raise ValueError("Invalid component identifier")

        if identifier in seen:
            raise ValueError(f"Duplicate ID: {identifier}")

        seen.add(identifier)

    return entries


# Statuses that clear a component for redistribution, given a concrete license
# and an explicit redistribution flag. Mirrors docs/governance/licensing-policy.md.
EXPORTABLE_STATUSES = frozenset({
    "first-party",
    "first-party-with-third-party-dependencies",
})


def export_decision(licensing):
    """Return (allowed: bool, reason: str) for a manifest's licensing record.

    This is the single source of truth for the export gate. It requires an
    explicit, audited licensing record: a clearing status, a concrete license
    string, and redistributionAllowed == True. Any missing or unresolved
    material keeps the component blocked.
    """

    if not isinstance(licensing, dict):
        return False, "no licensing record"

    status = licensing.get("status")
    license_ = licensing.get("license")
    allowed = licensing.get("redistributionAllowed")

    if status == "third-party-material-unresolved":
        return False, licensing.get("blockedReason") or (
            "unresolved third-party material"
        )

    if status == "unverified":
        return False, "component is not classified"

    if status not in EXPORTABLE_STATUSES:
        return False, f"unrecognized licensing status: {status!r}"

    if allowed is not True:
        return False, "redistribution is not permitted"

    if not isinstance(license_, str) or not license_.strip():
        return False, "no concrete license"

    if status == "first-party-with-third-party-dependencies":
        third_party = licensing.get("thirdParty")
        if not isinstance(third_party, list) or not third_party:
            return False, "third-party dependencies are not itemized"

    return True, "cleared"


def safe_path(base, value):

    if not isinstance(value, str) or not value:
        raise ValueError("Invalid path")

    if Path(value).is_absolute():
        raise ValueError("Absolute path rejected")

    base = base.resolve()
    target = (base / value).resolve()

    if not target.is_relative_to(base):
        raise ValueError("Unsafe path rejected")

    return target


def load_manifest(entry):

    path = safe_path(
        REGISTRY,
        entry["manifest"]
    )

    data = read_json(path)

    if data.get("id") != entry["id"]:
        raise ValueError("Manifest identity mismatch")

    return data, path.parent


def find_component(identifier):

    for entry in load_registry():

        if entry["id"] == identifier:
            return entry

    raise ValueError(
        f"Component not found: {identifier}"
    )


def count_directories(base):

    if not base.is_dir():
        return 0

    return sum(
        path.is_dir()
        for path in base.iterdir()
    )


def info(args):

    entries = load_registry()

    dashboard_count = count_directories(ROOT / "dashboards")

    collection_count = count_directories(ROOT / "collections")

    banner()

    print(f" Components   : {len(entries)}")
    print(f" Dashboards   : {dashboard_count}")
    print(f" Collections  : {collection_count}")
    print(" Registry     : Local")
    print(" Runtime      : Native Web")
    print(" Status       : Development")


def list_components(args):

    entries = load_registry()

    results = []

    for entry in entries:

        manifest, _ = load_manifest(entry)

        category = manifest.get("category", "other")

        if args.category and category != args.category:
            continue

        results.append(
            (
                entry["id"],
                manifest.get("name", entry["id"]),
                category
            )
        )

    banner()

    for identifier, name, category in results[:args.limit]:

        print(f" {identifier}")
        print(f"   {name} | {category}")

    print()
    print(f" Total matches: {len(results)}")
    print(f" Displayed: {min(len(results), args.limit)}")


def search(args):

    query = args.query.casefold()

    matches = []

    for entry in load_registry():

        manifest, _ = load_manifest(entry)

        content = " ".join([
            entry["id"],
            str(manifest.get("name", "")),
            str(manifest.get("category", ""))
        ]).casefold()

        if query in content:
            matches.append((entry, manifest))

    banner()

    print(f" Query: {args.query}")
    print(f" Matches: {len(matches)}")
    print()

    for entry, manifest in matches[:args.limit]:

        print(f" {entry['id']}")
        print(f"   {manifest.get('name', '')}")
        print(f"   Category: {manifest.get('category', '')}")
        print()


def categories(args):

    counts = Counter()

    for entry in load_registry():

        manifest, _ = load_manifest(entry)

        counts[manifest.get("category", "other")] += 1

    banner()

    for name, count in sorted(counts.items()):

        print(f" {name:<25} {count}")


def inspect_component(args):

    entry = find_component(args.identifier)

    manifest, directory = load_manifest(entry)

    banner()

    print(json.dumps(
        manifest,
        indent=2,
        ensure_ascii=False
    ))

    print()
    print(f" Source: {directory.relative_to(ROOT)}")

    print()
    print(" Files:")

    for file in sorted(directory.iterdir()):

        if file.is_file():
            print(f"   {file.name}")


def required_notice_files(licensing):
    """Resolve and validate every notice declared by third-party dependencies."""
    if licensing.get("status") != "first-party-with-third-party-dependencies":
        return []

    dependencies = licensing.get("thirdParty")
    if not isinstance(dependencies, list) or not dependencies:
        raise ValueError("Third-party dependencies are not itemized")

    notices = {}
    for index, dependency in enumerate(dependencies):
        if not isinstance(dependency, dict):
            raise ValueError(f"Invalid third-party dependency record at index {index}")

        notice = dependency.get("notice")
        if not isinstance(notice, str) or not notice.strip():
            raise ValueError(
                f"Third-party dependency {dependency.get('name', index)!r} "
                "does not declare a notice file"
            )

        declared_path = ROOT / notice
        if declared_path.is_symlink():
            raise ValueError(
                f"Required third-party notice cannot be a symlink: {notice}"
            )

        source = safe_path(ROOT, notice)
        if not source.is_file():
            raise FileNotFoundError(
                f"Required third-party notice is missing or unsafe: {notice}"
            )
        if not source.resolve().is_relative_to(ROOT.resolve()):
            raise ValueError(f"Third-party notice escapes repository: {notice}")

        notices[source] = Path(notice)

    return sorted(notices.items(), key=lambda item: item[1].as_posix())


def add_component(args):

    entry = find_component(args.identifier)

    manifest, directory = load_manifest(entry)

    licensing = manifest.get("licensing", {})

    allowed, reason = export_decision(licensing)

    if not allowed:
        raise PermissionError(
            "Export blocked: this component is not cleared for "
            f"redistribution ({reason}). It remains available for "
            "inspection in the catalog. See "
            "docs/governance/licensing-policy.md."
        )

    identifier = entry["id"]

    if (
        Path(identifier).name != identifier
        or identifier in {".", ".."}
        or ":" in identifier
    ):
        raise ValueError("Unsafe component identifier")

    output = Path(args.output).resolve()

    destination = safe_path(output, identifier)

    if destination.exists():
        raise FileExistsError(
            f"Destination already exists: {destination}"
        )

    if destination.is_relative_to(ROOT):
        raise ValueError(
            "Export outside the source repository."
        )

    allowed = {
        ".html", ".css", ".js",
        ".json", ".md", ".svg",
        ".txt"
    }

    files = []

    for file in sorted(directory.rglob("*")):

        if file.is_symlink() or not file.is_file():
            continue

        relative = file.relative_to(directory)

        if any(part.startswith(".") for part in relative.parts):
            continue

        if not file.resolve().is_relative_to(directory):
            continue

        if file.suffix.lower() not in allowed:
            continue

        files.append((file, relative))

    if not files:
        raise ValueError("No exportable source files")

    destination.mkdir(parents=True, exist_ok=False)

    try:

        copied = set()

        for file, relative in files:

            target = safe_path(destination, str(relative))

            target.parent.mkdir(
                parents=True,
                exist_ok=True
            )

            if target.exists():
                raise FileExistsError(
                    f"Export path collision: {relative}"
                )

            shutil.copy2(file, target)
            copied.add(relative.as_posix())

        # A dependency-enabled component is exportable only when every
        # declared notice is present in the resulting package.
        for source, relative in required_notice_files(licensing):

            target = safe_path(destination, relative.as_posix())

            if relative.as_posix() in copied or target.exists():
                raise FileExistsError(
                    f"Required notice collides with component file: {relative}"
                )

            target.parent.mkdir(
                parents=True,
                exist_ok=True
            )
            shutil.copy2(source, target)
            copied.add(relative.as_posix())

    except Exception:

        shutil.rmtree(destination)
        raise

    banner()

    print(f" EXPORTED: {identifier}")
    print(f" Files: {len(files)}")
    print(f" Notices: {len(required_notice_files(licensing))}")
    print(f" Location: {destination}")

    print()
    print(" Source export only.")
    print(" Dependency and portability review required.")
    print(" Reference images are not exported.")


def doctor(args):

    banner()

    checks = {
        "Python runtime": sys.version.split()[0],
        "Node.js": shutil.which("node"),
        "Git": shutil.which("git"),
        "Registry": (REGISTRY / "registry.json").is_file(),
        "Explorer": (
            ROOT / "apps" / "explorer" / "index.html"
        ).is_file()
    }

    for name, value in checks.items():

        print(
            f" {name:<20} "
            f"{value if value else 'UNAVAILABLE'}"
        )

    print()
    print(" No Playwright required.")
    print(" No external Python dependencies.")


def positive_integer(value):

    number = int(value)

    if number < 1:
        raise argparse.ArgumentTypeError(
            "Value must be positive"
        )

    return number


def main():

    parser = argparse.ArgumentParser(
        prog="vectrix",
        description="Vectrix local developer toolkit"
    )

    commands = parser.add_subparsers(
        dest="command",
        required=True
    )

    p = commands.add_parser("info")
    p.set_defaults(handler=info)

    p = commands.add_parser("version")
    p.set_defaults(handler=lambda args: print(VERSION))

    p = commands.add_parser("list")
    p.add_argument("--category")
    p.add_argument("--limit", type=positive_integer, default=20)
    p.set_defaults(handler=list_components)

    p = commands.add_parser("search")
    p.add_argument("query")
    p.add_argument("--limit", type=positive_integer, default=20)
    p.set_defaults(handler=search)

    p = commands.add_parser("categories")
    p.set_defaults(handler=categories)

    p = commands.add_parser("inspect")
    p.add_argument("identifier")
    p.set_defaults(handler=inspect_component)

    p = commands.add_parser("add")
    p.add_argument("identifier")
    p.add_argument("--output", required=True)
    p.set_defaults(handler=add_component)

    p = commands.add_parser("doctor")
    p.set_defaults(handler=doctor)

    args = parser.parse_args()

    try:

        args.handler(args)
        return 0

    except Exception as exc:

        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
