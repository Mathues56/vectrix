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


def run_cli(*args):
    return subprocess.run(
        [sys.executable, str(CLI), *args],
        capture_output=True, text=True,
    )


def load_manifest_record(identifier):
    path = ROOT / "components" / "registry" / identifier / "component.json"
    return json.loads(path.read_text(encoding="utf-8-sig"))


class ExportDecisionTests(unittest.TestCase):
    """The policy helper is the single source of truth for the export gate."""

    def test_first_party_is_exportable(self):
        allowed, _ = cli.export_decision({
            "status": "first-party",
            "license": "MIT",
            "redistributionAllowed": True,
        })
        self.assertTrue(allowed)

    def test_first_party_with_dependencies_requires_itemization(self):
        allowed, reason = cli.export_decision({
            "status": "first-party-with-third-party-dependencies",
            "license": "MIT",
            "redistributionAllowed": True,
        })
        self.assertFalse(allowed)
        self.assertIn("not itemized", reason)

        allowed, _ = cli.export_decision({
            "status": "first-party-with-third-party-dependencies",
            "license": "MIT",
            "redistributionAllowed": True,
            "thirdParty": [{"name": "D3.js"}],
        })
        self.assertTrue(allowed)

    def test_unresolved_material_is_blocked(self):
        allowed, reason = cli.export_decision({
            "status": "third-party-material-unresolved",
            "license": None,
            "redistributionAllowed": False,
            "blockedReason": "brand marks unresolved",
        })
        self.assertFalse(allowed)
        self.assertIn("brand marks", reason)

    def test_absent_or_incomplete_records_are_blocked(self):
        for licensing in (
            {},
            None,
            {"status": "first-party"},
            {"status": "first-party", "license": "MIT"},
            {"status": "first-party", "license": "MIT",
             "redistributionAllowed": False},
            {"status": "first-party", "license": "", "redistributionAllowed": True},
            {"status": "unverified", "license": "MIT",
             "redistributionAllowed": True},
        ):
            allowed, _ = cli.export_decision(licensing)
            self.assertFalse(allowed, licensing)


class ExportGateIntegrationTests(unittest.TestCase):
    """Drive the real manifests through the real gate."""

    def test_blocked_component_refuses_export_and_writes_nothing(self):
        with tempfile.TemporaryDirectory() as out:
            result = run_cli("add", "020-merchant-icon", "--output", out)
            self.assertNotEqual(0, result.returncode)
            self.assertIn("Export blocked", result.stdout + result.stderr)
            self.assertEqual([], list(Path(out).iterdir()),
                             "failed export left files behind")

    def test_first_party_component_exports(self):
        with tempfile.TemporaryDirectory() as out:
            result = run_cli("add", "001-asset-performance", "--output", out)
            self.assertEqual(0, result.returncode,
                             result.stdout + result.stderr)
            exported = Path(out) / "001-asset-performance"
            self.assertTrue(exported.is_dir())
            self.assertTrue((exported / "component.json").is_file())

    def test_dependency_component_exports_declared_notice(self):
        with tempfile.TemporaryDirectory() as out:
            result = run_cli(
                "add", "006-geographic-supplier-map", "--output", out
            )
            self.assertEqual(0, result.returncode,
                             result.stdout + result.stderr)
            exported = Path(out) / "006-geographic-supplier-map"
            notice = exported / "THIRD_PARTY_NOTICES.md"
            self.assertTrue(notice.is_file())
            self.assertIn("D3.js", notice.read_text(encoding="utf-8"))

    def test_dependency_export_fails_when_notice_is_missing(self):
        with tempfile.TemporaryDirectory() as root:
            with patch.object(cli, "ROOT", Path(root)):
                with self.assertRaises(FileNotFoundError):
                    cli.required_notice_files({
                        "status": "first-party-with-third-party-dependencies",
                        "thirdParty": [{
                            "name": "Example dependency",
                            "notice": "licenses/missing-notice.txt",
                        }],
                    })


class ManifestLicensingConsistencyTests(unittest.TestCase):
    """Every registered manifest carries a coherent licensing record."""

    def test_all_manifests_have_audited_record(self):
        registry = json.loads(
            (ROOT / "components/registry/registry.json").read_text(
                encoding="utf-8-sig")
        )
        problems = []
        for entry in registry["components"]:
            record = load_manifest_record(entry["id"])
            licensing = record.get("licensing")
            if not isinstance(licensing, dict):
                problems.append((entry["id"], "missing licensing"))
                continue
            if "status" not in licensing or "provenance" not in licensing:
                problems.append((entry["id"], "incomplete licensing"))
            if not isinstance(licensing.get("copyright"), str):
                problems.append((entry["id"], "missing copyright"))
            # A clearing status must pair with a concrete license and True.
            if licensing.get("status") in cli.EXPORTABLE_STATUSES:
                if not licensing.get("license") or \
                        licensing.get("redistributionAllowed") is not True:
                    problems.append((entry["id"], "cleared without license/flags"))
            # A blocked status must not claim redistribution.
            if licensing.get("status") in {
                "third-party-material-unresolved", "unverified"
            }:
                if licensing.get("redistributionAllowed") is not False or \
                        licensing.get("license") is not None:
                    problems.append((entry["id"], "blocked but cleared"))
                if not licensing.get("blockedReason"):
                    problems.append((entry["id"], "blocked without reason"))
        self.assertEqual([], problems)


if __name__ == "__main__":
    unittest.main(verbosity=2)
