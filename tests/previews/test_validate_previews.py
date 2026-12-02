import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

FILE = Path(__file__).resolve().parents[2] / "scripts" / "validate_previews.py"
spec = importlib.util.spec_from_file_location("vectrix_preview_validator", FILE)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class PreviewTests(unittest.TestCase):
    def test_duplicate_ids(self):
        parser = module.PreviewParser()
        parser.feed('<div id="x"><button id="x">Go</button></div>')
        self.assertNotEqual(len(parser.ids), len(set(parser.ids)))

    def test_detect_original_runtime_copy(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            registry = root / "components" / "registry"
            component = registry / "022-demo"
            component.mkdir(parents=True)
            dashboard = root / "dashboards" / "022-demo"
            dashboard.mkdir(parents=True)
            (dashboard / "script.js").write_text("same", encoding="utf-8")
            d2 = root / "dashboards" / "023-demo"
            d2.mkdir()
            (d2 / "script.js").write_text("other", encoding="utf-8")
            (registry / "registry.json").write_text(
                json.dumps({"components": [{"id": "022-demo"}]}), encoding="utf-8")
            (component / "index.html").write_text(
                '<link rel="stylesheet" href="styles.css"><article id="p"></article><script src="script.js"></script>',
                encoding="utf-8")
            (component / "script.js").write_text("same", encoding="utf-8")
            (component / "styles.css").write_text("", encoding="utf-8")
            (component / "README.md").write_text("# Demo", encoding="utf-8")
            (component / "component.json").write_text(
                json.dumps({"validation": {"approved": False, "browserTested": False}}),
                encoding="utf-8")
            self.assertTrue(any("copied" in x for x in module.validate(root)["errors"]))
            (component / "script.js").write_text("isolated", encoding="utf-8")
            self.assertEqual([], module.validate(root)["errors"])


if __name__ == "__main__":
    unittest.main()
