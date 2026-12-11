# Changelog

All notable project changes will be documented here.

## Unreleased

### Added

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

- Public readiness pass: documentation now states that the repository is
  public and Alpha, and separates repository visibility from a stable release.
- Removed the unverified raster showcase reference (`geniq-showcase.png`) from
  the tree and from README rendering; no unconfirmed asset is displayed.
- Roadmap and governance no longer describe the repository as private.
- Copyright holder confirmed as **Matheus Soares** and recorded in `LICENSE`,
  `ATTRIBUTIONS.md` and the README. This fixes the notice identity only; it
  does not establish authorship or licensing of individual components.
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
- Third-party attribution review (fonts, icons, map data).
- Per-component provenance and licensing review (all registry entries remain
  export-blocked until verified).
- Open-source governance contacts (enforcement and security channels).

### Known Issues

- Component browser and visual-parity validation remains pending.
- The distribution rights of one edited raster reference
  (`branding/showcase/geniq-showcase.png`) remain unconfirmed; the file is
  excluded from every package but still present in Git history.
- Standalone wheel assembly remains blocked pending security and license
  approval.

No stable public release has been published; `v0.1.0` and `v0.1.1` are Alpha
snapshots.
