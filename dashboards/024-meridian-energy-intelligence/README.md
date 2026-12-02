# Dashboard 024 — Meridian Energy Intelligence

## Status
User approved the V2 design direction in chat on 2026-12-02.

This branch contains a **source reconstruction** of the V2 chat implementation. The CodePen link visible in screenshots currently resolves to an unrelated telephone-plan simulator, so byte-for-byte equivalence with the user's tested CodePen is **not verified**. Do not label the browser preview as certified.

## Files
- `index.html` — standalone markup with relative CSS/JS references
- `styles.css` — original responsive desktop/mobile styling and dark theme
- `script.js` — SVG chart renderers, synchronized filters, arbitrage/pricing/stocks, interactive map markers, simulated CSV import/export

## Run
From repository root:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/dashboards/024-meridian-energy-intelligence/`.

## Boundaries
- All market prices, spreads, inventory levels, and observations are **fictional demo data**.
- No trading execution, real orders, accounts, payments, or live market feed.
- Leaflet 1.9.4 is loaded from jsDelivr; the geographic basemap uses OpenStreetMap tiles. Network access is required.
- Cartographic city markers are illustrative regional locations, not terminal or vessel positions.
- External dependencies and tile usage need licensing/attribution and operational review before distribution.
- Do not remove or overwrite existing dashboards.
- Component extraction and registry publication are **not performed** in this commit.
- Browser visual checks, syntax verification, and repository Quality Gate are **pending**.
