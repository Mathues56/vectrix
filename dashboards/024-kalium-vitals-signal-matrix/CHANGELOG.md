# Changelog — Dashboard 024

## 2026-12-10 — Initial isolated implementation

- Added Kalium Vitals Signal Matrix as dashboard 024.
- Implemented Overview, Blood panel and Recovery views in native HTML/CSS/JavaScript.
- Recreated dot-matrix metric rendering, reference-range tracks, SVG curves, orbit visualization and sleep-stage bars.
- Added responsive breakpoints, keyboard-operable view tabs and reduced-motion handling.
- Added local-only reading entry and local file selection feedback.
- Labeled wearable sync as a simulation and left booking disabled without a destination.
- Removed external video assets; affected cards use native CSS gradient backgrounds and SVG visuals.
- Removed dead video helpers (`videoBed`, the empty `VIDEO` map and the
  `<video>` playback loop) left behind when the external assets were dropped.

## 2026-12-10 — Browser regression fix and test coverage

- Fixed a startup crash: the upload control listeners were bound with
  `getElementById` before `#board-grid` was first rendered, so the overview
  never appeared and every later listener failed. The listeners now delegate
  from the persistent board element.
- Exposed `#board-grid` as a `role="tabpanel"` and kept `aria-labelledby` in
  sync with the active view tab.
- Added `tests/dashboard/`: static contract tests plus real headless-Chrome
  checks at 1440px and 390px covering render, console errors, horizontal
  overflow, keyboard tab navigation, view switching, the reading dialog, local
  file selection and the simulated wearable sync.
- Browser QA, external asset-rights review, visual approval and merge remain
  pending.
