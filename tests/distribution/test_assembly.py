from __future__ import annotations

import hashlib
import importlib.util
import json
import tempfile
import unittest

from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[2]

MODULE_PATH = (
    ROOT / "scripts/packaging/assemble_distribution.py"
)

spec = importlib.util.spec_from_file_location(
    "assemble_distribution",
    MODULE_PATH,
)

assembly = importlib.util.module_from_spec(spec)

spec.loader.exec_module(assembly)


class AssemblyTests(unittest.TestCase):

    def setUp(self):

        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)

        self.root = Path(self.temp.name).resolve()

        self.relative = "components/test/index.html"

        self.source = self.root / self.relative

        self.source.parent.mkdir(parents=True)

        self.content = b"<h1>Vectrix Assembly Test</h1>"

        self.source.write_bytes(self.content)

        self.manifest = self.root / "manifest.json"
        self.approval = self.root / "approved.json"

        self.destination = (
            self.root / "src/vectrix_cli/data"
        )

        self.record = {
            "path": self.relative,
            "size": len(self.content),
            "sha256": hashlib.sha256(
                self.content
            ).hexdigest(),
        }

        values = {
            "ROOT": self.root,
            "MANIFEST": self.manifest,
            "APPROVAL": self.approval,
            "DESTINATION": self.destination,
        }

        for name, value in values.items():

            patcher = patch.object(
                assembly,
                name,
                value,
            )

            patcher.start()

            self.addCleanup(patcher.stop)

        self.write_manifest([self.record])


    def write_manifest(self, records):

        self.manifest.write_text(
            json.dumps({
                "schema_version": 1,
                "total_files": len(records),
                "files": records,
            }),
            encoding="utf-8",
        )


    def approve(self, **overrides):

        approval = {
            "manifest_sha256": hashlib.sha256(
                self.manifest.read_bytes()
            ).hexdigest(),
            "security_reviewed": True,
            "license_reviewed": True,
        }

        approval.update(overrides)

        self.approval.write_text(
            json.dumps(approval),
            encoding="utf-8",
        )


    def execute_assembly(self):

        records, digest = assembly.load_records()

        assembly.assemble(records, digest)


    def test_01_valid_assembly(self):

        self.approve()

        self.execute_assembly()

        target = self.destination / self.relative

        self.assertTrue(target.is_file())

        self.assertEqual(
            target.read_bytes(),
            self.content,
        )


    def test_02_missing_approval(self):

        with self.assertRaises(RuntimeError):
            self.execute_assembly()

        self.assertFalse(self.destination.exists())


    def test_03_incomplete_approval(self):

        self.approve(license_reviewed=False)

        with self.assertRaises(RuntimeError):
            self.execute_assembly()


    def test_04_manifest_hash_mismatch(self):

        self.approve(
            manifest_sha256="0" * 64
        )

        with self.assertRaises(RuntimeError):
            self.execute_assembly()


    def test_05_corrupted_resource(self):

        self.approve()

        self.source.write_bytes(
            b"X" * len(self.content)
        )

        with self.assertRaises(RuntimeError):
            self.execute_assembly()

        self.assertFalse(self.destination.exists())


    def test_06_missing_resource(self):

        self.approve()

        self.source.unlink()

        with self.assertRaises(OSError):
            self.execute_assembly()


    def test_07_absolute_path(self):

        with self.assertRaises(RuntimeError):

            assembly.validate_path(
                "/outside/index.html"
            )


    def test_08_path_traversal(self):

        with self.assertRaises(RuntimeError):

            assembly.validate_path(
                "components/../../outside.html"
            )


    def test_09_duplicate_path(self):

        self.write_manifest([
            self.record,
            self.record,
        ])

        with self.assertRaises(RuntimeError):
            assembly.load_records()


    def test_10_reserved_windows_name(self):

        with self.assertRaises(RuntimeError):

            assembly.validate_path(
                "components/test/CON.html"
            )


    def test_11_nonempty_destination(self):

        self.approve()

        self.destination.mkdir(parents=True)

        existing = self.destination / "existing.txt"

        existing.write_bytes(b"preserve")

        with self.assertRaises(RuntimeError):
            self.execute_assembly()

        self.assertEqual(
            existing.read_bytes(),
            b"preserve",
        )


    def test_12_negative_size(self):

        record = dict(self.record, size=-1)

        self.write_manifest([record])

        with self.assertRaises(RuntimeError):
            assembly.load_records()


    def test_13_invalid_hash(self):

        record = dict(
            self.record,
            sha256="invalid",
        )

        self.write_manifest([record])

        with self.assertRaises(RuntimeError):
            assembly.load_records()


    def test_14_empty_inventory(self):

        self.write_manifest([])

        with self.assertRaises(RuntimeError):
            assembly.load_records()


    def test_15_resource_limit(self):

        with patch.object(
            assembly,
            "MAX_FILES",
            0,
        ):

            with self.assertRaises(RuntimeError):
                assembly.load_records()


    def test_16_failure_preserves_destination(self):

        self.approve()

        self.destination.mkdir(parents=True)

        self.source.write_bytes(b"corrupted")

        with self.assertRaises(RuntimeError):
            self.execute_assembly()

        self.assertTrue(self.destination.is_dir())

        self.assertEqual(
            list(self.destination.iterdir()),
            [],
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
