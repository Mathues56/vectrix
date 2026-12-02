# Hyper Charts V2 · VECTRIX

Approved in the conversation on 2026-12-02. This is a **standalone gallery** of five interactive chart components recreated from the approved HTML/CSS/JS V2 implementation. The collection was committed to an isolated branch.

## Components

| ID | Component | Interactions |
| --- | --- | --- |
| HC / 001 | Spectrum Heatmap | 11 × 24 activity cells, weekly/monthly/yearly filters, period stepper, detail inspection |
| HC / 002 | Chromatic Bars | Revenue/growth switch, ten bar intervals, hover, click |
| HC / 003 | Flowline Report | Five SVG series, visibility toggles, point details |
| HC / 004 | Dot Matrix Income | Three cities, 324 dots, intensity detail |
| HC / 005 | Orbit Analytics | Petals/polygon/waves, comparative radial SVG, point inspection |

## Preview

The folder contains `index.html`, `styles.css`, and `script.js`. Serve these assets from the same directory:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8000/collections/hyper-charts-v2/`.

## Design and behavior

Dark and light chart cards, responsive single-column mobile layout, hover/focus tooltips, central detail modal, theme switch, reduced-motion support, deterministic local sample data, refresh and per-component/all-component CSV export. Fonts use Google Fonts with system fallbacks.

## Scope / pending

- All data are illustrative. No real analytics or financial provider is connected.
- The implementation is a GitHub reconstruction from the approved conversation code, not a direct export of the user's CodePen.
- No files outside this collection were modified.
- Component extraction into independent Registry entries, visual regression, browser tests, CI/Quality Gate, and merging into main are **pending**, by request.
