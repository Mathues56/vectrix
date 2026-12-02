from __future__ import annotations

import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[2]


def load_module(name, path):

    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)

    return module


assembly = load_module(
    "vectrix_standalone_assembly",
    ROOT / "scripts/packaging/assemble_distribution.py",
)

wheel_engine = load_module(
    "vectrix_standalone_wheel",
    ROOT / "scripts/packaging/verify_wheel.py",
)

FIXTURE_COMPONENT = "fixture-component"

FIXTURE_FILES = (
    "packages/cli/vectrix.py",
    "components/registry/registry.json",
    f"components/registry/{FIXTURE_COMPONENT}/component.json",
    f"components/registry/{FIXTURE_COMPONENT}/index.html",
    f"components/registry/{FIXTURE_COMPONENT}/styles.css",
    f"components/registry/{FIXTURE_COMPONENT}/script.js",
    f"components/registry/{FIXTURE_COMPONENT}/README.md",
    "apps/explorer/index.html",
)


def write_fixture_runtime(root):

    registry = {
        "schemaVersion": 1,
        "sourceCommit": "fictitious",
        "components": [{
            "id": FIXTURE_COMPONENT,
            "name": "Fixture Component",
            "manifest": f"{FIXTURE_COMPONENT}/component.json",
            "status": "extracted",
        }],
    }

    manifest = {
        "schemaVersion": 1,
        "id": FIXTURE_COMPONENT,
        "name": "Fixture Component",
        "version": "1.0.0",
        "kind": "composite",
        "category": "controls",
        "origin": {
            "dashboard": "fixture",
            "path": "components/registry",
        },
        "entry": {
            "html": "index.html",
            "css": "styles.css",
            "javascript": "script.js",
        },
        "validation": {
            "browserTested": False,
            "approved": False,
        },
        "status": "fictitious",
    }

    files = {
        "packages/cli/vectrix.py": (
            ROOT / "packages/cli/vectrix.py"
        ).read_bytes(),
        "components/registry/registry.json": json.dumps(
            registry, indent=2
        ).encode("utf-8"),
        f"components/registry/{FIXTURE_COMPONENT}/component.json":
            json.dumps(manifest, indent=2).encode("utf-8"),
        f"components/registry/{FIXTURE_COMPONENT}/index.html":
            b"<!DOCTYPE html><html><body>"
            b"<div class='fixture'>Fictitious resource</div>"
            b"</body></html>",
        f"components/registry/{FIXTURE_COMPONENT}/styles.css":
            b".fixture { color: #bafc66; }",
        f"components/registry/{FIXTURE_COMPONENT}/script.js":
            b"(() => { 'use strict'; })();",
        f"components/registry/{FIXTURE_COMPONENT}/README.md":
            b"# Fixture Component\n\nFictitious resource for validation.\n",
        "apps/explorer/index.html":
            b"<!DOCTYPE html><html><body>fixture</body></html>",
    }

    for relative, content in files.items():

        target = root / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)

    (root / "dashboards").mkdir(exist_ok=True)
    (root / "collections").mkdir(exist_ok=True)

    return files


def build_manifest(root):

    records = []

    for relative in FIXTURE_FILES:

        content = (root / relative).read_bytes()

        records.append({
            "path": relative,
            "size": len(content),
            "sha256": hashlib.sha256(content).hexdigest(),
        })

    return records


class StandaloneFixtureTests(unittest.TestCase):

    def setUp(self):

        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)

        self.root = Path(temporary.name).resolve()

        self.fixture = self.root / "repository"
        self.fixture.mkdir()

        write_fixture_runtime(self.fixture)

        self.manifest = self.root / "manifest.json"
        self.approval = self.root / "approved.json"
        self.destination = (
            self.root / "installed/vectrix_cli/data"
        )

        self.records = build_manifest(self.fixture)

        self.manifest.write_text(
            json.dumps({
                "schema_version": 1,
                "total_files": len(self.records),
                "files": self.records,
            }),
            encoding="utf-8",
        )

        values = {
            "ROOT": self.fixture,
            "MANIFEST": self.manifest,
            "APPROVAL": self.approval,
            "DESTINATION": self.destination,
            "ALLOWED_ROOTS": (
                "packages/",
                "components/",
                "apps/explorer/",
            ),
        }

        for name, value in values.items():

            patcher = patch.object(assembly, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)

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

    def assemble(self):

        records, digest = assembly.load_records()
        assembly.assemble(records, digest)

    def install_package(self):

        package = self.destination.parent

        for name in ("__init__.py", "launcher.py", "runtime.py"):

            shutil.copy2(
                ROOT / "src/vectrix_cli" / name,
                package / name,
            )

        return package

    def installed_environment(self):

        package = self.install_package()

        env = os.environ.copy()
        env.pop("VECTRIX_HOME", None)
        env.pop("PYTHONPATH", None)
        env["PYTHONPATH"] = str(package.parent)
        env["PYTHONSAFEPATH"] = "1"

        foreign = self.root / "foreign"
        foreign.mkdir(exist_ok=True)

        return package, env, foreign

    def test_01_fictitious_assembly_completes(self):

        self.approve()
        self.assemble()

        for relative in FIXTURE_FILES:

            target = self.destination / relative

            self.assertTrue(
                target.is_file(),
                f"Missing assembled resource: {relative}",
            )

            self.assertEqual(
                target.read_bytes(),
                (self.fixture / relative).read_bytes(),
            )

    def test_02_assembly_requires_approval(self):

        with self.assertRaises(RuntimeError):
            self.assemble()

        self.assertFalse(self.destination.exists())

    def test_03_manifest_records_cover_fixture(self):

        records, digest = assembly.load_records()

        self.assertEqual(len(records), len(FIXTURE_FILES))
        self.assertRegex(digest, r"^[a-f0-9]{64}$")

    def test_04_embedded_runtime_resolves(self):

        self.approve()
        self.assemble()

        package, env, foreign = self.installed_environment()

        result = subprocess.run(
            [
                sys.executable,
                "-m",
                "vectrix_cli.launcher",
                "runtime",
            ],
            cwd=foreign,
            env=env,
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )

        self.assertEqual(
            result.returncode,
            0,
            result.stderr,
        )

        context = json.loads(result.stdout)

        self.assertEqual(context["mode"], "embedded")

        root = Path(context["root"]).resolve()

        self.assertTrue(
            root.is_relative_to(self.destination.resolve())
        )

        self.assertFalse(
            root.is_relative_to(ROOT.resolve()),
            "Embedded runtime must not resolve to the repository",
        )

        self.assertTrue(context["components"])
        self.assertTrue(context["explorer"])

    def test_05_embedded_cli_executes_offline(self):

        self.approve()
        self.assemble()

        _, env, foreign = self.installed_environment()

        result = subprocess.run(
            [sys.executable, "-m", "vectrix_cli.launcher", "info"],
            cwd=foreign,
            env=env,
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Components   : 1", result.stdout)

    def test_06_embedded_wheel_passes_verification(self):

        wheel = self.root / "fixture.whl"

        with zipfile.ZipFile(wheel, "w") as archive:

            for name in ("__init__.py", "launcher.py", "runtime.py"):

                archive.write(
                    ROOT / "src/vectrix_cli" / name,
                    f"vectrix_cli/{name}",
                )

            for relative in FIXTURE_FILES:

                archive.write(
                    self.fixture / relative,
                    f"vectrix_cli/data/{relative}",
                )

        with patch.object(wheel_engine, "MANIFEST", self.manifest):

            report = wheel_engine.inspect_wheel(
                wheel,
                require_embedded=True,
            )

        self.assertEqual(report["status"], "PASS")
        self.assertEqual(
            report["embedded_files"],
            len(FIXTURE_FILES),
        )

    def test_07_wheel_rejects_missing_fictitious_resource(self):

        wheel = self.root / "fixture.whl"

        with zipfile.ZipFile(wheel, "w") as archive:

            for name in ("__init__.py", "launcher.py", "runtime.py"):

                archive.write(
                    ROOT / "src/vectrix_cli" / name,
                    f"vectrix_cli/{name}",
                )

        with patch.object(wheel_engine, "MANIFEST", self.manifest):

            report = wheel_engine.inspect_wheel(
                wheel,
                require_embedded=True,
            )

        self.assertEqual(report["status"], "FAIL")


if __name__ == "__main__":
    unittest.main(verbosity=2)
