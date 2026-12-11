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
SAMPLES = sorted(p.name for p in (ROOT / "components" / "registry").iterdir()
                 if p.is_dir() and p.name.startswith(("021-", "022-", "023-")))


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
const activate=(selector,activeClass="active")=>{const b=get(selector);if(!b)return;b.click();if(activeClass&&!(get(selector)?.classList.contains(activeClass)))errors.push("Control did not respond: "+selector)};
activate('#chartMode [data-chart="change"]');
activate('#periods [data-period="7D"]');
activate('#bookModes [data-book="ask"]');
activate('#moversTabs [data-mode="losers"]');
activate('#watchFilters [data-filter="favorite"]');
activate('#scenarioMode [data-side="short"]');
activate('#heatmap [data-period="1M"]');
if(get("#profileButton")){get("#profileButton").click();if(get("#profileMenu").hidden)errors.push("Profile menu did not open")}
if(get("#search")){const i=get("#search");i.value="sol";i.dispatchEvent(new Event("input",{bubbles:true}));const res=get("#searchMatches")||get("#searchResults");if(res&&res.hidden)errors.push("Search results hidden")}
if(get("#marketFilter")){get("#marketFilter").value="stocks";get("#marketFilter").dispatchEvent(new Event("change",{bubbles:true}));if(!get("#screenerBody").children.length)errors.push("Market filter rendered no rows")}

const root=document.documentElement;
if(window.innerWidth<500&&root.scrollWidth>window.innerWidth+6)errors.push("Horizontal overflow "+root.scrollWidth+"/"+window.innerWidth);
document.body.dataset.vxSmoke=errors.length?"FAIL:"+errors.join("|"):"PASS";
},700));
</script>"""


def evaluate_result(returncode, stdout):
    """Return (ok, detail) for one Chrome run.

    A missing/None stdout (spawn failure, timeout truncation) must be reported
    as a clean failure, never raise a TypeError inside the smoke loop.
    """
    if not isinstance(stdout, (str, bytes)):
        return False, "No probe result; Chrome produced no output (exit=%s)" % returncode
    match = re.search(r'data-vx-smoke="([^"]+)"', stdout)
    if returncode or not match or match.group(1) != "PASS":
        return False, (match.group(1) if match
                       else "No probe result; Chrome exit=" + str(returncode))
    return True, "PASS"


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
                for viewport in ("1440,900", "768,960", "390,844"):
                    result = subprocess.run([
                        chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                        "--disable-dev-shm-usage", "--disable-background-networking",
                        "--disable-extensions", "--no-first-run",
                        "--disable-software-rasterizer",
                        "--window-size=" + viewport, "--virtual-time-budget=3000",
                        "--dump-dom", file.as_uri()
                    ], capture_output=True, text=True, timeout=30)
                    ok, detail = evaluate_result(result.returncode, result.stdout)
                    if not ok:
                        failures.append((name, viewport, detail))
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
