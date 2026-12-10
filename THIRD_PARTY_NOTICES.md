# THIRD-PARTY NOTICES

This file records the third-party resources referenced by Vectrix, their
license, and the required notices. It complements `LICENSE` (first-party MIT)
and `ATTRIBUTIONS.md` (inventory and review status).

No third-party asset is redistributed inside the source repository. Fonts and
scripts are requested at runtime from their public CDNs. The notices below are
included so redistributed builds remain compliant.

---

## Manrope

- **Kind:** variable sans-serif font, loaded from Google Fonts.
- **Used for:** the primary interface typeface across components, dashboards,
  Explorer and Documentation Center.
- **License:** SIL Open Font License, Version 1.1.
- **Copyright:** Copyright 2018 The Manrope Project Authors
  (https://github.com/googlefonts/manrope).
- **Full text:** `licenses/Manrope-OFL.txt`.

OFL requirement (retained here): the font may be used and redistributed, but
must not be sold on its own, and any derivative font must not use the
`Manrope` Reserved Font Name without permission. The full license text must
accompany any redistribution of the font files.

## IBM Plex Mono

- **Kind:** monospace font, loaded from Google Fonts.
- **Used for:** monospace accents in components (e.g. `014-*` typography
  declarations), the `011-*` components and the brand token file.
- **License:** SIL Open Font License, Version 1.1.
- **Copyright:** Copyright © 2017 IBM Corp. with Reserved Font Name "Plex".
- **Full text:** `licenses/IBM-Plex-Mono-OFL.txt`.
- **Note:** this font **is** requested over the network through Google Fonts
  `@import` rules in component stylesheets, with `Consolas`/`monospace` as the
  fallback while it loads. No font binary is redistributed inside the
  repository.

## Inter

- **Kind:** sans-serif font, loaded from Google Fonts.
- **Used for:** the `011-*` registry components, which declare
  `family=Inter` in their stylesheets.
- **License:** SIL Open Font License, Version 1.1.
- **Copyright:** Copyright 2016 The Inter Project Authors
  (https://github.com/rsms/inter).
- **Redistribution:** requested at runtime from Google Fonts; no font binary is
  redistributed inside the repository. A dedicated OFL text is not yet stored
  in `licenses/`; add it before shipping a build that bundles the font files.

## Inline SVG icon set

- **Kind:** original minimal line icons authored for Vectrix.
- **Location:** `icons` map in `apps/explorer/script.js` and equivalent maps
  inside individual component scripts, injected through `data-icon`
  attributes. All use a `24×24` viewBox, `stroke="currentColor"` geometry.
- **License:** first-party, covered by the project MIT license.
- **Basis for this classification:** the icons are hand-authored path
  geometry that does not include third-party license headers or attribution
  metadata; no Lucide/Feather/Heroicons package or license file is present in
  the repository. The icon set is therefore treated as original.
- **Action if this classification is ever challenged:** replace the `icons`
  maps with a clearly licensed set and update this notice. No external icon
  dependency is currently imported or bundled.

## D3.js

- **Kind:** data-visualization library, loaded from jsDelivr.
- **Used by:** `006-quantix-spatial-intelligence` dashboard and the
  `006-geographic-supplier-map`, `006-map-marker-tooltip`,
  `006-map-zoom-controls` components.
- **License:** ISC.
- **Copyright:** Copyright 2010-2023 Mike Bostock.
- **Redistribution:** loaded at runtime only; not bundled.

## topojson-client

- **Kind:** TopoJSON conversion client, loaded from jsDelivr.
- **Used by:** the same map components listed above.
- **License:** ISC.
- **Copyright:** Copyright 2012-2019 Michael Bostock.
- **Redistribution:** loaded at runtime only; not bundled.

## world-atlas data (`countries-110m.json`)

- **Kind:** geographic boundary data, fetched from jsDelivr.
- **License:** derived from Natural Earth data, which is in the public domain.
- **Redistribution:** fetched at runtime only; not bundled.

---

## Non-code visual assets

### `branding/showcase/geniq-showcase.png`

- **Kind:** edited design reference image (PNG, 1448×1086, 1,602,908 bytes).
- **Status:** redistribution rights unconfirmed. **Excluded from public
  distribution pending confirmation.** The file is still tracked in the
  repository and reachable in Git history (added in `21b3eb5`).
- **README usage:** the image is **no longer referenced by README.md**. It is
  not displayed in any public documentation page.
- **Packaging:** `branding/` is outside the distribution `ALLOWED_ROOTS`, so no
  package includes it. This does not remove it from the public repository or
  its history.
- **Recommended resolution:** obtain redistribution permission from the
  rights holder, or purge the file from history during an owner-approved
  history rewrite. Until one of those happens, the rights status stays open.
  See ATTRIBUTIONS.md for the history-removal notes.
