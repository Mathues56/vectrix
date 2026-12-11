# Vectrix licensing and authorship review — 466 components

**Status: audit complete; 462 components cleared for redistribution under stated
conditions, 4 held blocked. No third-party license was altered and no bulk
export or publication was performed.**

This report accompanies the machine-readable inventory at
`reports/audits/licensing-authorship.json` and the governing policy at
`docs/governance/licensing-policy.md`.

## What changed

The earlier state classified all 466 registry components as "unknown license"
because `component.json` had no `licensing` field. That conflated *absence of
metadata* with *absence of rights*. The owner (Matheus Soares) declares
authorship of the 466 components; this review turns that declaration into
per-package evidence and separates authored source from third-party material.

## Method

`scripts/audit_licensing.py` reads every package and inspects its HTML, CSS,
JavaScript, SVG and README for:

- runtime libraries loaded by URL (D3, topojson-client, world-atlas);
- runtime web fonts (Google Fonts, OFL-1.1, not bundled);
- embedded artwork (`geniq-brain.svg`, documented first-party);
- embedded redrawn real-world brand marks used as demo merchant icons;
- provenance language in the README ("supplied", "conversation", etc.).

Each package is then classified. `scripts/apply_licensing_manifests.py` writes
the resulting `licensing` record into the manifest. Both share one classifier,
and `tests/audit/test_licensing.py` fails if the committed report, the
manifests and the CLI export gate ever disagree.

## Inventory

| Classification | Count | Redistribution |
| :--- | ---: | :--- |
| `first-party` | 459 | Cleared (MIT) |
| `first-party-with-third-party-dependencies` | 3 | Cleared with notices |
| `third-party-material-unresolved` | 4 | **Blocked** |
| **Total** | **466** | |

### Fully original (no third-party code, library or embedded artwork)

459 components. Each carries `licensing.status = first-party`,
`license = MIT`, `redistributionAllowed = true`, and a provenance record citing
the owner authorship declaration and this audit. No external JavaScript; the
only external request is the optional Google Fonts `@import`, which is a
runtime web font (OFL-1.1), not bundled and not part of the exported source.

### First-party with third-party dependencies

Three map components load third-party libraries at runtime:

| Component | Third-party resources | License | Redistribution |
| :--- | :--- | :--- | :--- |
| `006-geographic-supplier-map` | D3 v7, topojson-client v3, world-atlas v2 | ISC / public domain | Cleared with notices |
| `006-map-marker-tooltip` | same | ISC / public domain | Cleared with notices |
| `006-map-zoom-controls` | same | ISC / public domain | Cleared with notices |

The authored source is first-party MIT. The libraries/data keep their own
licenses and must ship with `THIRD_PARTY_NOTICES.md` in any build.

### Unresolved third-party material (blocked)

Four components embed redrawn real-world trademarks as demo merchant icons:
`020-floating-transaction-card`, `020-global-search`, `020-merchant-icon`,
`020-transaction-list` (Spotify, Amazon, Dribbble, Sketch, Master Card, Visa,
Apple Card). Redrawing a trademark does not establish redistribution rights, so
these keep `licensing.status = third-party-material-unresolved`, `license =
null`, `redistributionAllowed = false`, and a `blockedReason`. They remain
visible in the catalog for inspection but the CLI export gate refuses them.

## Dependencies and external material

| Resource | Kind | License | Bundled? |
| :--- | :--- | :--- | :--- |
| Manrope / IBM Plex Mono / Inter | runtime font | OFL-1.1 | No (Google Fonts `@import`) |
| D3.js | runtime library | ISC | No (jsDelivr) |
| topojson-client | runtime library | ISC | No (jsDelivr) |
| world-atlas data | runtime data | Public domain (Natural Earth) | No (jsDelivr) |
| Redrawn brand marks | embedded fixture | unresolved | Yes (in four `020-*`) |

## Tests (regression)

- `tests/audit/test_licensing.py` — report equals a fresh audit; every
  manifest record matches its audit classification and the export gate; blocked
  components never claim redistribution.
- `tests/cli/test_export_policy.py` — `export_decision` policy unit tests,
  end-to-end export of a cleared component, end-to-end block of an unresolved
  component (writes nothing).
- `tests/docs/test_public_readiness.py` — asserts the confirmed holder and the
  third-party scope exclusion.
- CI (`quality.yml`) runs the audit, asserts the report is reproduced, checks
  manifest drift, and exercises the export gate both ways.

## Scope boundaries honoured

- No third-party dependency or material license was changed.
- No bulk export or publication was performed; `publication_allowed` stays
  false.
- Only the four unresolved-material components are withheld; everything else is
  cleared under the documented conditions.
