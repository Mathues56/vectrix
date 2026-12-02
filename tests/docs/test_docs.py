"""Documentation link integrity regressions."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

MODULE = Path(__file__).resolve().parents[2] / "scripts" / "validate_docs.py"
spec = importlib.util.spec_from_file_location("vectrix_validate_docs", MODULE)
docs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(docs)


class DocsTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        for name in docs.REQUIRED:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("# Valid Heading\n", encoding="utf-8")
    def test_valid_documents(self):
        self.assertEqual([], docs.validate(self.root))
    def test_missing_document(self):
        (self.root / docs.REQUIRED[0]).unlink()
        self.assertTrue(docs.validate(self.root))
    def test_broken_link(self):
        path = self.root / docs.REQUIRED[0]
        path.write_text("# Links\n[missing](../not-here.md)\n", encoding="utf-8")
        self.assertIn("broken local link", " ".join(docs.validate(self.root)))
    def test_valid_relative_link(self):
        path = self.root / docs.REQUIRED[0]
        path.write_text("# Links\n[contract](../specifications/component-contract.md)\n", encoding="utf-8")
        self.assertEqual([], docs.validate(self.root))


if __name__ == "__main__":
    unittest.main()
