"""Regression tests for the component licensing audit and policy.

These bind together three things that must stay consistent:

1. the audit script's classification of the real catalog;
2. the licensing records written into every component manifest;
3. the CLI export gate's decision for each record.

They intentionally do not re-implement the classifier: they import the audit
module and the CLI module and assert properties over their real output.
"""

from __future__ import annotations

import importlib.util
import json
import unittest

from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


audit = _load("vectrix_audit_licensing_t", ROOT / "scripts" / "audit_licensing.py")
cli = _load("vectrix_cli_lic_t", ROOT / "packages" / "cli" / "vectrix.py")

REGISTRY = ROOT / "components" / "registry"
REPORT = ROOT / "reports" / "audits" / "licensing-authorship.json"


def _manifests():
    registry = json.loads((REGISTRY / "registry.json").read_text(
        encoding="utf-8-sig"))
    for entry in registry["components"]:
        path = REGISTRY / entry["id"] / "component.json"
        yield entry["id"], json.loads(path.read_text(encoding="utf-8-sig"))


class AuditReportTests(unittest.TestCase):
    def test_report_matches_live_audit(self):
        """The committed report must equal a fresh audit (no silent drift)."""
        self.assertTrue(REPORT.is_file(), "licensing audit report is missing")
        committed = json.loads(REPORT.read_text(encoding="utf-8-sig"))
        self.assertEqual(audit.audit(), committed)

    def test_report_covers_every_component(self):
        report = audit.audit()
        registry = json.loads((REGISTRY / "registry.json").read_text(
            encoding="utf-8-sig"))
        self.assertEqual(len(registry["components"]), report["total"])
        self.assertEqual(report["total"], len(report["items"]))


class ClassificationTests(unittest.TestCase):
    def setUp(self):
        self.by_id = {item["id"]: item for item in audit.audit()["items"]}

    def test_known_first_party_has_no_third_party(self):
        item = self.by_id["001-asset-performance"]
        self.assertEqual(item["classification"], audit.FIRST_PARTY)
        self.assertEqual([], item["thirdParty"])

    def test_map_components_declare_runtime_libraries(self):
        for cid in ("006-geographic-supplier-map", "006-map-marker-tooltip",
                    "006-map-zoom-controls"):
            item = self.by_id[cid]
            self.assertEqual(item["classification"], audit.FIRST_PARTY_WITH_DEPS)
            names = {t["name"] for t in item["thirdParty"]}
            self.assertIn("D3.js", names)
            self.assertIn("topojson-client", names)

    def test_brand_mark_components_are_unresolved(self):
        for cid in ("020-floating-transaction-card", "020-global-search",
                    "020-merchant-icon", "020-transaction-list"):
            item = self.by_id[cid]
            self.assertEqual(item["classification"],
                             audit.THIRD_PARTY_UNRESOLVED)
            self.assertTrue(item["thirdParty"])

    def test_anatomical_illustration_is_first_party(self):
        item = self.by_id["016-anatomical-viewer"]
        self.assertEqual(item["classification"], audit.FIRST_PARTY)
        assets = {a["name"] for a in item["firstPartyAssets"]}
        self.assertIn("geniq-brain.svg", assets)


class ManifestAndGateTests(unittest.TestCase):
    def test_every_manifest_record_agrees_with_audit_and_gate(self):
        problems = []
        for identifier, manifest in _manifests():
            licensing = manifest.get("licensing")
            if not isinstance(licensing, dict):
                problems.append((identifier, "no licensing record"))
                continue
            allowed, reason = cli.export_decision(licensing)
            status = licensing.get("status")
            should_clear = status in cli.EXPORTABLE_STATUSES
            if allowed != should_clear:
                problems.append((identifier, f"gate={allowed} status={status}"))
            if not allowed and not reason:
                problems.append((identifier, "blocked with no reason"))
        self.assertEqual([], problems)

    def test_blocked_components_never_redistribute(self):
        for identifier, manifest in _manifests():
            licensing = manifest["licensing"]
            if licensing["status"] in {"third-party-material-unresolved",
                                       "unverified"}:
                self.assertIsNone(licensing["license"], identifier)
                self.assertFalse(licensing["redistributionAllowed"], identifier)
                self.assertTrue(licensing.get("blockedReason"), identifier)


if __name__ == "__main__":
    unittest.main(verbosity=2)
