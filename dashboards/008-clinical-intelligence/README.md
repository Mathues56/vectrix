# Dashboard 008 · Clinical Intelligence

V2 · Emerald Spatial Motion Edition. Visual approval: 2026-12-01.

## Run
Open `index.html` in a modern browser, or serve this directory using a local HTTP server. No external JavaScript dependencies. Manrope is loaded from Google Fonts with a local fallback.

## Features
- Responsive double sidebar and mobile bottom navigation.
- Four animated KPIs, smooth Bézier sparklines, conversion bars with emerald gradients and moving reflections.
- Interactive consultation mix, procedural revenue table, six-sector SVG funnel with layered lighting and breathing animation.
- Period filters, procedure/counselor grouping, keyboard-accessible charts, Ctrl+K search, local dialogs, CSV export and report-sharing preview.
- Pointer-reactive surfaces, background-free SVG icons, reduced-motion support and CSS animation suspension when the document is hidden.

## Consolidation
V1 HTML and behavior were transcribed into standalone files with V2 CSS rules merged into the foundation. V2 funnel lighting is generated directly in the main funnel renderer rather than through a post-render MutationObserver, preserving the lighting during filter changes without duplicate SVG nodes. The footer identifies V2.

## Limitations
All information is synthetic. Periods use proportional samples; 76% overall is a fixed illustrative benchmark, not a computed aggregate. Secondary modules and sharing are local previews. No real clinical records or external clinical systems are connected. This is not a clinical decision tool. Independent browser regression and pixel-equivalence testing have not been performed.
