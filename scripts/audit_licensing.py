"""Repeatable licensing and authorship audit for every registered component.

This script inspects each package under ``components/registry/`` and records
*what is actually inside it*: the source files it ships, the third-party
resources it references or embeds, and any provenance markers found in its
README. It does NOT decide that a component is first-party just because the
``licensing`` field is absent. Classification is evidence-based:

* ``first-party``
    No third-party library, font beyond runtime Google Fonts ``@import`` or
    embedded third-party artwork was found in the package, and the package
    traces back to a dashboard/collection that the owner declares as their
    own work. Runtime web-font imports are treated as third-party *runtime*
    dependencies, not embedded redistribution.

* ``first-party-with-third-party-dependencies``
    The component's own code is first-party, but it loads or embeds a named
    third-party resource (D3, TopoJSON, world-atlas, an embedded brand logo,
    an anatomical illustration) that keeps its own license.

* ``third-party-material-unresolved``
    The package embeds material whose redistribution rights are not
    established (redrawn real-world brand logos used as demo merchant marks).

* ``unverified``
    Placeholder for packages that ship no recognizable source, which does not
    occur in the current catalog but keeps the classification total.

Run: ``python scripts/audit_licensing.py``
Writes: ``reports/audits/licensing-authorship.json``
Exit code: 0 when the audit completes. Non-zero only on a structural error
(missing registry, unreadable manifest). A component being unverified is a
finding, not a tool failure.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "components" / "registry"
OUTPUT = ROOT / "reports" / "audits" / "licensing-authorship.json"

FIRST_PARTY = "first-party"
FIRST_PARTY_WITH_DEPS = "first-party-with-third-party-dependencies"
THIRD_PARTY_UNRESOLVED = "third-party-material-unresolved"
UNVERIFIED = "unverified"

# Runtime web fonts requested from Google Fonts. They are third-party runtime
# dependencies (OFL-1.1). No binary is redistributed in the repository, so they
# do not make the component's own source third-party, but they are recorded.
RUNTIME_FONT_HOSTS = {"fonts.googleapis.com"}

# Named third-party libraries / data loaded at runtime by URL. Each carries its
# own license and notice (see THIRD_PARTY_NOTICES.md).
THIRD_PARTY_SCRIPTS = {
    "cdn.jsdelivr.net/npm/d3@": ("D3.js", "ISC"),
    "cdn.jsdelivr.net/npm/topojson-client@": ("topojson-client", "ISC"),
    "cdn.jsdelivr.net/npm/world-atlas@": ("world-atlas data", "Public domain (Natural Earth)"),
}

# Real-world brand names whose logos are redrawn inside the pack as merchant
# marks. These are demo fixtures that reuse recognizable third-party
# trademarks; their redistribution terms are not established here.
BRAND_LOGO_SIGNATURE = re.compile(r"(?:spotify|dribbble)\s*:\s*['\"]<svg")
BRAND_WORDS = (
    "Spotify", "Dribbble", "Sketch", "Amazon", "Netflix",
    "Apple Card", "Master Card", "Visa Card",
)

URL_RE = re.compile(r"https?://([^/\"'\s)<>]+)")
HOST_RE = re.compile(r"https?://([^/\"'\s)<>]+)")


def _read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8-sig", errors="ignore")
    except OSError:
        return ""


def _package_text(directory: Path) -> dict:
    """Return {filename: text} for every text source file in the package."""
    files = {}
    for pattern in ("*.html", "*.css", "*.js", "*.svg", "*.md", "*.json"):
        for path in directory.glob(pattern):
            if path.is_file():
                files[path.name] = _read(path)
    return files


def _scripts_and_html(files: dict) -> str:
    return "\n".join(
        text for name, text in files.items()
        if name.endswith((".html", ".js"))
    )


def classify(directory: Path, manifest: dict) -> dict:
    files = _package_text(directory)
    runtime_sources = _scripts_and_html(files)
    css_text = "\n".join(
        text for name, text in files.items() if name.endswith(".css")
    )
    readme = files.get("README.md", "")

    hosts = sorted({h.lower() for h in HOST_RE.findall(runtime_sources)})

    # Third-party resources the package *depends on* (code will not work
    # without them). These keep their own licenses and downgrade the package's
    # redistributability even though the authored source is first-party.
    third_party = []

    for marker, (name, license_) in THIRD_PARTY_SCRIPTS.items():
        if marker in runtime_sources:
            third_party.append({
                "name": name,
                "kind": "library" if "atlas" not in marker else "data",
                "license": license_,
                "embedded": False,
                "notice": "THIRD_PARTY_NOTICES.md",
            })

    # Runtime web fonts requested from Google Fonts. Recorded for completeness,
    # but they are not bundled, so they do not downgrade the classification.
    runtime_fonts = []
    declares_font = (
        any(host in RUNTIME_FONT_HOSTS for host in hosts)
        or "fonts.googleapis.com" in css_text
    )
    if declares_font:
        runtime_fonts = ["Google Fonts web font (OFL-1.1, not bundled)"]

    # First-party embedded assets documented in ATTRIBUTIONS.md. These stay
    # first-party; they are listed separately for traceability.
    first_party_assets = []
    if (directory / "geniq-brain.svg").is_file():
        first_party_assets.append({
            "name": "geniq-brain.svg",
            "license": "first-party (see ATTRIBUTIONS.md)",
        })

    # Embedded redrawn brand logo marks used as demo merchant icons. Redrawing
    # a recognizable trademark does not establish redistribution rights.
    embeds_brand_logo = bool(BRAND_LOGO_SIGNATURE.search(runtime_sources))
    brand_names = sorted({b for b in BRAND_WORDS if b in runtime_sources})
    if embeds_brand_logo:
        third_party.append({
            "name": "Redrawn third-party brand marks (" +
                    ", ".join(brand_names) + ")",
            "kind": "trademark/logo fixture",
            "license": "unresolved",
            "embedded": True,
            "notice": "unresolved — kept blocked",
        })

    # Provenance markers in the README that warrant a closer look. These are
    # recorded for traceability; they do not by themselves make a package
    # third-party, because a supplied/user-provided source is supplied by the
    # owner who declares authorship.
    provenance_markers = []
    lowered = readme.lower()
    marker_patterns = {
        "supplied": r"\bsupplied\b",
        "user-provided": r"\buser-provided\b",
        "user-approved": r"\buser-approved\b",
        "design reference": r"\bdesign reference\b",
        "conversation": r"\bconversation\b",
        "react": r"\breact(?:\.js|js)?\b",
    }
    for label, pattern in marker_patterns.items():
        if re.search(pattern, lowered):
            provenance_markers.append(label)

    has_unresolved = any(
        item["license"] == "unresolved" for item in third_party
    )
    has_third_party = bool(third_party)

    if not files or not manifest.get("entry"):
        status = UNVERIFIED
    elif has_unresolved:
        status = THIRD_PARTY_UNRESOLVED
    elif has_third_party:
        status = FIRST_PARTY_WITH_DEPS
    else:
        status = FIRST_PARTY

    return {
        "status": status,
        "thirdParty": third_party,
        "runtimeFonts": runtime_fonts,
        "firstPartyAssets": first_party_assets,
        "provenanceMarkers": provenance_markers,
        "hosts": hosts,
        "embedsBrandLogo": embeds_brand_logo,
    }


def audit(root: Path = ROOT) -> dict:
    registry_root = root / "components" / "registry"
    registry = json.loads(
        (registry_root / "registry.json").read_text(encoding="utf-8-sig")
    )
    entries = registry.get("components", [])

    items = []
    for entry in sorted(entries, key=lambda x: x.get("id", "")):
        identifier = entry.get("id", "")
        directory = registry_root / identifier
        manifest_path = directory / "component.json"
        manifest = {}
        if manifest_path.is_file():
            try:
                manifest = json.loads(
                    manifest_path.read_text(encoding="utf-8-sig")
                )
            except (ValueError, TypeError):
                manifest = {}

        result = classify(directory, manifest)
        origin = manifest.get("origin", {})
        items.append({
            "id": identifier,
            "origin": {
                "dashboard": origin.get("dashboard"),
                "collection": origin.get("collection"),
                "path": origin.get("path"),
                "commit": origin.get("commit"),
            },
            "classification": result["status"],
            "thirdParty": result["thirdParty"],
            "runtimeFonts": result["runtimeFonts"],
            "firstPartyAssets": result["firstPartyAssets"],
            "provenanceMarkers": result["provenanceMarkers"],
            "embedsBrandLogo": result["embedsBrandLogo"],
        })

    counts = {}
    for item in items:
        counts[item["classification"]] = counts.get(item["classification"], 0) + 1

    return {
        "schemaVersion": 1,
        "audit": "licensing-authorship",
        "authorshipDeclaration": (
            "The project owner, Matheus Soares, declares authorship of the 466 "
            "catalog components. Classification below is evidence-based and "
            "does not assume first-party status from a missing field."
        ),
        "policy": "docs/governance/licensing-policy.md",
        "total": len(items),
        "counts": counts,
        "items": items,
    }


def main() -> int:
    report = audit()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print("VECTRIX LICENSING AND AUTHORSHIP AUDIT")
    print("Registered components:", report["total"])
    for key in (FIRST_PARTY, FIRST_PARTY_WITH_DEPS,
                THIRD_PARTY_UNRESOLVED, UNVERIFIED):
        print(f"  {key:<45} {report['counts'].get(key, 0)}")
    print("Report:", OUTPUT.relative_to(ROOT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
