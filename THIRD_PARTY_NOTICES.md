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

- **Kind:** monospace font referenced by component typography.
- **Used for:** monospace accents in components (e.g. `014-*` typography
  declarations) and the brand token file.
- **License:** SIL Open Font License, Version 1.1.
- **Copyright:** Copyright © 2017 IBM Corp. with Reserved Font Name "Plex".
- **Full text:** `licenses/IBM-Plex-Mono-OFL.txt`.
- **Note:** This font is only declared in CSS `font-family` lists with a
  local fallback (`Consolas`, `monospace`). It is not loaded over the network;
  if a host machine has it installed it is used, otherwise the fallback
  applies. No font binary is redistributed by Vectrix.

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

- **Kind:** edited design reference image (PNG, 1448×1086).
- **Status:** redistribution rights unconfirmed. **Excluded from public
  distribution pending confirmation.** The file remains in the repository for
  development continuity.
- **README usage:** displayed as an illustrative reference, explicitly labeled
  "Edited design reference. Not a runtime screenshot."
- **Recommended resolution:** replace the README reference with an original
  Vectrix SVG illustration, or remove the image from the public package while
  keeping the source file. No replacement is fabricated here because the
  rights status determines the appropriate action.
