# Vectrix Governance

## Project Purpose

Vectrix develops reusable interfaces, interactive
visual systems and native web engineering tools.

## Maintainer Responsibilities

- Preserve repository integrity.
- Review proposed changes.
- Maintain clear documentation.
- Track validation status.
- Review source ownership and distribution rights.
- Coordinate releases.

## Decision Process

Technical decisions should be documented through
issues, pull requests or architecture specifications.

Breaking changes require explicit review.

## Release Policy

Public releases require documented evidence of:

- Source integrity (static quality gate passing)
- Dependency review
- Security review
- Licensing and attribution approval
- Confirmed copyright holder for the MIT license line

Registration is not equivalent to production approval.

## Validation Tiers

- **Static validation** — automated: registry integrity, manifest
  shape, HTML identifiers, local resource references, JavaScript
  syntax. This is the current quality gate.
- **Browser validation** — manual: layout, interaction, responsiveness.
- **Accessibility review** — manual: semantics, focus order, contrast.
- **Visual review** — manual: fidelity and intent.

Only static validation is automated. Unmarked validation states in
component manifests are honest indicators of manual work still pending.

## Project Status

The repository is public. Vectrix is in Alpha: the source is available for
reading, cloning and local use, while public-release requirements are still
being established. A public repository is not the same as a stable release, and
registration is not production approval.
