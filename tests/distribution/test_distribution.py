import hashlib
import importlib.util
import json
import tempfile
import unittest

from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[2]


def load_module(name):
    path = ROOT / "scripts" / "packaging" / f"{name}.py"

    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)

    spec.loader.exec_module(module)

    return module


integrity = load_module("verify_integrity")
builder = load_module("build_embedded")
distribution = load_module("build_distribution")


class DistributionTests(unittest.TestCase):

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)

        self.root = Path(self.temp.name).resolve()

        self.relative = "components/test/index.html"
        self.source = self.root / self.relative

        self.source.parent.mkdir(parents=True)

        self.content = b"<h1>Vectrix Test</h1>"
        self.source.write_bytes(self.content)

        self.record = {
            "path": self.relative,
            "size": len(self.content),
            "sha256": hashlib.sha256(self.content).hexdigest(),
        }

        for module in (integrity, builder, distribution):
            patcher = patch.object(module, "ROOT", self.root)
            patcher.start()
            self.addCleanup(patcher.stop)

    def test_01_valid_record(self):
        self.assertTrue(
            integrity.validate_record(self.record)
        )

    def test_02_valid_file(self):
        self.assertIsNone(
            integrity.verify_file(self.record)
        )

    def test_03_missing_file(self):
        self.source.unlink()

        error = integrity.verify_file(self.record)
        self.assertEqual(error["code"], "VIG-001")

    def test_04_size_mismatch(self):
        self.source.write_bytes(b"Modified")

        error = integrity.verify_file(self.record)
        self.assertEqual(error["code"], "VIG-002")

    def test_05_hash_mismatch(self):
        self.source.write_bytes(b"X" * len(self.content))

        error = integrity.verify_file(self.record)
        self.assertEqual(error["code"], "VIG-003")

    def test_06_path_traversal(self):
        record = dict(
            self.record,
            path="components/../../outside.html",
        )

        error = integrity.verify_file(record)
        self.assertEqual(error["code"], "VIG-004")

    def test_07_absolute_path(self):
        record = dict(
            self.record,
            path="/outside/index.html",
        )

        error = integrity.verify_file(record)
        self.assertEqual(error["code"], "VIG-004")

    def test_08_invalid_hash(self):
        record = dict(self.record, sha256="invalid")

        self.assertFalse(
            integrity.validate_record(record)
        )

    def test_09_negative_size(self):
        record = dict(self.record, size=-1)

        self.assertFalse(
            integrity.validate_record(record)
        )

    def test_10_invalid_record_type(self):
        self.assertFalse(
            integrity.validate_record("invalid")
        )

    def test_11_valid_embedded_resource(self):
        result = builder.inspect_record(self.record)

        self.assertEqual(
            result["sha256"],
            self.record["sha256"],
        )

    def test_12_corrupted_embedded_resource(self):
        self.source.write_bytes(b"X" * len(self.content))

        with self.assertRaises(RuntimeError):
            builder.inspect_record(self.record)

    def test_13_missing_embedded_resource(self):
        self.source.unlink()

        with self.assertRaises(RuntimeError):
            builder.inspect_record(self.record)

    def test_14_embedded_path_traversal(self):
        with self.assertRaises(RuntimeError):
            builder.safe_path("components/../../secret.json")

    def test_15_valid_distribution_candidate(self):
        record, reason = distribution.inspect_file(
            self.relative
        )

        self.assertIsNone(reason)
        self.assertEqual(
            record["sha256"],
            self.record["sha256"],
        )

    def test_16_blocked_credentials(self):
        record, reason = distribution.inspect_file(
            "components/credentials.json"
        )

        self.assertIsNone(record)
        self.assertEqual(reason, "blocked-name")

    def test_17_blocked_extension(self):
        record, reason = distribution.inspect_file(
            "components/program.exe"
        )

        self.assertIsNone(record)
        self.assertEqual(reason, "unsupported-extension")

    def test_18_private_key_marker(self):
        self.source.write_bytes(
            b"-----BEGIN PRIVATE KEY-----"
        )

        record, reason = distribution.inspect_file(
            self.relative
        )

        self.assertIsNone(record)
        self.assertEqual(reason, "potential-private-key")

    def test_19_outside_distribution_scope(self):
        record, reason = distribution.inspect_file(
            "private/config.json"
        )

        self.assertIsNone(record)
        self.assertEqual(
            reason,
            "outside-distribution-scope",
        )

    def test_19a_unconfirmed_showcase_asset_excluded(self):
        # Guards the public-readiness policy: the unverified raster reference
        # must never enter a distribution package, even if it is restored to
        # the working tree. branding/ sits outside every allowed root.
        record, reason = distribution.inspect_file(
            "branding/showcase/geniq-showcase.png"
        )

        self.assertIsNone(record)
        self.assertEqual(reason, "outside-distribution-scope")

    def test_20_duplicate_paths(self):
        manifest = self.root / "manifest.json"
        report = self.root / "integrity.json"

        manifest.write_text(json.dumps({
            "schema_version": 1,
            "total_files": 2,
            "files": [self.record, self.record],
        }), encoding="utf-8")

        with patch.object(integrity, "MANIFEST", manifest):
            with patch.object(integrity, "REPORT", report):
                result = integrity.main()

        self.assertEqual(result, 1)

        data = json.loads(report.read_text(encoding="utf-8"))

        self.assertTrue(any(
            error["code"] == "VIG-007"
            for error in data["errors"]
        ))


if __name__ == "__main__":
    unittest.main(verbosity=2)
