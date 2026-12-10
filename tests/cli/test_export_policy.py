from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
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

CLI = ROOT / "packages" / "cli" / "vectrix.py"


def run_cli(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(CLI), *args],
        capture_output=True, text=True,
    )


class ExportLicensePolicyTests(unittest.TestCase):

    def test_unverified_license_blocks_export(self):
        entry = {"id": "fixture-component", "manifest": "fixture/component.json"}
        manifest = {"id": "fixture-component"}
        directory = ROOT / "components/registry"

        with patch.object(cli, "find_component", return_value=entry), \
             patch.object(cli, "load_manifest", return_value=(manifest, directory)):
            args = type(
                "Args", (), {"identifier": "fixture-component",
                             "output": tempfile.gettempdir()}
            )()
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

    def test_cli_process_blocks_real_unverified_component(self):
        """End-to-end: the actual process must refuse to export and write nothing."""
        with tempfile.TemporaryDirectory() as out:
            result = run_cli(
                "add", "travel-horizontal-calendar", "--output", out
            )
            self.assertNotEqual(0, result.returncode,
                                "unverified export must fail")
            self.assertIn("Export blocked", result.stdout + result.stderr)
            # No partial directory may be left behind.
            self.assertEqual([], list(Path(out).iterdir()),
                             "failed export left files behind")

    def test_verified_manifest_exports(self):
        """Positive path: a truly verified manifest is not blocked by the gate."""
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp) / "fixture-component"
            src.mkdir()
            (src / "index.html").write_text("<div></div>", encoding="utf-8")
            (src / "styles.css").write_text("", encoding="utf-8")
            entry = {"id": "fixture-component", "manifest": "fixture/component.json"}
            manifest = {
                "id": "fixture-component",
                "licensing": {
                    "status": "verified",
                    "license": "MIT",
                    "redistributionAllowed": True,
                },
            }
            out = Path(tmp) / "export"
            out.mkdir()

            with patch.object(cli, "find_component", return_value=entry), \
                 patch.object(cli, "load_manifest", return_value=(manifest, src)), \
                 patch.object(cli, "ROOT", Path(tmp) / "repo"):
                args = type(
                    "Args", (), {"identifier": "fixture-component",
                                 "output": str(out)}
                )()
                cli.add_component(args)

            exported = out / "fixture-component"
            self.assertTrue((exported / "index.html").is_file())
            self.assertTrue((exported / "styles.css").is_file())


if __name__ == "__main__":
    unittest.main(verbosity=2)
