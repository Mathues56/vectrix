# Vectrix Component Specification

Specification: VX-COMP-001
Version: 1.0.0-draft

## Identity

Every registered component must have:

- Unique identifier
- Human-readable name
- Version
- Category
- Component type

## Source

The original dashboard or collection must be identifiable.

Source selectors and extraction adaptations should be
documented when applicable.

## Implementation

Each component should provide:

- HTML structure
- CSS implementation
- JavaScript behavior when required
- Component manifest
- Usage documentation
- A `licensing` record in the manifest (status, license, redistribution flag,
  copyright, provenance evidence), maintained by `scripts/audit_licensing.py`
  and `scripts/apply_licensing_manifests.py`. See
  `docs/governance/licensing-policy.md`.

## Dependencies

All external libraries, fonts, assets and required
browser APIs should be declared.

## Interaction

Interactive components should document:

- Default state
- Hover state
- Focus state
- Active state
- Disabled state
- Loading state, when applicable
- Empty state, when applicable
- Error state, when applicable

Not every state applies to every component.

## Accessibility

Components should support:

- Semantic HTML
- Accessible names
- Keyboard navigation
- Visible focus
- Appropriate contrast
- Reduced-motion preferences

## Responsive Behavior

Recommended validation viewports:

- Mobile: 390px
- Tablet: 768px
- Desktop: 1440px

These viewports are proposed test targets, not
evidence of completed validation.

## Motion

Animations should be purposeful, interruptible where
appropriate and compatible with reduced motion.

## Validation

The following checks must be tracked separately:

- Static source review
- Browser testing
- Responsive testing
- Interaction testing
- Accessibility review
- Visual parity review
- Final approval

## Approval Policy

A component cannot be described as production-ready
solely because it exists in the registry.
