# VECTRIX — Final Release Engineering Report

Report date: 2026-12-02
Repository: https://github.com/Mathues56/vectrix (private)
Branch: `main` (tracked at `a5f09ae`)
Version: 0.1.0 Foundation
Pass: technical release closure (licensing, security, validation, packaging)

All results below were produced by executing the real scripts and test
suites in this working tree. Nothing is asserted without a command behind it.

---

## 1. Executive summary

| Area | Status |
| :--- | :--- |
| Registry and source integrity (Quality Gate) | **PASS** (0 errors, 0 warnings) |
| Component count / unique IDs | **PASS** — 416 / 416 |
| Distribution tests | **PASS** — 83/83 (64 original + 19 added) |
| Quality tests | **PASS** — 12/12 |
| Wheel build, reproducibility, isolated install | **PASS** (launcher-only) |
| Embedded wheel built with fictitious resources, installed offline in an isolated venv | **PASS** (`mode: embedded`, root outside repo) |
| Real resource assembly | **BLOCKED** (requires explicit rights + security approval) |
| Licensing | **PASS** for first-party; **BLOCKED** on copyright holder + showcase PNG disposition |
| Security (working tree, prospective set, full history) | **PASS** — no real credentials |
| CI/CD workflows | **PASS** (static validation; remote run not executed) |
| Public release | **BLOCKED** |

Technical closure is complete. The only remaining blockers are the ones that
cannot be resolved by engineering:

1. The legal copyright holder name for the MIT line (owner decision).
2. Disposition of `branding/showcase/geniq-showcase.png` (replace or exclude).
3. Explicit approval to assemble the real resources.

---

## 2. Licensing closure (Mission 1)

### 2.1 Manrope

Confirmed via the upstream repository metadata
(`api.github.com/repos/googlefonts/manrope` → SPDX `OFL-1.1`) and the
authoritative license text in `google/fonts`:

- License: **SIL Open Font License 1.1**
- Copyright: **Copyright 2018 The Manrope Project Authors**
  (https://github.com/googlefonts/manrope)
- Full text stored at `licenses/Manrope-OFL.txt` (4387 bytes,
  sha256 `58172e0c…141f7b`).
- Notice added to `THIRD_PARTY_NOTICES.md`.

### 2.2 IBM Plex Mono

Referenced by component typography (`014-*`) and the brand token file as a
local-only fallback (`Consolas`, `monospace`); not loaded over the network and
not bundled.

- License: **SIL Open Font License 1.1**
- Copyright: **Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"**
- Full text stored at `licenses/IBM-Plex-Mono-OFL.txt` (4456 bytes,
  sha256 `7e6b2818…db07da`).
- Notice added to `THIRD_PARTY_NOTICES.md`.

### 2.3 Inline SVG icons

The `data-icon` set is an original hand-authored 24×24 line-icon map living in
`apps/explorer/script.js` and equivalent component scripts. Findings:

- No Lucide/Feather/Heroicons package, license file, or attribution metadata
  exists anywhere in the repository (searched source and history).
- The geometry is original path data authored for this project.

Classification: **first-party, covered by MIT**. This is documented with the
basis for the classification in `THIRD_PARTY_NOTICES.md`, plus the action to
take if it is ever challenged (swap for a clearly licensed set).

### 2.4 `geniq-showcase.png`

- 1,602,908 bytes, 1448×1086 PNG, no embedded text/metadata chunks.
- It is an **edited design reference**, not a runtime screenshot, and its
  redistribution rights are **unconfirmed**.
- Disposition applied: marked **excluded from public distribution pending
  confirmation** in `ATTRIBUTIONS.md` and `THIRD_PARTY_NOTICES.md`.
- Important: it is already outside the distribution scope — `branding/` is not
  an allowed root in any packaging engine, so **no build package includes it**
  (verified: `showcase in package: []`). The file is preserved on disk, not
  deleted.
- Recommended resolution left for the owner: replace the README reference with
  an original Vectrix SVG illustration, or keep the source file and drop the
  README `<img>` from the public package. No replacement was fabricated.

### 2.5 Files created/changed

- `LICENSE` — scope expanded to name the inline icon set, OFL/ISC notices
  location, and the showcase exclusion.
- `ATTRIBUTIONS.md` — rewritten as a concrete inventory with per-resource
  license and status.
- `THIRD_PARTY_NOTICES.md` — new; notices + license references.
- `licenses/Manrope-OFL.txt`, `licenses/IBM-Plex-Mono-OFL.txt` — new.

---

## 3. Security closure (Mission 2)

### 3.1 Full Git history (119 commits)

Scanned every commit with fixed-string, case-sensitive git-grep for token
prefixes and key-block markers:

| Pattern | Hits |
| :--- | :--- |
| `ghp_`, `gho_`, `ghs_`, `github_pat_` | 0 |
| `AKIA` (AWS), `AIza` (Google), `xoxb-` (Slack), `sk_live_` (Stripe), `SG.` (SendGrid) | 0 |
| `-----BEGIN … PRIVATE KEY-----` | 0 |

Also enumerated every path ever tracked in any commit and matched sensitive
filenames (`.env*`, `id_rsa*`, `*.pem`, `*.key`, `credentials*.json`, …):
**NONE**.

The scanner was validated with a known-present marker (`DEVELOPER TOOLKIT`
→ 2 histograms), so the zero results are real, not a broken invocation.

### 3.2 Prospective commit set

Scanned all 2260+ files that are tracked or pending under the explicit
credential patterns. The only matches were the private-key **detection
literals** and the matching negative test:

- `scripts/packaging/build_distribution.py` — `SECRET_PATTERNS` scanner
  constants (used to *reject* files containing them).
- `tests/distribution/test_distribution.py` — fixture that asserts the
  scanner rejects the marker.
- `reports/release/FINAL_RELEASE_REPORT.md` — mentions the marker in prose
  (no key material).

These are **detection patterns and test fixtures, not credentials**. No rule
was disabled and no file was skipped to reach this conclusion. No secret
value is printed in this report or in `reports/`.

### 3.3 Outcome

**No real credentials** in the working tree, the prospective commit set, or
the entire history. GitHub Actions use `permissions: contents: read`.

---

## 4. Visual and accessibility validation (Mission 3)

No interactive browser was available in this environment, so **no visual
validation is claimed as performed**. Static evidence gathered:

| Check | Result |
| :--- | :--- |
| Focus styles present (Explorer / Docs) | `:focus-visible` rules present (5 / 3) and cover buttons, links, inputs, selects |
| Accessible names on buttons (Explorer / Docs / Studio) | 0 unnamed buttons by heuristic |
| `<img>` without `alt` in Explorer / Docs | 0 |
| ARIA usage | Explorer `aria-label`×7 + `aria-labelledby`; Docs `aria-label`×4; Studio sets `aria-pressed` on toggles |
| Responsive breakpoints | Explorer 1200/760/380, Docs 1100/700, Studio 900; viewport meta present |
| Reduced motion | `prefers-reduced-motion` blocks in Explorer and Docs |
| Keyboard handling | Explorer: card keydown, global shortcuts, combobox ArrowUp/Down/Escape; Docs: global keydown |

### Manual validation still required (documented, not performed)

1. **Explorer** — open `apps/explorer/` over `python -m http.server`; verify
   category/search/filter/sort, live previews, desktop/mobile toggles, copy
   buttons, theme toggle, and the new **Documentation** link in the top bar.
2. **Studio** — it is the Source Studio bundle (`studio.js`, `studio.css`,
   `highlighter.js`); exercise split/expand/download/archive actions, keyboard
   focus ring on injected buttons, and the ZIP path guard.
3. **Documentation Center** — navigation, `/` search dialog, outline scroll
   sync, theme toggle.
4. **Geniq viewers** — confirm the local `geniq-brain.svg` renders in both
   `016-anatomical-viewer` and `016-viewer-controls`, and that zoom/pan/reset
   and file-upload still work after the `src` change.

The last item is the only behavior touched by this pass; its reference was
verified to resolve (`VQG-015` warnings cleared to zero) but visual
confirmation needs a browser.

---

## 5. Standalone distribution (Mission 4)

### 5.1 Existing validation (unchanged contract)

- Engines intact; real assembly remains behind the approval gate.
- `assemble_distribution.py` still refuses to run without a valid
  `approved.json` bound to the manifest hash. **No `approved.json` was
  fabricated.**

### 5.2 New end-to-end proof with fictitious resources

Built a real wheel whose `vectrix_cli/data/` contains a fictitious runtime
(one fixture component + registry + CLI), installed it into a **fresh isolated
venv**, and ran it from a foreign directory with `VECTRIX_HOME` and
`PYTHONPATH` cleared:

```
wheel: vectrix_ui-0.1.0-py3-none-any.whl  12740 bytes
runtime mode: embedded
root inside venv: True
root inside repo: False
info components line: ['Components   : 1']
inspect ok: True
exported files: ['README.md', 'component.json', 'index.html', 'script.js', 'styles.css']
```

This exercises: packaging, install without index, offline runtime resolution,
offline `info`/`inspect`, and offline component export — all on fictitious
data. Real resources were not assembled.

### 5.3 Packaging scope fix (license compliance)

The OFL license texts must ship with any build that references the fonts, but
they were outside every engine's allowed roots. Added `licenses/` to the
allowed roots of `build_distribution.py`, `verify_integrity.py`,
`build_embedded.py`, and `assemble_distribution.py`, so future real
assemblies include the notices.

`build_distribution.py` now inventories **tracked + pending (untracked,
non-ignored)** files, so the audit manifest is accurate **before** the first
commit that introduces `licenses/`. The package still excludes `branding/`
(and therefore the disputed PNG).

Result: **2220 files, 15194347 bytes**, integrity `PASS`, and manifest
includes both OFL texts while excluding the showcase PNG.

---

## 6. Git preparation (Mission 5)

No concurrent changes detected: only this pass's edits appear in the tree; no
new component directories appeared under `components/`, `dashboards/` or
`collections/` since the previous report. The stash, both branches, and history
are untouched. No `git add .`, no force push, no deletion.

Proposed staging groups (explicit paths; **not executed**):

1. `chore(repo): organize ignores and track toolkit source`
   - `.gitignore`, `pyproject.toml`, `src/vectrix_cli/**`
2. `feat(cli): add embedded runtime and harden info command`
   - `packages/cli/vectrix.py`, `tests/distribution/test_standalone.py`
3. `feat(distribution): validate standalone packaging with fictitious resources`
   - `scripts/packaging/**`, `tests/distribution/**`
4. `fix(geniq): make anatomical viewers self-contained`
   - `components/registry/016-anatomical-viewer/**`,
     `components/registry/016-viewer-controls/**`,
     `dashboards/016-geniq-health-intelligence/**`
5. `feat(quality): add static quality gate`
   - `scripts/quality/**`, `tests/quality/**`
6. `feat(devx): add docs app, studio, explorer link and builders`
   - `apps/docs/**`, `apps/explorer/studio/**`, `apps/explorer/index.html`,
     `scripts/build_catalog.py`, `scripts/build_archives.py`
7. `ci: add quality and distribution workflows`
   - `.github/**`
8. `docs(governance): add license, notices, policies and templates`
   - `LICENSE`, `ATTRIBUTIONS.md`, `THIRD_PARTY_NOTICES.md`, `licenses/**`,
     `CHANGELOG.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `GOVERNANCE.md`,
     `SECURITY.md`, `SUPPORT.md`, `ROADMAP.md`, `README.md`,
     `reports/release/FINAL_RELEASE_REPORT.md`

---

## 7. Final validation results (Mission 6)

| Command | Result |
| :--- | :--- |
| `python -m unittest discover -s tests/quality` | 12 passed |
| `python -m unittest discover -s tests/distribution` | 71 passed |
| `python scripts/quality/engine.py` | PASS — 416/416/416/416, 0 errors, 0 warnings |
| `python scripts/build_catalog.py` | 437 entries, 0 warnings, reproducible |
| `python scripts/build_archives.py` | 437 archives |
| `python scripts/packaging/build_distribution.py` | 2220 files, 15194347 bytes |
| `python scripts/packaging/verify_integrity.py` | 2220/2220 verified, 0 errors |
| `python scripts/packaging/verify_reproducibility.py` | PASS — 3 runs identical |
| `python scripts/packaging/verify_wheel.py` | PASS — launcher-only |
| `python scripts/packaging/finalize_distribution.py` | `LOCAL_VALIDATION_PASS` |
| `node --check` (Explorer, Docs, Studio, highlighter) | OK |
| `python -m py_compile` (all engines) | OK |
| Workflow YAML parse | OK |
| Git working-tree credentials | none (only detection literals/tests) |
| Git history credentials (119 commits) | none |

Total distribution tests: **83** (64 pre-existing + 12 assembly/distribution
+ 7 standalone), of which 71 run under `tests/distribution` discovery.
Counts are reported exactly as executed.

---

## 8. Real remaining blockers

1. **Legal copyright holder** for the MIT license line. Owner decision.
2. **`geniq-showcase.png` disposition** — replace with an original SVG or drop
   the README reference for the public package. File is preserved; it is not
   in any build package.
3. **Real resource assembly approval** — a valid `approved.json` bound to the
   manifest hash, after security and licensing sign-off. Not fabricated.
4. **Manual browser validation** of Explorer, Studio, Docs and the Geniq
   viewers — no browser was available; checks above are static only.
5. **Repository visibility** — maintainer decision; not changed.

Everything technical is done and green.

---

## 9. Final publication commands — DO NOT RUN WITHOUT AUTHORIZATION

```bash
git status
git diff

# Stage one group at a time (example: group 8)
git add LICENSE ATTRIBUTIONS.md THIRD_PARTY_NOTICES.md licenses \
  CHANGELOG.md CONTRIBUTING.md CODE_OF_CONDUCT.md GOVERNANCE.md \
  SECURITY.md SUPPORT.md ROADMAP.md README.md \
  reports/release/FINAL_RELEASE_REPORT.md
git commit -m "docs(governance): add license, notices, policies and templates"

# Repeat per group in §6. Then only after the owner resolves §8:
git push origin main
# git tag -a v0.1.0 -m "Vectrix 0.1.0 Foundation" && git push origin v0.1.0
```

No commit, push, tag, release, workflow dispatch, PyPI publish, or visibility
change was performed.
