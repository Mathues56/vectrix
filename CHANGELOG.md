# Changelog

All notable project changes will be documented here.

## Unreleased

### Added

- Initial component registry with 416 registered entries.
- Dashboard library containing 20 visual systems.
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
- Open-source governance contacts.

### Known Issues

- Component browser and visual-parity validation remains pending.
- The distribution rights of third-party runtime assets remain under
  review.
- Standalone wheel assembly remains blocked pending security and license
  approval.

No stable public release has been published.
