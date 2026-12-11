# Changelog

All notable project changes will be documented here.

## Unreleased

### Added

- Licensing and authorship audit of all 466 registry components
  (`scripts/audit_licensing.py`, `reports/audits/licensing-authorship.json`).
- Per-component `licensing` records in every `component.json`, applied by
  `scripts/apply_licensing_manifests.py` with a drift check.
- Component licensing policy (`docs/governance/licensing-policy.md`).
- Regression tests binding audit, manifests and the export gate
  (`tests/audit/test_licensing.py`, `tests/cli/test_export_policy.py`).

- Initial component registry with 466 registered entries.
- Dashboard library containing 23 visual systems.
- Travel Amber Edition component collection.
- Vectrix visual identity.
- Architecture and component specifications.
- Component Explorer with live previews.
- Local Developer CLI v0.1.0.
- Embedded runtime resolution in `vectrix_cli`.
- MIT license scope statement (`LICENSE`).
- Standalone distribution validation suite using fictitious resources
  (`tests/distribution/test_standalone.py`).
- Distribution CI workflow across Windows, Ubuntu and macOS on Python
  3.10, 3.12 and 3.13.

### Changed

- The 466 components are no longer classified as blanket "unknown license".
  The audit separates 459 first-party components, 3 first-party components
  with declared third-party dependencies (the `006-*` map components) and 4
  components with unresolved third-party material (the `020-*` brand-mark
  components), which stay blocked.
- The CLI export gate now uses a shared `export_decision` policy: first-party
  and first-party-with-dependencies records export; unresolved or unverified
  records stay blocked with a reason.
- Public readiness test now asserts the confirmed copyright holder (Matheus
  Soares) and the third-party scope exclusion, matching the current `LICENSE`.

- Public readiness pass: documentation now states that the repository is
  public and Alpha, and separates repository visibility from a stable release.
- Removed the unverified raster showcase reference (`geniq-showcase.png`) from
  the tree and from README rendering; no unconfirmed asset is displayed.
- Roadmap and governance no longer describe the repository as private.
- Released tags `v0.1.0` and `v0.1.1` are documented as Alpha engineering
  snapshots, not production releases.
- Geniq anatomical viewer components now ship the original
  `geniq-brain.svg` inside each component directory, so the registry
  validates with zero warnings and each viewer is self-contained.
- `vectrix info` tolerates runtimes that omit `dashboards/` or
  `collections/`, which fixes offline embedded execution.
- `.gitignore` separates generated reports and build artifacts from
  committed source.
- `pyproject.toml` declares the MIT license and Python classifiers.

### Under Development

- Source Code Studio browser validation.
- Documentation Center browser validation.
- Export portability improvements.
- Replacing or licensing the four `020-*` brand-mark components, then clearing
  them for distribution.
- Open-source governance contacts (enforcement and security channels).

### Known Issues

- Component browser and visual-parity validation remains pending.
- Four `020-*` components embed redrawn third-party brand marks and remain
  blocked from export and bundling until those marks are replaced or cleared.
- Standalone wheel assembly remains blocked pending security and licensing
  approval.

No stable public release has been published; `v0.1.0` and `v0.1.1` are Alpha
snapshots.
