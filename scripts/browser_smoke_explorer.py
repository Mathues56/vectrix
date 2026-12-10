"""Browser smoke test for the Explorer Source Studio using system Chrome."""
from __future__ import annotations

import re
import shutil
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPLORER = ROOT / "apps" / "explorer"
PAGE = EXPLORER / "__vx_browser_smoke.html"

PROBE = r"""<script>
window.__vxStudioErrors = [];
window.addEventListener("error", event => window.__vxStudioErrors.push(event.message));
window.addEventListener("unhandledrejection", event => window.__vxStudioErrors.push(String(event.reason)));
</script>"""

CHECK = r"""<script>
window.addEventListener("load", () => {
  const fail = message => { document.body.dataset.vxStudioSmoke = "FAIL:" + message; };
  const waitFor = (test, timeout = 15000) => new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      if (test()) { clearInterval(timer); resolve(); }
      else if (Date.now() - start > timeout) {
        clearInterval(timer);
        reject(new Error("Timed out waiting for Explorer/Studio state"));
      }
    }, 50);
  });
  (async () => {
    await waitFor(() => document.querySelector(".component-card"));
    document.querySelector(".component-card").click();
    await waitFor(() => document.querySelector("#detail")?.open);
    if (!document.querySelector("#vx-studio-actions")) throw new Error("Studio toolbar missing");
    if (!window.VectrixHighlighter) throw new Error("Source highlighter missing");
    document.querySelector('#detail-tabs [data-tab="html"]').click();
    await waitFor(() => {
      const source = document.querySelector("#source-code")?.textContent || "";
      return source && source !== "Loading source..." && !source.startsWith("Source unavailable:");
    });
    await new Promise(resolve => setTimeout(resolve, 250));
    const source = document.querySelector("#source-code");
    if (!source.textContent.includes("<")) throw new Error("HTML source did not load");
    if (!source.querySelector(".vx-token-tag")) throw new Error("Source highlighting did not render");
    const split = [...document.querySelectorAll(".vx-studio-action")].find(button => button.textContent.includes("Split"));
    if (!split) throw new Error("Split action missing");
    split.click();
    if (!document.querySelector(".vx-studio-body").classList.contains("vx-split")) throw new Error("Split layout did not activate");
    const expand = [...document.querySelectorAll(".vx-studio-action")].find(button => button.textContent.includes("Expand"));
    expand.click();
    if (!document.querySelector("#detail").classList.contains("vx-expanded")) throw new Error("Expand action did not activate");
    const zip = [...document.querySelectorAll(".vx-studio-action")].find(button => button.textContent.includes("ZIP"));
    if (zip && !zip.hidden) throw new Error("ZIP shown without generated archive index");
    if (window.__vxStudioErrors.length) throw new Error(window.__vxStudioErrors.join("|"));
    if (window.innerWidth < 500 && document.documentElement.scrollWidth > window.innerWidth + 6) {
      throw new Error("Mobile horizontal overflow");
    }
    document.body.dataset.vxStudioSmoke = "PASS";
  })().catch(error => fail(error.message));
});
</script>"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def evaluate_result(returncode, stdout):
    """Return (ok, detail); never raise when stdout is None (spawn failure)."""
    if not isinstance(stdout, (str, bytes)):
        return False, "No probe result; Chrome produced no output (exit=%s)" % returncode
    match = re.search(r'data-vx-studio-smoke="([^"]+)"', stdout)
    if returncode or not match or match.group(1) != "PASS":
        return False, (match.group(1) if match
                       else "No probe result; Chrome exit=" + str(returncode))
    return True, "PASS"


def main() -> int:
    chrome = next((shutil.which(name) for name in
                   ("google-chrome", "chromium", "chromium-browser")
                   if shutil.which(name)), None)
    if not chrome:
        print("EXPLORER_STUDIO_SMOKE BLOCKED: Chrome/Chromium not available")
        return 1

    source = (EXPLORER / "index.html").read_text(encoding="utf-8-sig")
    if "</head>" not in source or "</body>" not in source:
        print("EXPLORER_STUDIO_SMOKE FAIL: Explorer document structure changed")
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
        url = f"http://127.0.0.1:{server.server_port}/apps/explorer/__vx_browser_smoke.html"
        for viewport in ("1440,900", "390,844"):
            try:
                result = subprocess.run(
                    [
                        chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                        "--disable-dev-shm-usage", "--disable-background-networking",
                        "--disable-extensions", "--no-first-run",
                        "--window-size=" + viewport, "--virtual-time-budget=20000",
                        "--dump-dom", url,
                    ],
                    capture_output=True, text=True, timeout=60,
                )
                ok, detail = evaluate_result(result.returncode, result.stdout)
                if not ok:
                    failures.append((viewport, detail))
            except (OSError, subprocess.TimeoutExpired) as error:
                failures.append((viewport, str(error)))
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)
        PAGE.unlink(missing_ok=True)

    for failure in failures:
        print("EXPLORER_STUDIO_SMOKE FAIL:", *failure)
    print("Explorer Source Studio browser smoke:",
          "PASS" if not failures else "FAIL", "| viewports: 2", "| errors:", len(failures))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
