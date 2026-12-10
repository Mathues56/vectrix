"""Regression tests for the Source Studio integration in Explorer."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
EXPLORER = ROOT / "apps" / "explorer"


class SourceStudioIntegrationTests(unittest.TestCase):
    def test_explorer_loads_studio_styles_and_scripts_in_order(self):
        markup = (EXPLORER / "index.html").read_text(encoding="utf-8-sig")
        assets = [
            'href="studio/studio.css"',
            'src="script.js"',
            'src="studio/highlighter.js"',
            'src="studio/studio.js"',
        ]
        positions = [markup.find(asset) for asset in assets]
        self.assertTrue(all(position >= 0 for position in positions))
        self.assertEqual(positions, sorted(positions))

        for path in (
            EXPLORER / "studio" / "studio.css",
            EXPLORER / "studio" / "highlighter.js",
            EXPLORER / "studio" / "studio.js",
        ):
            self.assertTrue(path.is_file(), f"Missing Source Studio asset: {path}")

    def test_studio_dom_contract_exists(self):
        markup = (EXPLORER / "index.html").read_text(encoding="utf-8-sig")
        for selector in (
            'id="detail"',
            'id="detail-tabs"',
            'id="preview-panel"',
            'id="code-panel"',
            'id="source-code"',
            'id="detail-id"',
            'id="validation-status"',
        ):
            self.assertIn(selector, markup)

    def test_zip_action_is_hidden_when_archive_index_is_missing(self):
        source = (
            EXPLORER / "studio" / "studio.js"
        ).read_text(encoding="utf-8-sig")
        self.assertIn("archiveButton.hidden = true;", source)
        self.assertIn('fetch("./studio/archives.json"', source)
        self.assertIn("archiveButton.hidden = !archives", source)


if __name__ == "__main__":
    unittest.main()
