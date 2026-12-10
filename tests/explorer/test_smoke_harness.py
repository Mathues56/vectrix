"""Regression tests for the browser smoke harness result handling.

These do not launch a browser. They prove that a missing Chrome output (spawn
failure, timeout truncation, None stdout) is reported as a clean failure
instead of crashing the smoke runner with a TypeError.
"""
from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def load(name: str):
    path = ROOT / "scripts" / f"{name}.py"
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class SmokeHarnessTests(unittest.TestCase):
    def test_preview_smoke_none_stdout_is_clean_failure(self):
        smoke = load("browser_smoke")
        ok, detail = smoke.evaluate_result(1, None)
        self.assertFalse(ok)
        self.assertIn("no output", detail.lower())

    def test_preview_smoke_pass_marker(self):
        smoke = load("browser_smoke")
        ok, _ = smoke.evaluate_result(0, '<body data-vx-smoke="PASS">')
        self.assertTrue(ok)

    def test_preview_smoke_fail_marker(self):
        smoke = load("browser_smoke")
        ok, detail = smoke.evaluate_result(0, '<body data-vx-smoke="FAIL:Empty #x">')
        self.assertFalse(ok)
        self.assertIn("Empty #x", detail)

    def test_explorer_smoke_none_stdout_is_clean_failure(self):
        smoke = load("browser_smoke_explorer")
        ok, detail = smoke.evaluate_result(1, None)
        self.assertFalse(ok)
        self.assertIn("no output", detail.lower())

    def test_explorer_smoke_pass_marker(self):
        smoke = load("browser_smoke_explorer")
        ok, _ = smoke.evaluate_result(0, '<body data-vx-studio-smoke="PASS">')
        self.assertTrue(ok)


if __name__ == "__main__":
    unittest.main()
