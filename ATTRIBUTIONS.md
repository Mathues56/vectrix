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
| Geniq showcase PNG | Edited reference | `branding/showcase/geniq-showcase.png` (removed from tree) | rights unconfirmed — removed from current tree; **still in Git history** |
| Manrope font | Third-party, runtime | Google Fonts | OFL-1.1 — notice in `THIRD_PARTY_NOTICES.md` |
| IBM Plex Mono | Third-party, runtime | Google Fonts | OFL-1.1 — notice in `THIRD_PARTY_NOTICES.md` |
| Inter | Third-party, runtime | Google Fonts | OFL-1.1 — notice in `THIRD_PARTY_NOTICES.md` |
| D3.js | Third-party, runtime | jsDelivr | ISC |
| topojson-client | Third-party, runtime | jsDelivr | ISC |
| world-atlas data | Third-party, runtime | jsDelivr | Public domain (Natural Earth) |

## Licensing Summary

- **MIT-ready (subject to holder confirmation):** original source,
  documentation and original artwork.
- **Noticed:** Manrope, IBM Plex Mono and Inter (OFL-1.1); D3.js and
  topojson-client (ISC); world-atlas (public domain). Full texts in
  `licenses/` and notices in `THIRD_PARTY_NOTICES.md`.
- **Removed pending confirmation:** `branding/showcase/geniq-showcase.png`
  was deleted from the current tree; it is still present in Git history.

## Open Items Requiring Owner Decision

| Item | Why it cannot be resolved by engineering | Current handling |
| :--- | :--- | :--- |
| Copyright holder for the MIT notice | Requires an affirmative ownership/identity statement from the owner, including any legal-representation question. | LICENSE keeps the collective `Vectrix Contributors` label and states that licensing is incomplete. |
| `branding/showcase/geniq-showcase.png` rights | The origin and redistribution terms are unknown. | Deleted from the current tree; still reachable in Git history (see below). |
| Provenance of specific dashboards/components | Some implementations are labelled as adapted from supplied React/design references. Original authorship of every one of the 466 registry entries has not been independently verified. | Treated as first-party only where the repository history and structure support it; this document does not assert blanket originality. |
| Public community contacts | No dedicated conduct/security contact is published. | CODE_OF_CONDUCT.md and SECURITY.md say the channel is pending. |

## Git History Note — `geniq-showcase.png`

The PNG was added in commit `21b3eb5` (`docs(showcase): feature Geniq
healthcare interface`, 2026-12-01). It has been deleted from the current tree,
but it remains present in the public history of `main` and of every branch that
descends from it, so anyone can still retrieve it from an old commit.

Removing it from the current tree does **not** remove it from history. A real
public-source resolution requires either confirmed redistribution permission or
a history rewrite, which is a destructive operation reserved for the owner and
must not be done by an agent without explicit authorization (it would change
every affected commit SHA and require coordinated branch updates and
force-pushes). See the security/readiness report for the proposed procedure.

## Distribution Requirements

Before a stable public release:

- Confirm the legal copyright holder for the MIT license line. This is the one
  item that cannot be resolved by engineering; it must come from the owner.
- Decide the disposition of `branding/showcase/geniq-showcase.png`: obtain
  permission, or purge it from history when a rewrite is approved (the file is
  already deleted from the current tree).
- Keep `licenses/` and `THIRD_PARTY_NOTICES.md` shipped with any build that
  includes or references the third-party resources above.

No third-party permission is implied by the MIT license except for the
first-party material listed as MIT-ready.
