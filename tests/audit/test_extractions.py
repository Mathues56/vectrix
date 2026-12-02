import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[2] / "scripts" / "audit_extractions.py"
spec = importlib.util.spec_from_file_location("vectrix_extraction_audit", SOURCE)
audit_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit_module)


class ExtractionAuditTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        reg = self.root / "components" / "registry"
        reg.mkdir(parents=True)
        entries = []
        for num in audit_module.DASHBOARDS:
            script = self.root / "dashboards" / (num + "-demo") / "script.js"
            script.parent.mkdir(parents=True)
            script.write_text("dashboard runtime", encoding="utf-8")
            identifier = num + "-sample"
            component = reg / identifier
            component.mkdir()
            for name in audit_module.REQUIRED_FILES:
                (component / name).write_text("fixture", encoding="utf-8")
            (component / "component.json").write_text(
                json.dumps({"id": identifier, "origin": {"dashboard": num}}),
                encoding="utf-8")
            (component / "script.js").write_text(
                "dashboard runtime" if num != "021" else "isolated",
                encoding="utf-8")
            entries.append({"id": identifier, "manifest": identifier + "/component.json"})
        (reg / "registry.json").write_text(json.dumps({"components": entries}), encoding="utf-8")

    def test_detects_full_dashboard_runtime_copy(self):
        report = audit_module.audit(self.root)
        self.assertEqual(3, report["total"])
        self.assertEqual(2, report["fullRuntimeCopies"])
        self.assertEqual(1, report["separateScriptsUnverified"])

    def test_detects_missing_files(self):
        (self.root / "components" / "registry" / "022-sample" / "styles.css").unlink()
        self.assertFalse(audit_module.audit(self.root)["allExpectedFilesPresent"])

    def test_detects_manifest_identity_mismatch(self):
        path = self.root / "components" / "registry" / "023-sample" / "component.json"
        path.write_text(json.dumps({"id": "wrong", "origin": {"dashboard": "023"}}), encoding="utf-8")
        self.assertFalse(audit_module.audit(self.root)["allManifestIdentitiesValid"])

    def test_no_browser_certification_from_static_scan(self):
        report = audit_module.audit(self.root)
        self.assertFalse(report["browserTested"])
        self.assertFalse(report["independenceCertified"])


if __name__ == "__main__":
    unittest.main()
