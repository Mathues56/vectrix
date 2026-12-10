""""Headless Chrome smoke tests for the Vectrix Documentation Center."""
from __future__ import annotations

import re
import shutil
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "apps" / "docs"
PAGE = DOCS / "__vx_docs_browser_smoke.html"

PROBE = r"""<script>
window.__vxDocsErrors = [];
window.addEventListener("error", event => window.__vxDocsErrors.push(event.message));
window.addEventListener("unhandledrejection", event => window.__vxDocsErrors.push(String(event.reason)));
</script>"""

CHECK = r"""<script>
window.addEventListener("load", () => {
  const fail = message => { document.body.dataset.vxDocsSmoke = "FAIL:" + message; };
  const waitFor = (test, timeout = 5000) => new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      if (test()) { clearInterval(timer); resolve(); }
      else if (Date.now() - start > timeout) {
        clearInterval(timer);
        reject(new Error("Timed out waiting for Documentation Center state"));
      }
    }, 40);
  });
  (async () => {
    await waitFor(() => document.querySelectorAll("#navigation .nav-link").length === 13);
    if (!document.querySelector("#content h1")?.textContent.includes("Interfaces")) throw new Error("Introduction did not render");
    if (!document.querySelector("#outline a")) throw new Error("Page outline missing");
    const architecture = [...document.querySelectorAll("#navigation .nav-link")].find(link => link.getAttribute("href") === "#architecture");
    architecture.click();
    await waitFor(() => location.hash === "#architecture" && document.querySelector("#content h1")?.textContent === "Architecture");
    if (!document.querySelector("#content a[href='../../ARCHITECTURE.md']")) throw new Error("Architecture specification link missing");
    document.querySelector("#search-button").click();
    if (!document.querySelector("#search-dialog").open) throw new Error("Search dialog did not open");
    const search = document.querySelector("#search");
    search.value = "installation";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    const result = document.querySelector("#search-results .search-result");
    if (!result || !result.textContent.toLowerCase().includes("installation")) throw new Error("Search did not return Installation");
    result.click();
    await waitFor(() => location.hash === "#installation" && document.querySelector("#content h1")?.textContent === "Installation");
    document.querySelector("#theme").click();
    if (document.documentElement.dataset.theme !== "light") throw new Error("Theme toggle did not switch to light");
    document.querySelector("#theme").click();
    if (document.documentElement.dataset.theme !== "dark") throw new Error("Theme toggle did not switch back to dark");
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true }));
    if (!document.querySelector("#search-dialog").open) throw new Error("Slash shortcut did not open search");
    document.querySelector("#close-search").click();
    if (document.querySelector("#search-dialog").open) throw new Error("Search dialog did not close");
    if (window.__vxDocsErrors.length) throw new Error(window.__vxDocsErrors.join("|"));
    if (window.innerWidth < 500 && document.documentElement.scrollWidth > window.innerWidth + 6) {
      throw new Error("Mobile horizontal overflow: " + document.documentElement.scrollWidth + "px");
    }
    document.body.dataset.vxDocsSmoke = "PASS";
  })().catch(error => fail(error.message));
});
</script>"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def main() -> int:
    chrome = next((shutil.which(name) for name in
                   ("google-chrome", "chromium", "chromium-browser")
                   if shutil.which(name)), None)
    if not chrome:
        print("DOCS_BROWSER_SMOKE BLOCKED: Chrome/Chromium not available")
        return 1

    source = (DOCS / "index.html").read_text(encoding="utf-8-sig")
    if "</head>" not in source or "</body>" not in source:
        print("DOCS_BROWSER_SMOKE FAIL: Documentation document structure changed")
        return 1

    instrumented = source.replace("</head>", PROBE + "</head>", 1)
    instrumented = instrumented.replace("</body>", CHECK + "</body>", 1)
    PAGE.write_text(instrumented, encoding="utf-8")
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0),
        lambda *args, **kwargs: QuietHandler(*args, directory=str(ROOT), **kwargs),
    )
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    failures = []
    try:
        url = f"http://127.0.0.1:{server.server_port}/apps/docs/__vx_docs_browser_smoke.html"
        for viewport in ("1440,900", "390,844"):
            try:
                result = subprocess.run(
                    [
                        chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                        "--disable-dev-shm-usage", "--disable-background-networking",
                        "--disable-extensions", "--no-first-run",
                        "--window-size=" + viewport, "--virtual-time-budget=9000",
                        "--dump-dom", url,
                    ],
                    capture_output=True, text=True, timeout=35,
                )
                match = re.search(r'data-vx-docs-smoke="([^"]+)"', result.stdout)
                if result.returncode or not match or match.group(1) != "PASS":
                    failures.append((viewport, match.group(1) if match else
                                     "No probe result; Chrome exit=" + str(result.returncode)))
            except (OSError, subprocess.TimeoutExpired) as error:
                failures.append((viewport, str(error)))
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)
        PAGE.unlink(missing_ok=True)

    for failure in failures:
        print("DOCS_BROWSER_SMOKE FAIL:", *failure)
    print("Documentation Center browser smoke:",
          "PASS" if not failures else "FAIL", "| viewports: 2", "| errors:", len(failures))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
