# Security Policy

## Project Status

Vectrix is a public repository in Alpha development.

No production support or security maintenance
guarantee is established before a stable release.

## Reporting Vulnerabilities

Do not disclose sensitive vulnerability details
in public GitHub issues.

GitHub private vulnerability reporting is the intended channel, but it is
currently disabled on this repository. Until the maintainer enables it, do not
open a public issue with exploit details: contact the maintainer through the
GitHub profile linked on the repository and ask for a private channel. Enabling
private vulnerability reporting and publishing a dedicated security contact are
tracked in ROADMAP.md.

Never include credentials or private customer data.

## Supported Versions

Only the current `main` branch is reviewed. Tagged snapshots (`v0.1.0`,
`v0.1.1`) are Alpha engineering releases and receive no security backports.

## Security Principles

- No embedded secrets or access tokens.
- No unauthorized external integrations.
- Explicit dependency declarations.
- Safe component export paths.
- No silent overwriting of existing projects.
- Isolated previews where practical.

## Scope

Vectrix provides illustrative interface implementations,
not operational financial or healthcare services.

Static validation alone does not establish security.
