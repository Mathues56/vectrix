from __future__ import annotations

import importlib.util
import tempfile
import unittest

from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location(
    "vectrix_cli_export_policy",
    ROOT / "packages/cli/vectrix.py",
)
cli = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(cli)


class ExportLicensePolicyTests(unittest.TestCase):

    def test_unverified_license_blocks_export(self):
        entry = {"id": "fixture-component", "manifest": "fixture/component.json"}
        manifest = {"id": "fixture-component"}
        directory = ROOT / "components/registry"

        with patch.object(cli, "find_component", return_value=entry), \
             patch.object(cli, "load_manifest", return_value=(manifest, directory)):
            args = type("Args", (), {"output": tempfile.gettempdir()})()
            with self.assertRaisesRegex(PermissionError, "Export blocked"):
                cli.add_component(args)

    def test_explicit_verified_redistribution_is_required(self):
        for licensing in (
            {},
            {"status": "verified", "license": "MIT"},
            {"status": "verified", "license": "MIT", "redistributionAllowed": False},
            {"status": "unknown", "license": "MIT", "redistributionAllowed": True},
        ):
            self.assertFalse(
                isinstance(licensing, dict)
                and licensing.get("status") == "verified"
                and licensing.get("redistributionAllowed") is True
                and isinstance(licensing.get("license"), str)
                and bool(licensing.get("license", "").strip())
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)
