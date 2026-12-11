# Vectrix Documentation

Vectrix is a library of native HTML, CSS and JavaScript dashboards and component previews. These specifications describe intended design and quality standards; registry membership alone does not certify a component for production.

## Specifications

- [Component contract](specifications/component-contract.md): required files, metadata, interaction and accessibility expectations
- [Visual engineering](specifications/visual-engineering.md): responsive design, rendering and validation conventions
- [Registry architecture](architecture/registry-engine.md): identity, source tracking and integrity rules
- [Licensing policy](governance/licensing-policy.md): how the 466 components are classified for authorship and redistribution
- [Licensing review (2026-12-11)](audits/2026-12-11-licensing-authorship-review.md): audit of every registered component

## Explorer

The interactive catalog lives at [apps/explorer](../apps/explorer/index.html). Run a local HTTP server from the repository root to browse it, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/apps/explorer/`. Opening the Explorer directly as `file://` may prevent catalog fetching.

## Validation

The repository's [Quality Gate](../.github/workflows/quality.yml) performs registry-integrity checks, developer CLI smoke tests, Explorer JavaScript syntax checking, documentation link validation and catalog regeneration checks.

Run the documentation validator from the repository root:

```bash
python scripts/validate_docs.py
```

Components extracted from dashboards may still include full dashboard runtime dependencies. Dedicated browser, accessibility, responsive and visual-parity tests remain separate review requirements.
