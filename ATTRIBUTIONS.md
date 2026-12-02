# Source Attribution and Asset Policy

## Purpose

This document tracks the ownership and distribution rights of Vectrix source
code and visual assets. It records the current state; it does not grant any
license by itself. License texts live in `LICENSE` (first-party MIT) and
`THIRD_PARTY_NOTICES.md` (third-party notices).

## Original Implementations

Original HTML, CSS, JavaScript, Python, inline SVG icons and SVG artwork
authored in this repository are first-party project material, offered under
the MIT license in `LICENSE`, subject to the ownership confirmation below.

## Design References

External design references may inform visual exploration. They are not
automatically licensed for redistribution.

Removing a background, editing an image or recreating a design does not
establish ownership of the original.

## Asset Inventory

| Resource | Classification | Location | License / Status |
| :--- | :--- | :--- | :--- |
| Vectrix SVG branding | First-party artwork | `branding/logos`, `branding/icons`, `branding/banners` | MIT |
| Vectrix showcase SVGs | First-party artwork | `branding/showcase/*.svg` | MIT |
| Geniq anatomical SVG | First-party illustration | `dashboards/016-.../geniq-brain.svg` + component copies | MIT |
| Component source files | First-party implementation | `components/registry/**` | MIT |
| Dashboard implementations | First-party implementation | `dashboards/**` | MIT |
| Collection implementations | First-party implementation | `collections/**` | MIT |
| Python toolkit and CLI | First-party implementation | `src/`, `packages/cli/`, `scripts/` | MIT |
| Inline icon set | First-party artwork | `data-icon` maps in scripts | MIT (see notices) |
| Geniq showcase PNG | Edited reference | `branding/showcase/geniq-showcase.png` | rights unconfirmed — excluded from public package |
| Manrope font | Third-party, runtime | Google Fonts | OFL-1.1 — notice in `THIRD_PARTY_NOTICES.md` |
| IBM Plex Mono | Third-party, local-only | CSS `font-family` fallback | OFL-1.1 — notice recorded, not bundled |
| D3.js | Third-party, runtime | jsDelivr | ISC |
| topojson-client | Third-party, runtime | jsDelivr | ISC |
| world-atlas data | Third-party, runtime | jsDelivr | Public domain (Natural Earth) |

## Licensing Summary

- **MIT-ready:** all original source, documentation and original artwork.
- **Noticed:** Manrope, IBM Plex Mono (OFL-1.1), D3.js and topojson-client
  (ISC), world-atlas (public domain). Full texts in `licenses/` and notices in
  `THIRD_PARTY_NOTICES.md`.
- **Excluded pending confirmation:** `branding/showcase/geniq-showcase.png`.

## Distribution Requirements

Before public release:

- Confirm the legal copyright holder for the MIT license line. This is the one
  item that cannot be resolved by engineering; it must come from the owner.
- Decide the disposition of `branding/showcase/geniq-showcase.png`
  (replace with an original SVG or exclude it from the public package).
- Keep `licenses/` and `THIRD_PARTY_NOTICES.md` shipped with any build that
  includes or references the third-party resources above.

No third-party permission is implied by the MIT license except for the
first-party material listed as MIT-ready.
