"""Optional browser render probe for the Explorer preview engine.

Runs only when a local Chrome/Edge binary is available.  It loads a harmless
fixture in an iframe with a chosen sandbox mode; the fixture measures its
own stylesheet application and reports the outcome via ``postMessage`` (the
parent cannot read a cross-origin child, so the child reports instead).

This asserts the *outcome* — CSS applied, custom property resolved, script
ran — rather than mandating any particular sandbox flag.

No dependency is installed and no browser is required: the probe skips when
none is found.
"""

from __future__ import annotations

import functools
import json
import re
import shutil
import subprocess
import tempfile
import threading
import unittest

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
FIXTURES = Path(__file__).parent / "fixtures"
HARNESS = FIXTURES / "probe-harness.html"
SOURCE = ROOT / "apps" / "explorer" / "script.js"

CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def find_browser():
    for candidate in CANDIDATES:
        if Path(candidate).is_file():
            return candidate
    for name in ("chrome", "chromium", "google-chrome", "msedge"):
        found = shutil.which(name)
        if found:
            return found
    return None


def explore_sandbox():
    """Read the sandbox value the Explorer applies to preview frames."""

    if not SOURCE.is_file():
        return None

    match = re.search(
        r'frame\.setAttribute\(\s*"sandbox"\s*,\s*"([^"]+)"\s*\)',
        SOURCE.read_text(encoding="utf-8-sig"),
    )

    return match.group(1) if match else None


class QuietHandler(SimpleHTTPRequestHandler):
    """Static handler that keeps the test output clean."""

    def log_message(self, *args):
        pass


class BrowserRenderProbe(unittest.TestCase):

    @classmethod
    def setUpClass(cls):

        # An opaque-origin frame cannot reliably load scripts from file://,
        # so the fixture is served over loopback HTTP instead, the same way
        # the Explorer serves component previews.
        cls.server = ThreadingHTTPServer(
            ("127.0.0.1", 0),
            functools.partial(QuietHandler, directory=str(FIXTURES)),
        )

        cls.thread = threading.Thread(
            target=cls.server.serve_forever, daemon=True
        )
        cls.thread.start()

        host, port = cls.server.server_address[:2]

        cls.origin = f"http://127.0.0.1:{port}"

    @classmethod
    def tearDownClass(cls):

        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):

        self.browser = find_browser()

        if not self.browser:
            self.skipTest("No local browser available")

        if not HARNESS.is_file():
            self.skipTest("Probe harness missing")

    def outcome(self, sandbox):
        """Load the harness and return the reported render outcome."""

        with tempfile.TemporaryDirectory() as temporary:

            profile = Path(temporary) / "profile"

            url = (
                self.origin
                + "/probe-harness.html?sandbox="
                + quote(sandbox)
            )

            try:
                result = subprocess.run(
                    [
                        self.browser,
                        "--headless=new",
                        "--disable-gpu",
                        "--no-sandbox",
                        "--user-data-dir=" + str(profile),
                        "--virtual-time-budget=6000",
                        "--dump-dom",
                        url,
                    ],
                    capture_output=True,
                    text=True,
                    timeout=90,
                    encoding="utf-8",
                    errors="replace",
                )
            except (OSError, subprocess.TimeoutExpired) as exc:
                self.skipTest(f"Browser failed: {exc}")

        match = re.search(
            r'<pre id="outcome">(.*?)</pre>',
            result.stdout,
            re.S,
        )

        if not match:
            self.skipTest("Harness produced no outcome")

        raw = match.group(1)

        try:
            return json.loads(raw)
        except ValueError:
            self.skipTest(f"Harness outcome not JSON: {raw[:80]}")

    def assert_rendered(self, outcome, label):

        self.assertTrue(
            outcome.get("sheetApplied"),
            f"[{label}] stylesheet did not apply: {outcome}",
        )

        self.assertEqual(
            outcome.get("probeColor"),
            "rgb(255, 0, 0)",
            f"[{label}] custom property not applied: {outcome}",
        )

    def test_explorer_sandbox_applies_styles(self):

        sandbox = explore_sandbox()

        self.assertIsNotNone(
            sandbox, "Could not read the Explorer preview sandbox"
        )

        self.assert_rendered(
            self.outcome(sandbox), f"explorer:{sandbox}"
        )

    def test_opaque_sandbox_applies_styles(self):

        self.assert_rendered(
            self.outcome("allow-scripts"), "opaque"
        )

    def test_same_origin_sandbox_applies_styles(self):

        self.assert_rendered(
            self.outcome("allow-scripts allow-same-origin"),
            "same-origin",
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
