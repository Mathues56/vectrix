# Dashboard 024 — Kalium Vitals Signal Matrix

A responsive health-signal dashboard concept adapted from the supplied React SignalMatrixBoard component for the native VECTRIX runtime.

## Preview

Open index.html directly, or serve the repository root:

    python -m http.server 8000 --bind 127.0.0.1

Then visit:

    http://127.0.0.1:8000/dashboards/024-kalium-vitals-signal-matrix/

## Views

| View | Content |
| --- | --- |
| Overview | Member summary, dot-matrix readings, resting pulse, HRV, wearable concept, recovery curve and longitudinal measurements |
| Blood panel | Panel summary, hs-CRP trend and six reference-range rows |
| Recovery | Sleep summary, readiness ring, seven-night sleep-stage chart, focus metric and follow-up placeholder |

## Interactions

- Switch between the three views with mouse, touch or keyboard arrow keys.
- Add a reading to the local example dataset through the dialog. The value stays in page memory and is not persisted.
- Select a report file to display its filename locally. The file is not uploaded, parsed or transmitted.
- Trigger a clearly labelled simulated wearable sync. No device or provider is connected.
- Respect prefers-reduced-motion; video backgrounds are not loaded when reduced motion is enabled.
- Follow-up booking remains disabled until a real destination is supplied.

## VECTRIX integration decision

The VECTRIX repository is a native HTML/CSS/JavaScript library. The root project does not contain a React application, TypeScript compiler, Tailwind setup, shadcn configuration, package.json, or the @/ import alias. Its existing dashboard contract is:

    dashboards/<id>-<name>/
    |-- index.html
    |-- styles.css
    |-- script.js
    |-- README.md

For that reason, this dashboard is implemented in the existing native contract. It does not add React, Tailwind, TypeScript, shadcn, Framer Motion, Lucide, or Fontsource dependencies to the VECTRIX core.

### How the supplied React dependencies map to this implementation

| Supplied dependency / API | Native implementation |
| --- | --- |
| React useState | Small page-local state for the selected view and added readings |
| useRef + useInView | IntersectionObserver |
| useReducedMotion | matchMedia for the reduced-motion preference |
| Framer Motion | CSS keyframes and transitions |
| lucide-react | Small inline SVG icons |
| Dot-number component | Accessible DOM dot grid generated from a 5 × 7 glyph map |
| Fontsource packages | Figtree, Hanken Grotesk and Instrument Serif stylesheet with system fallbacks |

### If this component is consumed by a separate React app

Do not run shadcn setup at the VECTRIX repository root. In the consuming React application, initialize shadcn there and configure the @/components alias to point at that application's components directory. The expected location for a React shadcn component is components/ui/signal-matrix-board.tsx; components/ui is useful because it gives shadcn a stable, predictable location for shared primitives and lets imports from @/components/ui resolve consistently.

The React source supplied in the request expects these packages:

    npm install framer-motion lucide-react
    npm install @fontsource/figtree @fontsource/hanken-grotesk @fontsource/instrument-serif

The VECTRIX-native implementation in this folder does not import those packages. No root-level components.json, tsconfig.json, Tailwind config, or package manifest was created.

## Data, assets and safety boundaries

- All member details, totals, biomarker values, sleep metrics, readiness values and chart points are fictional interface-demo data.
- This is not a clinical product, medical record, diagnostic system or training recommendation.
- The original supplied video URLs are retained as optional decorative backgrounds. The cards have CSS gradient fallbacks.
- Embedded raster poster/image payloads from the React source were not copied into this native port; the equivalent areas use native CSS/SVG treatments to keep the repository lighter.
- External video asset redistribution terms have not been independently verified. Review those terms before any public package or production distribution.
- No analytics provider, wearable, storage service, booking provider, upload endpoint or health-data integration is connected.

## Validation status

- Source structure and manifest/catalog paths: reviewed.
- Desktop/mobile layout rules: implemented at wide, tablet and narrow breakpoints.
- Keyboard view navigation: implemented.
- Reduced-motion handling: implemented.
- Local add-reading interaction: implemented.
- File selection: local filename only; no upload.
- Wearable sync: simulation only.
- Browser visual QA, browser interaction QA, screenshot comparison and VECTRIX Quality Gate: pending.
- Visual approval and promotion to main: pending.

This folder is deliberately self-contained. No existing dashboard, Registry component, CLI, distribution engine, Quality Gate, workflow, licensing file or main-branch file was changed.
