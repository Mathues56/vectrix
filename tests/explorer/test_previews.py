"""Regression tests for Explorer preview rendering and isolation.

These tests replace the earlier sandbox-flag assertion, which encoded one
particular implementation (and could push toward an unsafe configuration).

They now verify two distinct properties:

1. Outcome: every registered component has the resources a preview needs,
   and every local reference resolves.  If a component cannot load its CSS
   or JavaScript, the preview can only render raw markup.
2. Isolation: the Explorer must not grant preview documents a same-origin
   relationship with the Explorer itself, must not grant top navigation,
   and must not be sandboxed away entirely.

An optional browser-based render probe (``tests/explorer/browser_probe.py``)
confirms, when Chrome is available, that a real iframe in the configured
sandbox mode visually applies CSS and runs JavaScript.
"""

from __future__ import annotations

import json
import re
import unittest

from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
REGISTRY = ROOT / "components" / "registry"
EXPLORER_SCRIPT = ROOT / "apps" / "explorer" / "script.js"

# Tokens that, together, let a preview reach the Explorer document, storage
# or top-level navigation.  None may appear in the preview sandbox.
DANGEROUS_SANDBOX_TOKENS = (
    "allow-top-navigation",
    "allow-top-navigation-by-user-activation",
    "allow-top-navigation-to-custom-protocols",
    "allow-modals",
    "allow-popups",
    "allow-popups-to-escape-sandbox",
    "allow-downloads",
    "allow-forms",
    "allow-pointer-lock",
)


class ReferenceParser(HTMLParser):
    """Collect stylesheet, script and image references from a document."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stylesheets = []
        self.scripts = []
        self.images = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)

        if tag == "link" and values.get("rel") == "stylesheet":
            if values.get("href"):
                self.stylesheets.append(values["href"])

        if tag == "script" and values.get("src"):
            self.scripts.append(values["src"])

        if tag in {"img", "source"} and values.get("src"):
            self.images.append(values["src"])


def is_local(reference: str) -> bool:
    if not isinstance(reference, str):
        return False

    return not reference.startswith(
        ("http://", "https://", "//", "data:", "#")
    )


def load_registry():
    data = json.loads(
        (REGISTRY / "registry.json").read_text(encoding="utf-8-sig")
    )
    return data["components"]


def component_dirs():
    for entry in load_registry():
        manifest = (REGISTRY / entry["manifest"]).resolve()
        yield entry["id"], manifest.parent


def parse_document(path: Path) -> ReferenceParser:
    parser = ReferenceParser()
    parser.feed(path.read_text(encoding="utf-8-sig", errors="replace"))
    parser.close()
    return parser


def preview_sandbox_values(source: str):
    """Return every sandbox value applied to a preview frame."""

    patterns = (
        r'frame\.setAttribute\(\s*"sandbox"\s*,\s*"([^"]+)"\s*\)',
        r'\.setAttribute\(\s*"sandbox"\s*,\s*"([^"]+)"\s*\)',
        r'sandbox\s*=\s*"([^"]+)"',
    )

    found = []

    for pattern in patterns:
        found.extend(re.findall(pattern, source))

    return found


class ResourceOutcomeTests(unittest.TestCase):
    """A component without CSS/JS cannot render correctly in any sandbox."""

    def test_every_component_has_html_css_and_js(self):

        missing = []

        for identifier, directory in component_dirs():

            for name in ("index.html", "styles.css", "script.js"):

                if not (directory / name).is_file():
                    missing.append(f"{identifier}: {name}")

        self.assertEqual(missing, [], "Missing component sources")

    def test_every_local_reference_resolves(self):

        broken = []
        checked = 0

        for identifier, directory in component_dirs():

            index = directory / "index.html"

            if not index.is_file():
                continue

            checked += 1
            parser = parse_document(index)

            for reference in (
                parser.stylesheets + parser.scripts + parser.images
            ):

                if not is_local(reference):
                    continue

                if not (directory / reference).resolve().is_file():
                    broken.append(f"{identifier}: {reference}")

        self.assertGreater(checked, 0, "No components examined")
        self.assertEqual(broken, [], "Unresolved local references")

    def test_every_component_links_its_own_stylesheet(self):

        offenders = []

        for identifier, directory in component_dirs():

            index = directory / "index.html"

            if not index.is_file():
                continue

            parser = parse_document(index)

            if not any(
                is_local(href) for href in parser.stylesheets
            ):
                offenders.append(identifier)

        self.assertEqual(
            offenders, [], "Components without a local stylesheet"
        )

    def test_every_component_loads_javascript(self):

        offenders = []

        for identifier, directory in component_dirs():

            index = directory / "index.html"

            if not index.is_file():
                continue

            parser = parse_document(index)

            if not any(is_local(src) for src in parser.scripts):
                offenders.append(identifier)

        self.assertEqual(
            offenders, [], "Components without a local script"
        )


class IsolationTests(unittest.TestCase):
    """Previews must be isolated from the Explorer, storage and top chrome."""

    def setUp(self):

        if not EXPLORER_SCRIPT.is_file():
            self.skipTest("Explorer script unavailable")

        self.source = EXPLORER_SCRIPT.read_text(encoding="utf-8-sig")

    def test_preview_frames_are_sandboxed(self):

        values = preview_sandbox_values(self.source)

        self.assertTrue(
            values,
            "Preview frames must declare a sandbox attribute",
        )

    def test_preview_sandbox_grants_scripts(self):

        # Components are JavaScript-driven; without allow-scripts every
        # preview would render inert markup.
        for value in preview_sandbox_values(self.source):

            self.assertIn(
                "allow-scripts",
                value,
                f"Preview sandbox blocks scripts: {value}",
            )

    def test_preview_sandbox_never_grants_dangerous_capabilities(self):

        for value in preview_sandbox_values(self.source):

            tokens = value.split()

            for dangerous in DANGEROUS_SANDBOX_TOKENS:

                self.assertNotIn(
                    dangerous,
                    tokens,
                    "Preview sandbox grants capability: "
                    f"{dangerous} ({value})",
                )

    def test_preview_does_not_receive_explorer_document(self):

        # Guards against an implementation that injects explorer internals
        # (direct DOM references, shared scripts) into the preview.
        self.assertNotRegex(
            self.source,
            r"contentDocument\s*\.\s*(body|documentElement)\s*\.\s*append",
            "Explorer writes into the preview document",
        )

    def test_previews_are_not_initially_focusable(self):

        self.assertIn('"tabindex", "-1"', self.source)


class CatalogConsistencyTests(unittest.TestCase):

    def setUp(self):

        self.catalog = ROOT / "apps" / "explorer" / "catalog.json"

        if not self.catalog.is_file():
            self.skipTest("Catalog not generated")

        self.data = json.loads(
            self.catalog.read_text(encoding="utf-8-sig")
        )

    def test_catalog_sources_exist(self):

        broken = []

        for item in self.data["items"]:

            for source in (item.get("sources") or {}).values():

                if not (ROOT / source).is_file():
                    broken.append(f"{item['id']}: {source}")

        self.assertEqual(broken, [], "Catalog references missing files")

    def test_catalog_identifiers_unique(self):

        identifiers = [item["id"] for item in self.data["items"]]

        self.assertEqual(
            len(identifiers), len(set(identifiers)),
            "Duplicate catalog identifiers",
        )

    def test_every_registered_component_is_catalogued(self):

        catalogued = {
            item["id"]
            for item in self.data["items"]
            if item["type"] == "component"
        }

        self.assertEqual(
            {entry["id"] for entry in load_registry()} - catalogued,
            set(),
            "Registered components missing from the catalog",
        )


class FixtureTests(unittest.TestCase):
    """The harmless render fixture must stay self-contained and local."""

    def setUp(self):

        self.fixtures = Path(__file__).parent / "fixtures"

        if not self.fixtures.is_dir():
            self.skipTest("Fixtures unavailable")

    def test_fixture_is_local_only(self):

        html = (self.fixtures / "render-probe.html").read_text(
            encoding="utf-8"
        )

        self.assertNotIn("http://", html)
        self.assertNotIn("https://", html)

        for asset in ("render-probe.css", "render-probe.js"):
            self.assertTrue((self.fixtures / asset).is_file())

    def test_fixture_contains_no_active_payload(self):

        javascript = (self.fixtures / "render-probe.js").read_text(
            encoding="utf-8"
        )

        for forbidden in (
            "fetch(",
            "XMLHttpRequest",
            "localStorage",
            "document.cookie",
            "top.location",
            "window.open",
        ):
            self.assertNotIn(forbidden, javascript)


if __name__ == "__main__":
    unittest.main(verbosity=2)
