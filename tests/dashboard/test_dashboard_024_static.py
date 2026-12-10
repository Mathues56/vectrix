"""Static contract checks for the Dashboard 024 Kalium Vitals Signal Matrix.

These are source-level assertions: they confirm structure, local resources,
safety copy and privacy boundaries. They do not claim browser rendering,
visual parity or accessibility conformance. Browser behaviour is covered
separately by tests/dashboard/test_dashboard_024_browser.py.
"""
from __future__ import annotations

import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ID = "024-kalium-vitals-signal-matrix"
FOLDER = ROOT / "dashboards" / ID
FILES = ("index.html", "styles.css", "script.js", "README.md", "CHANGELOG.md")

# Marker text that must survive edits so the demo is never mistaken for real
# health data or a clinical product.
SAFETY_COPY = (
    "fictional",
    "not a clinical product",
)


class Structure(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.tabs = []
        self.scripts = []
        self.styles = []
        self.local_srcs = []
        self.img_srcs = []
        self.labels = set()
        self.tabpanels = 0
        self.dialogs = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "button" and a.get("role") == "tab":
            self.tabs.append(a)
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if tag == "link" and a.get("rel") == "stylesheet":
            self.styles.append(a.get("href"))
        if tag == "img" and a.get("src"):
            self.img_srcs.append(a["src"])
        if a.get("role") == "tabpanel":
            self.tabpanels += 1
        if tag == "dialog":
            self.dialogs += 1
        if tag == "label" and a.get("for"):
            self.labels.add(a["for"])


def read(name: str) -> str:
    return (FOLDER / name).read_text(encoding="utf-8-sig")


class Dashboard024StaticTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = read("index.html")
        cls.css = read("styles.css")
        cls.js = read("script.js")
        cls.readme = read("README.md")
        cls.parser = Structure()
        cls.parser.feed(cls.html)

    def test_required_files_present(self):
        for name in FILES:
            self.assertTrue((FOLDER / name).is_file(), f"missing {name}")

    def test_html_entry_points_are_local(self):
        self.assertEqual(self.parser.scripts, ["./script.js"])
        local_styles = [s for s in self.parser.styles
                        if not s.startswith("https://")]
        self.assertEqual(local_styles, ["./styles.css"])
        remote_styles = [s for s in self.parser.styles
                         if s.startswith("https://")]
        for href in remote_styles:
            self.assertTrue(href.startswith("https://fonts.googleapis.com"),
                            f"unexpected remote stylesheet: {href}")
        self.assertEqual([], self.parser.img_srcs, "no raster images expected")

    def test_no_external_asset_or_video_urls(self):
        for name in ("index.html", "styles.css", "script.js"):
            text = read(name)
            for url in re.findall(r"https?://[^\s\"')]+", text):
                # Font CSS is the only allowed runtime network request.
                self.assertTrue(
                    url.startswith(("https://fonts.googleapis.com",
                                    "https://fonts.gstatic.com"))
                    or url.startswith("http://www.w3.org"),
                    f"{name}: unexpected external resource {url}",
                )
        self.assertNotIn("<video", self.html)
        self.assertNotRegex(self.js, r"videoBed|VIDEO\.|\.play\(")

    def test_three_views_registered(self):
        views = [tab["data-view"] for tab in self.parser.tabs]
        self.assertEqual(views, ["overview", "panel", "recovery"])
        for tab in self.parser.tabs:
            self.assertEqual(tab.get("aria-controls"), "board-grid")
            self.assertIn(tab.get("id"), self.html)

    def test_tabpanel_and_dialog_semantics(self):
        self.assertEqual(self.parser.tabpanels, 1)
        self.assertEqual(self.parser.dialogs, 1)
        self.assertRegex(self.html, r'role="tabpanel"[^>]*aria-labelledby="tab-overview"')
        self.assertRegex(self.html, r'aria-selected="true"')
        self.assertRegex(self.html, r'aria-live="polite"')

    def test_dialog_fields_are_labelled(self):
        for field in ("reading-name", "reading-value", "reading-unit"):
            self.assertIn(field, self.parser.labels, f"{field} lacks a <label for>")

    def test_unique_ids(self):
        self.assertEqual(len(self.parser.ids), len(set(self.parser.ids)))

    def test_privacy_boundaries_in_source(self):
        # File selection must never trigger an upload primitive.
        for forbidden in ("fetch(", "XMLHttpRequest", "navigator.sendBeacon",
                          "FormData(", "WebSocket("):
            self.assertNotIn(forbidden, self.js, f"network primitive {forbidden} present")
        self.assertIn('type="file"', self.js)
        self.assertRegex(self.js, r"No upload was performed|not uploaded")

    def test_wearable_sync_is_labelled_simulation(self):
        self.assertIn("Simulate wearable sync", self.html)
        self.assertRegex(self.js, r"Wearable sync simulated")

    def test_safety_and_demo_copy_present(self):
        combined = (self.html + self.readme).lower()
        for phrase in SAFETY_COPY:
            self.assertIn(phrase, combined, f"missing safety copy: {phrase}")
        self.assertIn("demonstration", self.html.lower())

    def test_responsive_and_reduced_motion_css(self):
        for width in ("1040px", "720px", "430px"):
            self.assertIn(f"max-width: {width}", self.css)
        self.assertIn("prefers-reduced-motion", self.css)
        self.assertIn(":focus-visible", self.css)

    def test_readme_does_not_claim_browser_approval(self):
        lower = self.readme.lower()
        self.assertIn("browser", lower)
        self.assertNotIn("browser approved", lower)
        self.assertNotIn("production ready", lower)

    def test_catalog_marks_dashboard_unapproved(self):
        catalog = json.loads(
            (ROOT / "apps" / "explorer" / "catalog.json").read_text(
                encoding="utf-8-sig"
            )
        )
        entry = next(
            (x for x in catalog["items"] if x["id"] == "dashboard:" + ID), None
        )
        self.assertIsNotNone(entry, "dashboard 024 missing from catalog")
        self.assertFalse(entry["validation"]["approved"])
        self.assertTrue(entry["validation"]["staticReview"])


if __name__ == "__main__":
    unittest.main()
