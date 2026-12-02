from __future__ import annotations

import hashlib
import importlib.util
import json
import os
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


wheel_engine = load_module(
    "vectrix_wheel_engine",
    ROOT / "scripts/packaging/verify_wheel.py",
)

runtime = load_module(
    "vectrix_runtime_engine",
    ROOT / "src/vectrix_cli/runtime.py",
)


class WheelTests(unittest.TestCase):

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)

        self.root = Path(temporary.name)
        self.wheel = self.root / "test.whl"
        self.manifest = self.root / "manifest.json"

        self.relative = "components/test/index.html"
        self.content = b"<h1>Vectrix</h1>"

        self.modules = {
            "vectrix_cli/__init__.py": b"",
            "vectrix_cli/launcher.py": b"",
            "vectrix_cli/runtime.py": b"",
        }

        self.manifest.write_text(
            json.dumps({
                "schema_version": 1,
                "total_files": 1,
                "files": [{
                    "path": self.relative,
                    "size": len(self.content),
                    "sha256": hashlib.sha256(
                        self.content
                    ).hexdigest(),
                }],
            }),
            encoding="utf-8",
        )

        patcher = patch.object(
            wheel_engine,
            "MANIFEST",
            self.manifest,
        )

        patcher.start()
        self.addCleanup(patcher.stop)

    def build(self, files):
        with zipfile.ZipFile(self.wheel, "w") as archive:
            for name, content in files.items():
                archive.writestr(name, content)

    def embedded(self):
        return {
            **self.modules,
            "vectrix_cli/data/" + self.relative: self.content,
        }

    def inspect(self, required=False):
        return wheel_engine.inspect_wheel(
            self.wheel,
            require_embedded=required,
        )

    def test_01_valid_launcher(self):
        self.build(self.modules)
        self.assertEqual(self.inspect()["status"], "PASS")

    def test_02_valid_embedded_resource(self):
        self.build(self.embedded())
        self.assertEqual(self.inspect(True)["status"], "PASS")

    def test_03_missing_embedded_resource(self):
        self.build(self.modules)
        self.assertEqual(self.inspect(True)["status"], "FAIL")

    def test_04_corrupted_embedded_resource(self):
        files = self.embedded()
        files["vectrix_cli/data/" + self.relative] = b"corrupted"
        self.build(files)
        self.assertEqual(self.inspect(True)["status"], "FAIL")

    def test_05_unexpected_embedded_resource(self):
        files = self.embedded()
        files["vectrix_cli/data/unexpected.txt"] = b"extra"
        self.build(files)
        self.assertEqual(self.inspect(True)["status"], "FAIL")

    def test_06_missing_launcher(self):
        files = dict(self.modules)
        del files["vectrix_cli/launcher.py"]
        self.build(files)
        self.assertEqual(self.inspect()["status"], "FAIL")

    def test_07_missing_runtime(self):
        files = dict(self.modules)
        del files["vectrix_cli/runtime.py"]
        self.build(files)
        self.assertEqual(self.inspect()["status"], "FAIL")

    def test_08_path_traversal(self):
        self.build({"../../outside.txt": b"test"})
        with self.assertRaises(RuntimeError):
            self.inspect()

    def test_09_absolute_path(self):
        self.build({"/outside.txt": b"test"})
        with self.assertRaises(RuntimeError):
            self.inspect()

    def test_10_windows_path(self):
        self.build({"C:/outside.txt": b"test"})
        with self.assertRaises(RuntimeError):
            self.inspect()

    def test_11_backslash_path(self):
        placeholder = "outside/test.txt"

        original = placeholder.encode("ascii")
        invalid = b"outside\\test.txt"

        self.build({placeholder: b"test"})

        raw = self.wheel.read_bytes()

        self.assertEqual(raw.count(original), 2)
        self.assertEqual(len(original), len(invalid))

        patched = raw.replace(original, invalid)

        self.wheel.write_bytes(patched)

        self.assertEqual(patched.count(invalid), 2)

        with zipfile.ZipFile(self.wheel) as archive:
            entry = archive.infolist()[0]

            self.assertIn(
                "\\",
                entry.orig_filename,
            )

        with self.assertRaises(RuntimeError):
            self.inspect()

    def test_12_conflicting_entries(self):
        self.build({"a.txt": b"a", "A.txt": b"b"})
        with self.assertRaises(RuntimeError):
            self.inspect()

    def test_13_invalid_archive(self):
        self.wheel.write_bytes(b"invalid archive")
        with self.assertRaises(zipfile.BadZipFile):
            self.inspect()

    def test_14_entry_limit(self):
        self.build(self.modules)
        with patch.object(wheel_engine, "MAX_FILES", 1):
            with self.assertRaises(RuntimeError):
                self.inspect()

    def test_15_byte_limit(self):
        self.build({"test.txt": b"123456"})
        with patch.object(wheel_engine, "MAX_BYTES", 1):
            with self.assertRaises(RuntimeError):
                self.inspect()

    def test_16_hash_format(self):
        self.build(self.modules)
        self.assertRegex(
            self.inspect()["sha256"],
            r"^[a-f0-9]{64}$",
        )


class RuntimeTests(unittest.TestCase):

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)

        self.root = Path(temporary.name).resolve()
        self.repository = self.root / "repository"
        self.module_dir = self.root / "installed"

        self.module_dir.mkdir()

        self.make_runtime(self.repository)

        patcher = patch.dict(os.environ, {}, clear=True)
        patcher.start()
        self.addCleanup(patcher.stop)

        patcher = patch.object(
            runtime,
            "__file__",
            str(self.module_dir / "runtime.py"),
        )
        patcher.start()
        self.addCleanup(patcher.stop)

    def make_runtime(self, root):
        cli = root / "packages/cli/vectrix.py"
        cli.parent.mkdir(parents=True, exist_ok=True)
        cli.write_text("print('fixture')", encoding="utf-8")

        (root / "components").mkdir(
            parents=True,
            exist_ok=True,
        )

        (root / "apps/explorer").mkdir(
            parents=True,
            exist_ok=True,
        )

    def test_17_valid_runtime(self):
        self.assertTrue(
            runtime.is_valid_runtime(self.repository)
        )

    def test_18_missing_runtime(self):
        self.assertFalse(
            runtime.is_valid_runtime(self.root)
        )

    def test_19_configured_runtime(self):
        os.environ["VECTRIX_HOME"] = str(self.repository)

        result = runtime.resolve_runtime()

        self.assertEqual(result.mode, "development")
        self.assertEqual(result.root, self.repository)

    def test_20_invalid_configured_runtime(self):
        os.environ["VECTRIX_HOME"] = str(self.root / "missing")

        with self.assertRaises(RuntimeError):
            runtime.resolve_runtime()

    def test_21_embedded_runtime(self):
        embedded = self.module_dir / "data"
        self.make_runtime(embedded)

        result = runtime.resolve_runtime()

        self.assertEqual(result.mode, "embedded")
        self.assertEqual(result.root, embedded)

    def test_22_ancestor_discovery(self):
        nested = self.repository / "nested"
        nested.mkdir()

        with patch.object(Path, "cwd", return_value=nested):
            result = runtime.resolve_runtime()

        self.assertEqual(result.root, self.repository)

    def test_23_runtime_not_found(self):
        with patch.object(Path, "cwd", return_value=self.root):
            with self.assertRaises(RuntimeError):
                runtime.resolve_runtime()

    def test_24_missing_explorer(self):
        (self.repository / "apps/explorer").rmdir()

        self.assertFalse(
            runtime.is_valid_runtime(self.repository)
        )

    def test_25_missing_cli(self):
        (self.repository / "packages/cli/vectrix.py").unlink()

        self.assertFalse(
            runtime.is_valid_runtime(self.repository)
        )

    def test_26_context_paths(self):
        context = runtime.RuntimeContext(
            self.repository,
            "development",
        )

        self.assertTrue(context.cli.is_file())
        self.assertTrue(context.components.is_dir())
        self.assertTrue(context.explorer.is_dir())

    def test_27_explicit_configuration_priority(self):
        self.make_runtime(self.module_dir / "data")
        os.environ["VECTRIX_HOME"] = str(self.repository)

        self.assertEqual(
            runtime.resolve_runtime().mode,
            "development",
        )

    def test_28_embedded_priority_over_cwd(self):
        embedded = self.module_dir / "data"
        self.make_runtime(embedded)

        with patch.object(
            Path,
            "cwd",
            return_value=self.repository,
        ):
            self.assertEqual(
                runtime.resolve_runtime().mode,
                "embedded",
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)