# Contributing to Vectrix

Thank you for contributing to Vectrix.

## Engineering Principles

- Preserve existing component implementations.
- Prefer native web technologies.
- Document dependencies and component origins.
- Maintain responsive and accessible interfaces.
- Avoid unnecessary dependencies.
- Submit only material you have permission to distribute.

## Development Workflow

1. Create a dedicated development branch.
2. Implement a focused change.
3. Run the available static quality checks.
4. Document the implementation and limitations.
5. Submit a pull request.

## Component Requirements

Each registered component should include:

- index.html
- styles.css
- script.js
- component.json
- README.md

Component identifiers must remain unique.

## Visual Assets

Reference images are not functional component assets.

Prefer original SVG, CSS and Canvas implementations.

Third-party assets require compatible licensing and
documented attribution.

## Commit Convention

Use descriptive commit messages:

    feat(component): add interaction system
    fix(registry): correct component metadata
    docs(cli): improve usage instructions

## Review

Registration does not imply production approval.

Maintainers review source integrity, dependencies,
visual quality and distribution rights independently.
