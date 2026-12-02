"""Repeatable static audit for recently extracted Vectrix components.

Does not claim browser, accessibility or visual-parity certification.
Run: python scripts/audit_extractions.py
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_FILES = ("index.html", "styles.css", "script.js", "README.md", "component.json")
DASHBOARDS = ("021", "022", "023")


def audit(root: Path = ROOT) -> dict:
    registry_root = root / "components" / "registry"
    data = json.loads((registry_root / "registry.json").read_text(encoding="utf-8-sig"))
    entries = [x for x in data["components"]
               if isinstance(x.get("id"), str)
               and x["id"][:3] in DASHBOARDS
               and x["id"][3:4] == "-"]
    dashboards = {}
    for num in DASHBOARDS:
        candidates = list((root / "dashboards").glob(f"{num}-*/script.js"))
        if len(candidates) != 1:
            raise ValueError(f"Expected exactly one dashboard {num}, found {len(candidates)}")
        dashboards[num] = candidates[0]

    result = []
    for entry in sorted(entries, key=lambda x: x["id"]):
        identifier = entry["id"]
        num = identifier[:3]
        directory = registry_root / identifier
        manifest_file = directory / "component.json"
        present = all((directory / f).is_file() for f in REQUIRED_FILES)
        manifest_ok = False
        manifest = {}
        if manifest_file.is_file():
            try:
                manifest = json.loads(manifest_file.read_text(encoding="utf-8-sig"))
                manifest_ok = (
                    manifest.get("id") == identifier
                    and str(manifest.get("origin", {}).get("dashboard", "")) == num
                )
            except (ValueError, TypeError, AttributeError):
                pass
        component_script = directory / "script.js"
        script_bytes = component_script.read_bytes() if component_script.is_file() else b""
        dashboard_script = dashboards[num].read_bytes()
        is_copy = component_script.is_file() and script_bytes == dashboard_script
        result.append({
            "id": identifier,
            "dashboard": num,
            "classification": (
                "full_dashboard_runtime_copy" if is_copy else
                "focused_standalone_preview" if num in ("022", "023") else
                "separate_script_unverified"
            ),
            "browserSmokeTested": manifest.get("validation", {}).get("browserTested") is True,
            "sourceFilesPresent": present,
            "manifestIdentityValid": manifest_ok,
            "scriptBytes": len(script_bytes)
        })

    copies = sum(x["classification"] == "full_dashboard_runtime_copy" for x in result)
    scoped = sum(x["classification"] == "focused_standalone_preview" for x in result)
    smoke = sum(x["browserSmokeTested"] for x in result)
    return {
        "schemaVersion": 1,
        "audit": "extraction-static-021-023",
        "dashboards": {n: sum(x["dashboard"] == n for x in result) for n in DASHBOARDS},
        "total": len(result),
        "fullRuntimeCopies": copies,
        "scopedStandalonePreviews": scoped,
        "separateScriptsUnverified": len(result) - copies - scoped,
        "browserSmokeTestedComponents": smoke,
        "allExpectedFilesPresent": all(x["sourceFilesPresent"] for x in result),
        "allManifestIdentitiesValid": all(x["manifestIdentityValid"] for x in result),
        "browserTested": smoke == len(result),
        "visualParityTested": False,
        "independenceCertified": False,
        "items": result
    }


def main() -> int:
    report = audit()
    out = ROOT / "reports" / "audits" / "extractions-021-023.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n",
                   encoding="utf-8")
    print("VECTRIX EXTRACTION AUDIT")
    print("Registered components:", report["total"])
    print("Full dashboard-runtime copies:", report["fullRuntimeCopies"])
    print("Focused standalone previews:", report["scopedStandalonePreviews"])
    print("Other separate scripts:", report["separateScriptsUnverified"])
    print("Browser-smoke-tested components:", report["browserSmokeTestedComponents"])
    print("Source files present:", report["allExpectedFilesPresent"])
    print("Manifest identities valid:", report["allManifestIdentitiesValid"])
    print("Browser smoke evidence comes from manifests; this static audit does not rerun the browser")
    print("Visual parity: NOT RUN")
    return 0 if report["allExpectedFilesPresent"] and report["allManifestIdentitiesValid"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
