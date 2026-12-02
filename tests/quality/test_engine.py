"""Regression tests for the Vectrix quality engine."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

MODULE = Path(__file__).resolve().parents[2] / "scripts" / "quality" / "engine.py"
spec = importlib.util.spec_from_file_location("vectrix_quality_engine", MODULE)
quality = importlib.util.module_from_spec(spec)
spec.loader.exec_module(quality)


class QualityEngineTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.registry = self.root / "components" / "registry"
        self.component = self.registry / "demo"
        self.component.mkdir(parents=True)
        for name in ("index.html", "styles.css", "script.js", "README.md"):
            (self.component / name).write_text("test", encoding="utf-8")
        self.manifest = {"id": "demo", "name": "Demo", "version": "1.0.0",
                         "category": "charts", "kind": "primitive",
                         "entry": {"html": "index.html", "css": "styles.css",
                                   "javascript": "script.js"}}
        self.write_manifest(self.manifest)
        self.write_registry([{"id": "demo", "manifest": "demo/component.json"}])

    def write_manifest(self, data):
        (self.component / "component.json").write_text(json.dumps(data), encoding="utf-8")

    def write_registry(self, entries):
        (self.registry / "registry.json").write_text(
            json.dumps({"components": entries}), encoding="utf-8")

    def test_valid_component(self):
        self.assertEqual("passed", quality.validate(self.root)["status"])

    def test_duplicate_id(self):
        row = {"id": "demo", "manifest": "demo/component.json"}
        self.write_registry([row, row])
        self.assertIn("Duplicate component ID", str(quality.validate(self.root)["errors"]))

    def test_missing_source_fails(self):
        (self.component / "script.js").unlink()
        self.assertEqual("failed", quality.validate(self.root)["status"])

    def test_manifest_id_mismatch(self):
        self.manifest["id"] = "other"
        self.write_manifest(self.manifest)
        self.assertEqual("failed", quality.validate(self.root)["status"])

    def test_path_traversal_rejected(self):
        self.write_registry([{"id": "demo", "manifest": "../../other.json"}])
        self.assertEqual("failed", quality.validate(self.root)["status"])

    def test_malformed_registry(self):
        (self.registry / "registry.json").write_text("{", encoding="utf-8")
        self.assertEqual("failed", quality.validate(self.root)["status"])


if __name__ == "__main__":
    unittest.main()
