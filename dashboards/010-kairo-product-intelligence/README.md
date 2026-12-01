# Dashboard 010 · Kairo Product Intelligence

V1 · Ember Signal Motion Edition. Visual approval: 2026-12-01.

## Run
Open `index.html` in a modern browser, or serve this directory with `python -m http.server 8000`. No build step or external JavaScript dependencies. Manrope loads from Google Fonts with Arial fallback.

## Features
- Responsive graphite and ember bento layout, inline SVG icons, reactive surface lighting and animated KPIs.
- Smooth Bézier trend chart with comparison line, keyboard/pointer tooltips and daily/weekly/monthly grouping.
- 36 interactive retention cohort cells, activation funnel, interactive traffic donut and 26-segment product health gauge.
- Canvas 2D orbit animation with pause control, device pixel ratio cap and reduced-motion support.
- Simulated live activity updated every 4.5 seconds when visible and motion is enabled; country distribution and AI signal cards.
- Segment, platform, plan, region and 7/15/30-day filters; command search (Ctrl/Cmd+K), local report preview, CSV export and animation replay.

## Limitations
All data is synthetic. Filters use proportional example weights; retention, country shares, product health and comparison indicators are illustrative, not reconciled production metrics. Monthly grouping uses a capped sample bucket to retain multiple points. AI signals and question responses are predefined; no external analytics or AI service is connected. Sharing and segment creation are local previews. The approved source was transcribed into compact standalone files, with no intentional design changes. Browser regression, accessibility audit and pixel-equivalence testing remain pending.
