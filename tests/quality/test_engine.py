import importlib.util
import json
import shutil
import sys
import tempfile
import unittest

from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]

SPEC = importlib.util.spec_from_file_location(
    "vectrix_quality_engine",
    ROOT / "scripts" / "quality" / "engine.py"
)

ENGINE = importlib.util.module_from_spec(SPEC)

sys.modules[SPEC.name] = ENGINE

SPEC.loader.exec_module(ENGINE)


class QualityGateTests(unittest.TestCase):

    def setUp(self):

        self.temp = tempfile.TemporaryDirectory()

        self.root = Path(self.temp.name)

        self.registry = (
            self.root / "components" / "registry"
        )

        self.component = self.registry / "demo"

        self.component.mkdir(parents=True)

        (self.root / "dashboards" / "demo").mkdir(
            parents=True
        )

        self.entry = {
            "id": "demo",
            "name": "Demo",
            "manifest": "demo/component.json"
        }

        self.manifest = {
            "id": "demo",
            "name": "Demo",
            "version": "1.0.0",
            "category": "controls",
            "origin": {
                "path": "dashboards/demo/"
            },
            "entry": {
                "html": "index.html",
                "css": "styles.css",
                "javascript": "script.js"
            },
            "validation": {
                "approved": False
            }
        }

        self.write_registry([self.entry])
        self.write_manifest()

        (self.component / "index.html").write_text(
            '<html><body>'
            '<button id="action">Demo</button>'
            '<script src="script.js"></script>'
            '</body></html>',
            encoding="utf-8"
        )

        (self.component / "styles.css").write_text(
            'button { color: black; }',
            encoding="utf-8"
        )

        (self.component / "script.js").write_text(
            'const ready = true;',
            encoding="utf-8"
        )

        (self.component / "README.md").write_text(
            '# Demo',
            encoding="utf-8"
        )

    def tearDown(self):
        self.temp.cleanup()

    def write_registry(self, entries):

        (self.registry / "registry.json").write_text(
            json.dumps({"components": entries}),
            encoding="utf-8"
        )

    def write_manifest(self):

        (self.component / "component.json").write_text(
            json.dumps(self.manifest),
            encoding="utf-8"
        )

    def audit(self):
        return ENGINE.QualityGate(self.root).run()

    def rules(self):

        return {
            item["rule"]
            for item in self.audit()["findings"]
        }

    def test_valid_component(self):

        if not shutil.which("node"):
            self.skipTest("Node.js unavailable")

        report = self.audit()

        self.assertEqual(report["status"], "PASS")
        self.assertEqual(report["summary"]["errors"], 0)

    def test_duplicate_registry_id(self):

        self.write_registry([self.entry, self.entry])

        self.assertIn("VQG-054", self.rules())

    def test_missing_source(self):

        (self.component / "styles.css").unlink()

        self.assertIn("VQG-042", self.rules())

    def test_invalid_manifest_identity(self):

        self.manifest["id"] = "wrong"
        self.write_manifest()

        self.assertIn("VQG-034", self.rules())

    def test_unsafe_manifest_path(self):

        self.entry["manifest"] = "../../secret.json"
        self.write_registry([self.entry])

        self.assertIn("VQG-032", self.rules())

    def test_duplicate_html_id(self):

        (self.component / "index.html").write_text(
            '<html><body>'
            '<div id="x"></div><div id="x"></div>'
            '</body></html>',
            encoding="utf-8"
        )

        self.assertIn("VQG-011", self.rules())

    def test_missing_local_reference(self):

        (self.component / "index.html").write_text(
            '<html><body><img src="missing.png">'
            '</body></html>',
            encoding="utf-8"
        )

        self.assertIn("VQG-016", self.rules())

    def test_invalid_javascript(self):

        if not shutil.which("node"):
            self.skipTest("Node.js unavailable")

        (self.component / "script.js").write_text(
            'const = ;',
            encoding="utf-8"
        )

        self.assertIn("VQG-020", self.rules())

    def test_unsupported_approval(self):

        self.manifest["validation"] = {
            "approved": True,
            "browserTested": False
        }

        self.write_manifest()

        self.assertIn("VQG-046", self.rules())

    def test_empty_registry(self):

        self.write_registry([])

        self.assertIn("VQG-051", self.rules())

    def test_invalid_json(self):

        (self.registry / "registry.json").write_text(
            '{"broken":',
            encoding="utf-8"
        )

        self.assertIn("VQG-001", self.rules())

    def test_missing_origin(self):

        self.manifest["origin"]["path"] = "missing/"
        self.write_manifest()

        self.assertIn("VQG-036", self.rules())


if __name__ == "__main__":
    unittest.main()
