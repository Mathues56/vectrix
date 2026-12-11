"""Guard the public-readiness documentation invariants.

These checks keep the repository from regressing to stale visibility claims
or misclassifying owner-generated showcase artwork. They do not validate
browser behaviour or legal ownership; see GOVERNANCE.md for what is and is
not automated.
"""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# Documents that describe project visibility to an external reader.
PUBLIC_DOCS = (
    "README.md",
    "ROADMAP.md",
    "GOVERNANCE.md",
    "SUPPORT.md",
    "SECURITY.md",
    "ATTRIBUTIONS.md",
    "LICENSE",
)

STALE_PATTERNS = (
    r"repository remains private",
    r"remains in private development",
    r"repo(sitory)? access is required",
    r"repository is (?:currently )?private",
    r"until the repository is public",
)


class PublicReadinessTests(unittest.TestCase):
    def test_no_stale_private_claims(self):
        problems = []
        for name in PUBLIC_DOCS:
            text = (ROOT / name).read_text(encoding="utf-8-sig").lower()
            for pattern in STALE_PATTERNS:
                if re.search(pattern, text):
                    problems.append((name, pattern))
        self.assertEqual([], problems, "stale private-development claims remain")

    def test_readme_states_public_and_alpha(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8-sig")
        self.assertIn("Alpha", readme)
        lower = readme.lower()
        self.assertIn("repository is public", lower)

    def test_license_holder_policy(self):
        license_text = (ROOT / "LICENSE").read_text(encoding="utf-8-sig")
        # The holder has been confirmed by the project owner. The guard must
        # accept a concrete, owner-confirmed notice; if the collective
        # placeholder is ever restored, it must say so explicitly. It must
        # never require a stale "unconfirmed" claim once a holder is confirmed.
        if "Vectrix Contributors" in license_text:
            self.assertIn("no individual copyright holder has been confirmed",
                          license_text)
        else:
            self.assertRegex(
                license_text,
                r"Copyright \(c\) \d{4}(?:-\d{4})? \S",
                "LICENSE must retain a concrete copyright notice line",
            )
            self.assertIn("confirmed by the repository owner", license_text)

    def test_confirmed_holder_is_consistent_across_documents(self):
        # The owner-confirmed holder must not drift between the notice and the
        # documents that describe it. This catches a partial rename (e.g. one
        # file updated, another left with a different or placeholder name).
        license_text = (ROOT / "LICENSE").read_text(encoding="utf-8-sig")
        if "Vectrix Contributors" in license_text:
            self.skipTest("collective placeholder in use; nothing to cross-check")
        holder = re.search(
            r"Copyright \(c\) \d{4}(?:-\d{4})? (.+)", license_text
        ).group(1).strip()
        self.assertTrue(holder)
        for name in ("README.md", "ATTRIBUTIONS.md"):
            text = (ROOT / name).read_text(encoding="utf-8-sig")
            self.assertIn(holder, text,
                          f"{name} does not mention the confirmed holder")
        # A superseded draft holder name must not remain in the live documents.
        self.assertNotIn("Matheus Schneiders", license_text)

    def test_owner_generated_showcase_asset_is_documented_and_displayed(self):
        image = ROOT / "branding" / "showcase" / "geniq-showcase.png"
        self.assertTrue(
            image.is_file(),
            "owner-generated Geniq showcase image must remain in the source tree",
        )

        readme = (ROOT / "README.md").read_text(encoding="utf-8-sig")
        self.assertRegex(
            readme,
            r'<img[^>]*src="\./branding/showcase/geniq-showcase\.png"',
            "README must display the Geniq showcase image",
        )

        attributions = (ROOT / "ATTRIBUTIONS.md").read_text(encoding="utf-8-sig")
        self.assertIn("First-party generated visual asset", attributions)
        self.assertIn("public display and redistribution confirmed by creator",
                      attributions.lower())

    def test_catalog_counts_are_reproducible(self):
        catalog = json.loads(
            (ROOT / "apps" / "explorer" / "catalog.json").read_text(
                encoding="utf-8-sig"
            )
        )
        counts = catalog["counts"]
        self.assertEqual(len(catalog["items"]), sum(counts.values()))
        dashboards = [
            p for p in (ROOT / "dashboards").iterdir()
            if p.is_dir() and (p / "index.html").is_file()
        ]
        self.assertEqual(counts["dashboard"], len(dashboards))


if __name__ == "__main__":
    unittest.main()
