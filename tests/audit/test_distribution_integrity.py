from __future__ import annotations

import importlib.util
import tempfile
import unittest

from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location(
    "vectrix_distribution_integrity_t",
    ROOT / "scripts" / "audit_distribution_integrity.py",
)
audit = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(audit)


class DistributionInventoryTests(unittest.TestCase):
    def test_recursively_inventories_nested_text_files(self):
        with tempfile.TemporaryDirectory() as temp:
            component = Path(temp) / "component"
            nested = component / "assets" / "nested"
            nested.mkdir(parents=True)
            source = nested / "widget.js"
            source.write_text("const value = 1;\n", encoding="utf-8")

            result = audit.inventory_component(component)

            self.assertEqual(1, result["fileCount"])
            self.assertEqual("text-files-inventoried", result["coverage"])
            self.assertEqual(
                "assets/nested/widget.js",
                result["files"][0]["path"],
            )
            self.assertEqual(
                "utf8-text-inventoried",
                result["files"][0]["inspection"],
            )
            self.assertEqual(64, len(result["files"][0]["sha256"]))

    def test_unsupported_assets_are_explicitly_uninspected(self):
        with tempfile.TemporaryDirectory() as temp:
            component = Path(temp) / "component"
            component.mkdir()
            (component / "preview.png").write_bytes(b"not-a-real-png")

            result = audit.inventory_component(component)

            self.assertEqual("incomplete", result["coverage"])
            self.assertEqual(
                "unsupported-format",
                result["files"][0]["inspection"],
            )
            self.assertEqual(64, len(result["files"][0]["sha256"]))

    def test_non_utf8_text_candidate_is_not_marked_as_inspected(self):
        with tempfile.TemporaryDirectory() as temp:
            component = Path(temp) / "component"
            component.mkdir()
            (component / "source.js").write_bytes(b"\xff\xfe")

            result = audit.inventory_component(component)

            self.assertEqual("incomplete", result["coverage"])
            self.assertEqual(
                "text-candidate-not-utf8",
                result["files"][0]["inspection"],
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)
