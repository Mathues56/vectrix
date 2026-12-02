# Dashboard 025 — NEXORA Learning Intelligence

## Status
Approved by the user in conversation on December 2, 2026. Published to an isolated feature branch without modifying `main`.

The HTML, CSS and JavaScript in this folder are a reconstructed standalone implementation of the approved V1 from the conversation. The source was not exported directly from the CodePen environment. Browser rendering and exact pixel equivalence remain **unverified**.

## Files
- `index.html`: responsive dashboard markup
- `styles.css`: dark-first UI with optional light mode, desktop and mobile layouts
- `script.js`: Canvas aurora, course cards and progress, learner list, 14-day calendar view, tabs, reports, CSV export, widget controls and detail drawer

## Preview
Run from the repository root with a local static server:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/dashboards/025-nexora-learning-intelligence/`.

## Scope
- Data is fictional and for a local learning analytics demonstration only.
- Changes to lessons, tasks and widgets are in-memory demo state and reset on reload.
- No API calls, authentication, LMS connection, or real employee records.
- Font loading uses Google Fonts; the visuals gracefully fall back to local sans-serif fonts.
- Do not change other dashboards or infrastructure systems.
- Registry changes and component extraction are postponed until the final VECTRIX library consolidation.
- Browser testing, screenshot comparison and Quality Gate are pending.
