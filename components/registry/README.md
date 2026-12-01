# UI Component Lab / Registry V1

Source baseline: b2044b955a9fb8a71fe871374f586d1b9567f0cc. All original dashboards and pre-existing components are preserved. New packages live exclusively under components/registry/.

Each package has index.html, styles.css, script.js, component.json and README.md. Manifest contract: component.schema.json (JSON Schema Draft 2020-12). registry.json indexes only actual extracted packages, not discovery candidates. IDs are stable; distinguish package version from dashboard version. Every entry points to its original selector, functions and commit. Record adapters and deviations in the package README.

## Isolation
Serve static files via HTTP. The future gallery must load previews on demand in separate iframes with sandbox="allow-scripts" and without allow-same-origin; never inject source into the gallery DOM. Restrict preview paths to the registry's trusted local packages. Each frame owns its DOM, CSS, SVG IDs, state, listeners and observers. Destroying the frame disposes its runtime. Optional Google Fonts may fall back to local fonts. No external JS for Dashboard 001.

## Quality gate
Check desktop 1200px, mobile 390px and compact 320px; keyboard, reduced motion, console errors, interaction states, accessibility and visual comparison against the original. Independent preview compositions may adapt layout without changing original card styling. The extracted status does not imply browser validation or approval. Promote only after evidence. All demo data is synthetic.

## Publication
Add new packages and update registry.json only. Never overwrite original dashboard sources. Verify commit diff before updating main and confirm branch head after each commit. No force push.
