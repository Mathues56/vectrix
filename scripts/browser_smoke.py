"""Browser smoke checks for Vectrix isolated previews using existing system Chrome.

No Playwright or dependency installation. A missing browser fails, never silently passes.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SAMPLES = [
    "022-interactive-area-chart", "022-market-search",
    "022-index-summary-card", "022-performance-heatmap",
    "022-distribution-gauge", "022-grouped-watchlist",
    "022-stock-screener", "022-mobile-market-navigation",
    "023-market-overview-strip", "023-asset-watchlist",
    "023-quick-movers", "023-volume-chart", "023-order-book",
    "023-scenario-builder", "023-market-snapshot",
    "023-theme-toggle", "023-profile-menu", "023-mobile-navigation"
]

PROBE = r"""<script>
window.__vxErrors=[];
window.addEventListener("error",e=>window.__vxErrors.push(e.message));
window.addEventListener("unhandledrejection",e=>window.__vxErrors.push(String(e.reason)));
</script>"""

CHECK = r"""<script>
window.addEventListener("load",()=>setTimeout(()=>{
let errors=[...window.__vxErrors];
const get=s=>document.querySelector(s);
const ready=s=>{if(get(s)&&!get(s).children.length)errors.push("Empty "+s)};
ready("#chartBars");ready("#assetList");ready("#moversList");ready("#bookRows");
ready("#watchlist");ready("#heatmap");ready("#screenerBody");ready("#gaugeSegments");
if(get("#summaryPrice")&&get("#summaryPrice").textContent==="$0")errors.push("Summary not initialized");
if(get("#marketChart")&&!get("#marketChart").width)errors.push("Canvas not initialized");
if(get("#toggleTheme")){const old=get("#app").dataset.theme;get("#toggleTheme").click();if(get("#app").dataset.theme===old)errors.push("Theme did not toggle")}
if(get("#previewTheme")){const old=get("#app").dataset.theme;get("#previewTheme").click();if(get("#app").dataset.theme===old)errors.push("Preview theme did not toggle")}
const root=document.documentElement;
if(window.innerWidth<500&&root.scrollWidth>window.innerWidth+6)errors.push("Horizontal overflow "+root.scrollWidth+"/"+window.innerWidth);
document.body.dataset.vxSmoke=errors.length?"FAIL:"+errors.join("|"):"PASS";
},700));
</script>"""


def main() -> int:
    chrome = next((shutil.which(n) for n in ("google-chrome", "chromium", "chromium-browser")
                   if shutil.which(n)), None)
    if not chrome:
        print("BROWSER_SMOKE BLOCKED: Chrome/Chromium not available")
        return 1
    failures = []
    with tempfile.TemporaryDirectory() as temp:
        for name in SAMPLES:
            folder = ROOT / "components" / "registry" / name
            source = (folder / "index.html").read_text(encoding="utf-8-sig")
            # Instrument only the temporary test copy. Original files stay untouched.
            altered = source.replace("</head>", PROBE + "</head>", 1)
            altered = altered.replace("</body>", CHECK + "</body>", 1)
            file = folder / "__vx_browser_smoke.html"
            file.write_text(altered, encoding="utf-8")
            try:
                for viewport in ("1440,900", "390,844"):
                    result = subprocess.run([
                        chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                        "--disable-dev-shm-usage", "--disable-background-networking",
                        "--disable-extensions", "--no-first-run",
                        "--disable-software-rasterizer",
                        "--window-size=" + viewport, "--virtual-time-budget=3000",
                        "--dump-dom", file.as_uri()
                    ], capture_output=True, text=True, timeout=30)
                    match = re.search(r'data-vx-smoke="([^"]+)"', result.stdout)
                    if result.returncode or not match or match.group(1) != "PASS":
                        failures.append((name, viewport, match.group(1) if match else
                                         "No probe result; Chrome exit=" + str(result.returncode)))
            except (OSError, subprocess.TimeoutExpired) as exc:
                failures.append((name, "browser", str(exc)))
            finally:
                file.unlink(missing_ok=True)
    for failure in failures:
        print("BROWSER_SMOKE FAIL:", *failure)
    print("Browser smoke:", "PASS" if not failures else "FAIL",
          "| preview groups:", len(SAMPLES), "| errors:", len(failures))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
