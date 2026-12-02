from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time

from collections import Counter
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[2]
REGISTRY = ROOT / "components" / "registry"
ENGINE_VERSION = "1.1.0"


@dataclass(frozen=True)
class Finding:
    rule: str
    severity: str
    component: str
    file: str
    message: str


class HTMLInspector(HTMLParser):

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.references = []
        self.scripts = []
        self.has_html = False
        self.has_body = False

    def handle_starttag(self, tag, attrs):

        attrs = dict(attrs)

        if tag == "html":
            self.has_html = True

        if tag == "body":
            self.has_body = True

        if attrs.get("id"):
            self.ids.append(attrs["id"])

        if tag in {"script", "img", "source"}:

            if attrs.get("src"):
                self.references.append(attrs["src"])

        if tag == "link" and attrs.get("href"):
            self.references.append(attrs["href"])

        if tag == "script" and attrs.get("src"):
            self.scripts.append(attrs["src"])


class QualityGate:

    def __init__(self, root=ROOT):

        self.root = Path(root).resolve()
        self.registry = self.root / "components" / "registry"

        self.findings = []
        self.scanned = 0
        self.node = shutil.which("node")
        self.javascript_checked = 0
        self.html_checked = 0

    def add(self, rule, severity, component, file, message):

        self.findings.append(
            Finding(
                rule=rule,
                severity=severity,
                component=str(component),
                file=str(file),
                message=str(message),
            )
        )

    def display_path(self, path):

        try:
            return str(path.relative_to(self.root))

        except ValueError:
            return str(path)

    def safe_path(self, base, value):

        if not isinstance(value, str) or not value.strip():
            return None

        try:
            base = base.resolve()
            target = (base / value).resolve()

            if not target.is_relative_to(base):
                return None

            return target

        except (OSError, ValueError):
            return None

    def load_json(self, path, component):

        try:
            with path.open("r", encoding="utf-8-sig") as file:
                return json.load(file)

        except (OSError, ValueError, UnicodeError) as exc:

            self.add(
                "VQG-001",
                "ERROR",
                component,
                self.display_path(path),
                f"JSON read failure: {exc}",
            )

            return None

    def inspect_html(self, path, component, directory):

        try:
            source = path.read_text(encoding="utf-8-sig")

            inspector = HTMLInspector()
            inspector.feed(source)
            inspector.close()

            self.html_checked += 1

        except (OSError, ValueError, UnicodeError) as exc:

            self.add(
                "VQG-010",
                "ERROR",
                component,
                self.display_path(path),
                f"HTML inspection failed: {exc}",
            )

            return

        duplicates = [
            identifier
            for identifier, count in Counter(inspector.ids).items()
            if count > 1
        ]

        for identifier in duplicates:

            self.add(
                "VQG-011",
                "ERROR",
                component,
                self.display_path(path),
                f"Duplicate HTML identifier: {identifier}",
            )

        if not inspector.has_html or not inspector.has_body:

            self.add(
                "VQG-012",
                "WARNING",
                component,
                self.display_path(path),
                "Document shell is incomplete or is an HTML fragment.",
            )

        for reference in inspector.references:

            try:
                parsed = urlsplit(reference)

            except ValueError:

                self.add(
                    "VQG-013",
                    "ERROR",
                    component,
                    self.display_path(path),
                    f"Invalid resource reference: {reference}",
                )

                continue

            if (
                parsed.scheme
                or parsed.netloc
                or not parsed.path
            ):
                continue

            if parsed.path.startswith("/"):

                self.add(
                    "VQG-014",
                    "WARNING",
                    component,
                    self.display_path(path),
                    f"Root-relative resource needs server context: {reference}",
                )

                continue

            target = (path.parent / parsed.path).resolve()

            if not target.is_relative_to(self.root):

                self.add(
                    "VQG-017",
                    "ERROR",
                    component,
                    self.display_path(path),
                    f"Resource escapes repository: {reference}",
                )

                continue

            if not target.is_file():

                self.add(
                    "VQG-016",
                    "ERROR",
                    component,
                    self.display_path(path),
                    f"Missing local resource: {reference}",
                )

                continue

            if not target.is_relative_to(directory.resolve()):

                self.add(
                    "VQG-015",
                    "WARNING",
                    component,
                    self.display_path(path),
                    f"Resource depends on external component context: {reference}",
                )

                continue

            if not target.is_file():

                self.add(
                    "VQG-016",
                    "ERROR",
                    component,
                    self.display_path(path),
                    f"Missing local resource: {reference}",
                )

    def inspect_javascript(self, path, component):

        if not self.node:
            return

        try:

            result = subprocess.run(
                [self.node, "--check", str(path)],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=15,
                check=False,
            )

            self.javascript_checked += 1

            if result.returncode != 0:

                self.add(
                    "VQG-020",
                    "ERROR",
                    component,
                    self.display_path(path),
                    result.stderr.strip()[:1800],
                )

        except (OSError, subprocess.TimeoutExpired) as exc:

            self.add(
                "VQG-021",
                "ERROR",
                component,
                self.display_path(path),
                f"JavaScript validation failed: {exc}",
            )

    def inspect_component(self, entry):

        if not isinstance(entry, dict):

            self.add(
                "VQG-030", "ERROR", "registry",
                "registry.json",
                "Registry entry must be an object."
            )

            return

        component = entry.get("id")

        if not isinstance(component, str) or not component.strip():

            self.add(
                "VQG-031", "ERROR", "registry",
                "registry.json",
                "Missing or invalid component identifier."
            )

            return

        manifest_path = self.safe_path(
            self.registry,
            entry.get("manifest")
        )

        if manifest_path is None:

            self.add(
                "VQG-032", "ERROR", component,
                "registry.json",
                "Invalid or unsafe manifest reference."
            )

            return

        manifest = self.load_json(manifest_path, component)

        if not isinstance(manifest, dict):

            if manifest is not None:
                self.add(
                    "VQG-033", "ERROR", component,
                    self.display_path(manifest_path),
                    "Manifest must be a JSON object."
                )

            return

        self.scanned += 1
        directory = manifest_path.parent

        if manifest.get("id") != component:

            self.add(
                "VQG-034", "ERROR", component,
                self.display_path(manifest_path),
                "Registry and manifest identifiers do not match."
            )

        required = [
            "name",
            "version",
            "category",
            "origin",
            "entry",
        ]

        for field in required:

            if field not in manifest:

                self.add(
                    "VQG-035", "ERROR", component,
                    self.display_path(manifest_path),
                    f"Missing manifest field: {field}"
                )

        origin = manifest.get("origin")

        if isinstance(origin, dict) and origin.get("path"):

            origin_path = self.safe_path(
                self.root,
                origin["path"]
            )

            if origin_path is None or not origin_path.exists():

                self.add(
                    "VQG-036", "ERROR", component,
                    self.display_path(manifest_path),
                    "Component origin does not resolve."
                )

        else:

            self.add(
                "VQG-037", "WARNING", component,
                self.display_path(manifest_path),
                "Origin path is not documented."
            )

        files = manifest.get("entry", {})

        if not isinstance(files, dict):

            self.add(
                "VQG-040", "ERROR", component,
                self.display_path(manifest_path),
                "Manifest entry must be an object."
            )

            return

        defaults = {
            "html": "index.html",
            "css": "styles.css",
            "javascript": "script.js",
        }

        for kind, default in defaults.items():

            if kind not in files:

                self.add(
                    "VQG-041", "WARNING", component,
                    self.display_path(manifest_path),
                    f"Missing explicit entry: {kind}; checking default."
                )

            target = self.safe_path(
                directory,
                files.get(kind, default)
            )

            if target is None or not target.is_file():

                self.add(
                    "VQG-042", "ERROR", component,
                    self.display_path(manifest_path),
                    f"Missing or unsafe {kind} entry."
                )

                continue

            if target.stat().st_size == 0:

                self.add(
                    "VQG-043", "WARNING", component,
                    self.display_path(target),
                    "Source file is empty."
                )

            if kind == "html":
                self.inspect_html(target, component, directory)

            if kind == "javascript":
                self.inspect_javascript(target, component)

        if not (directory / "README.md").is_file():

            self.add(
                "VQG-044", "WARNING", component,
                self.display_path(directory),
                "Component documentation is missing."
            )

        validation = manifest.get("validation")

        if not isinstance(validation, dict):

            self.add(
                "VQG-045", "WARNING", component,
                self.display_path(manifest_path),
                "Validation metadata is missing."
            )

        elif validation.get("approved") is True:

            if validation.get("browserTested") is not True:

                self.add(
                    "VQG-046", "ERROR", component,
                    self.display_path(manifest_path),
                    "Approval is asserted without browser validation."
                )

    def run(self):

        started = time.perf_counter()

        registry = self.load_json(
            self.registry / "registry.json",
            "registry"
        )

        entries = []

        if isinstance(registry, dict):

            entries = registry.get("components", [])

            if not isinstance(entries, list):

                self.add(
                    "VQG-050", "ERROR", "registry",
                    "registry.json",
                    "Components must be an array."
                )

                entries = []

            elif not entries:

                self.add(
                    "VQG-051", "ERROR", "registry",
                    "registry.json",
                    "Registry is empty."
                )

        elif registry is not None:

            self.add(
                "VQG-052", "ERROR", "registry",
                "registry.json",
                "Registry root must be an object."
            )

        seen = set()

        if not self.node:

            self.add(
                "VQG-053", "ERROR", "environment",
                "",
                "Node.js unavailable. JavaScript validation cannot run."
            )

        for entry in entries:

            if isinstance(entry, dict):

                component = entry.get("id")

                if isinstance(component, str):

                    if component in seen:

                        self.add(
                            "VQG-054", "ERROR", component,
                            "registry.json",
                            "Duplicate registry identifier."
                        )

                    seen.add(component)

            self.inspect_component(entry)

        severity = Counter(
            finding.severity
            for finding in self.findings
        )

        errors = severity.get("ERROR", 0)
        warnings = severity.get("WARNING", 0)

        failed_components = {
            finding.component
            for finding in self.findings
            if finding.severity == "ERROR"
            and finding.component in seen
        }

        status = "FAIL" if errors else (
            "PASS_WITH_WARNINGS" if warnings else "PASS"
        )

        return {
            "engine": "VECTRIX Quality Gate",
            "version": ENGINE_VERSION,
            "generated_at": datetime.now(
                timezone.utc
            ).isoformat(),
            "scope": "STATIC_VALIDATION",
            "status": status,
            "production_approved": False,
            "browser_tested": False,
            "accessibility_tested": False,
            "visual_parity_tested": False,
            "summary": {
                "registered_components": len(entries),
                "unique_ids": len(seen),
                "scanned_manifests": self.scanned,
                "html_inspected": self.html_checked,
                "javascript_checked": self.javascript_checked,
                "components_with_errors": len(failed_components),
                "errors": errors,
                "warnings": warnings,
                "duration_seconds": round(
                    time.perf_counter() - started, 3
                ),
            },
            "rules": dict(
                sorted(
                    Counter(
                        finding.rule
                        for finding in self.findings
                    ).items()
                )
            ),
            "findings": [
                asdict(finding)
                for finding in self.findings
            ],
        }


def main():

    parser = argparse.ArgumentParser(
        description="Vectrix static quality validation"
    )

    parser.add_argument(
        "--root",
        type=Path,
        default=ROOT
    )

    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "reports" / "quality" / "latest.json"
    )

    args = parser.parse_args()

    gate = QualityGate(args.root)
    report = gate.run()
    summary = report["summary"]

    args.output.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    args.output.write_text(
        json.dumps(report, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )

    print()
    print("=" * 58)
    print(" VECTRIX | QUALITY GATE V1")
    print("=" * 58)

    for key, value in summary.items():
        print(f" {key:<29} {value}")

    print("-" * 58)
    print(f" STATUS: {report['status']}")
    print(" SCOPE: Static validation only")
    print("=" * 58)

    for finding in report["findings"][:20]:

        print(
            f"[{finding['severity']}] "
            f"{finding['rule']} | "
            f"{finding['component']} | "
            f"{finding['message']}"
        )

    print()
    print(f"Full report: {args.output}")

    return 1 if summary["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
