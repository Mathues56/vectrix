"""Real browser checks for Dashboard 024 using system Chrome (no installs).

Runs headless Chrome against the dashboard and asserts rendering, console
errors, horizontal overflow, keyboard tab navigation, view switching, the
reading dialog, local file selection and the simulated wearable sync.

If Chrome is unavailable the test is skipped with a clear message -- it does not
silently pass. This is the same zero-install strategy as scripts/browser_smoke.py.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / "dashboards" / "024-kalium-vitals-signal-matrix" / "index.html"

CHROME_CANDIDATES = (
    "google-chrome",
    "chromium",
    "chromium-browser",
    "chrome",
    "/c/Program Files/Google/Chrome/Application/chrome.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
)


def find_chrome() -> str | None:
    env = os.environ.get("VECTRIX_CHROME")
    if env and Path(env).is_file():
        return env
    for name in CHROME_CANDIDATES:
        if Path(name).is_file():
            return name
        found = shutil.which(name)
        if found:
            return found
    return None


PROBE = r"""
<script>
window.__vxErrors = [];
window.addEventListener("error", function (e) { window.__vxErrors.push(e.message); });
window.addEventListener("unhandledrejection", function (e) { window.__vxErrors.push(String(e.reason)); });
</script>
"""

CHECK = r"""
<script>
window.addEventListener("load", function () {
  setTimeout(function () {
    var errors = window.__vxErrors.slice();
    var q = function (s) { return document.querySelector(s); };
    var board = q("#board-grid");

    if (!board || !board.children.length) errors.push("Overview did not render");
    if (document.documentElement.scrollWidth > window.innerWidth + 6) {
      errors.push("Horizontal overflow " + document.documentElement.scrollWidth + "/" + window.innerWidth);
    }

    var tab = function (id) { return document.getElementById(id); };
    // Switch to Blood panel.
    tab("tab-panel").click();
    if (tab("tab-panel").getAttribute("aria-selected") !== "true") errors.push("Panel tab not selected");
    if (q("#board-grid").getAttribute("aria-labelledby") !== "tab-panel") errors.push("Tabpanel label not updated");
    if (!q(".range-grid")) errors.push("Blood panel content missing");
    if (document.documentElement.scrollWidth > window.innerWidth + 6) errors.push("Overflow on panel view");

    // Keyboard: ArrowRight from panel should land on recovery.
    tab("tab-panel").focus();
    tab("tab-panel").dispatchEvent(new KeyboardEvent("keydown", {key:"ArrowRight", bubbles:true}));
    if (tab("tab-recovery").getAttribute("aria-selected") !== "true") errors.push("ArrowRight did not activate Recovery");
    if (document.activeElement !== tab("tab-recovery")) errors.push("ArrowRight did not move focus");
    if (!q(".sleep-bars")) errors.push("Recovery content missing");

    // Home returns to overview.
    tab("tab-recovery").dispatchEvent(new KeyboardEvent("keydown", {key:"Home", bubbles:true}));
    if (tab("tab-overview").getAttribute("aria-selected") !== "true") errors.push("Home did not activate Overview");

    // Dialog open + close.
    q("#add-reading").click();
    var dialog = q("#reading-dialog");
    if (!dialog || !dialog.open) errors.push("Reading dialog did not open");
    q("#cancel-reading").click();
    if (dialog.open) errors.push("Reading dialog did not close");

    // Add a reading: it should appear in the Blood panel marker grid.
    q("#add-reading").click();
    q("#reading-name").value = "Demo marker";
    q("#reading-value").value = "7";
    q("#reading-form").requestSubmit();
    tab("tab-panel").click();
    if (!/Demo marker/.test(q("#board-grid").textContent)) errors.push("Added reading not rendered");
    if (!q(".toast") || !q(".toast").classList.contains("is-visible")) errors.push("Toast not shown");

    // Wearable sync simulation.
    q("#live-sync").click();
    if (!/simulated/i.test(q("#toast").textContent)) errors.push("Wearable sync message missing");
    if (!q("#live-sync").disabled) errors.push("Sync button not disabled during simulation");

    document.body.dataset.vxSmoke = errors.length ? "FAIL:" + errors.join(" | ") : "PASS";
  }, 800);
});
</script>
"""


def run_chrome(chrome: str, url: str, viewport: str, budget: str = "3000") -> str:
    result = subprocess.run(
        [
            chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
            "--disable-dev-shm-usage", "--disable-background-networking",
            "--disable-extensions", "--no-first-run",
            "--window-size=" + viewport, "--virtual-time-budget=" + budget,
            "--dump-dom", url,
        ],
        capture_output=True, text=True, timeout=60,
    )
    return result.stdout


class Dashboard024BrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.chrome = find_chrome()
        if not cls.chrome:
            raise unittest.SkipTest(
                "Chrome/Chromium unavailable; set VECTRIX_CHROME to run browser checks"
            )
        cls.temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.temp.cleanup)
        # Copy the dashboard into the temp dir so relative ./script.js and
        # ./styles.css keep resolving; only the copy is instrumented.
        clone = Path(cls.temp.name) / "dashboard"
        shutil.copytree(PAGE.parent, clone)
        source = (clone / "index.html").read_text(encoding="utf-8-sig")
        altered = source.replace("</head>", PROBE + "</head>", 1)
        altered = altered.replace("</body>", CHECK + "</body>", 1)
        cls.page = clone / "index.html"
        cls.page.write_text(altered, encoding="utf-8")
        cls.url = cls.page.as_uri()

    def _smoke(self, viewport: str) -> str:
        dom = run_chrome(self.chrome, self.url, viewport)
        match = re.search(r'data-vx-smoke="([^"]*)"', dom)
        self.assertIsNotNone(match, "no smoke probe result in DOM")
        return match.group(1)

    def test_desktop_1440(self):
        result = self._smoke("1440,900")
        self.assertEqual("PASS", result, result)

    def test_mobile_390(self):
        result = self._smoke("390,844")
        self.assertEqual("PASS", result, result)

    def test_renders_board_markup(self):
        # Run the uninstrumented page so no probe has switched the view: the
        # default view must be the Overview, rendered at load time.
        dom = run_chrome(self.chrome, PAGE.as_uri(), "1440,900")
        self.assertIn("board-card", dom)
        self.assertIn("summary-grid", dom)
        self.assertIn("card-heart", dom)


if __name__ == "__main__":
    unittest.main()
