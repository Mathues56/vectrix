# Vectrix Component Licensing Policy

This document defines how the 466 registered components are classified for
licensing and redistribution. It replaces the earlier blanket treatment of
"unknown license" for every entry. It does **not** grant a license by itself:
the operative license text is `LICENSE` (first-party MIT) and the notices in
`THIRD_PARTY_NOTICES.md`.

## Authorship declaration

The project owner, **Matheus Soares**, declares that they authored the 466
catalog components. That declaration is the basis for treating a package as
first-party **when the evidence in the package supports it** — not merely
because the `licensing` field was missing.

The audit therefore separates, for every component:

1. authored source (HTML, CSS, JavaScript, inline SVG icons); and
2. third-party libraries, data, fonts, artwork, brand marks and templates.

## Classification

Each component carries a `licensing` object in `component.json`. Its `status` is
one of:

| Status | Meaning | License | Redistribution |
| :--- | :--- | :--- | :--- |
| `first-party` | Authored source with no third-party code, library or embedded artwork found. | MIT | Allowed |
| `first-party-with-third-party-dependencies` | Authored source is first-party, but the package loads or embeds named third-party resources that keep their own licenses. | MIT for authored source | Allowed, provided the third-party notices ship with any build |
| `third-party-material-unresolved` | The package embeds material whose redistribution rights are not established. | none (`null`) | **Blocked** |
| `unverified` | Source could not be classified. | none (`null`) | **Blocked** |

A `licensing` record also carries:

- `copyright`: the confirmed copyright line (`Copyright (c) 2025-2026 Matheus
  Soares`);
- `provenance`: the `basis` for the classification and the `evidence` files it
  rests on;
- `thirdParty` (when relevant): each external resource, its kind, its license,
  whether it is embedded, and where its notice lives;
- `blockedReason` (only when blocked): why redistribution is withheld.

## What counts as third-party

The audit (`scripts/audit_licensing.py`) inspects every package and flags:

- **Runtime libraries/data** loaded by URL: D3.js (ISC), topojson-client (ISC),
  world-atlas (public domain). These keep their own licenses.
- **Runtime web fonts** requested from Google Fonts: Manrope, IBM Plex Mono,
  Inter (OFL-1.1). No font binary is bundled, so they do not downgrade the
  authored source, but they are recorded.
- **Embedded artwork**: `geniq-brain.svg` is documented in `ATTRIBUTIONS.md` as
  first-party and stays first-party.
- **Embedded brand marks**: packages that redraw recognizable real-world
  trademarks (Spotify, Amazon, Dribbble, Sketch, Master Card, Visa, Apple Card)
  as demo merchant icons. Redrawing a trademark does not establish
  redistribution rights, so these are `third-party-material-unresolved` and
  remain blocked pending a decision to replace them or obtain permission.
- **Provenance language** in READMEs ("supplied", "user-provided",
  "conversation", "react") is recorded as a marker for manual review; it does
  not by itself make a package third-party.

## Licensing dependencies and third-party material

Dependencies and third-party material are **never** relicensed under the
project MIT terms. Their texts and notices live in `licenses/` and
`THIRD_PARTY_NOTICES.md`. Clearing a component for redistribution requires that
any dependency's own notice ships with the build; it never changes that
dependency's license.

## Blocking rule

Only items whose situation is **not yet proven** stay blocked. In the current
catalog that is the four 020 components that embed redrawn brand marks. All
other components either are first-party or are first-party with declared,
noticed third-party dependencies, and are cleared for export with their notices.

## Re-running the audit

```bash
python scripts/audit_licensing.py                 # writes reports/audits/licensing-authorship.json
python scripts/apply_licensing_manifests.py       # writes licensing records into component.json
python scripts/apply_licensing_manifests.py --check   # fails if manifests drift from the audit
```

The audit and the manifest writer share the same classification function, so a
report and the written records cannot disagree.
