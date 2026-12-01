<div align="center">

<img src="./branding/banners/github-banner.svg" width="100%" alt="Vectrix Interface Engineering">

<h2>Interfaces, engineered.</h2>

<p>
A collection of reusable interfaces, interactive dashboards,
visual systems and purposeful motion.
</p>

<p>
<a href="#showcase">Showcase</a> &nbsp; / &nbsp;
<a href="#registry">Registry</a> &nbsp; / &nbsp;
<a href="#explorer">Explorer</a> &nbsp; / &nbsp;
<a href="#quick-start">Quick Start</a> &nbsp; / &nbsp;
<a href="./ARCHITECTURE.md">Architecture</a>
</p>

<br>

<img src="https://img.shields.io/badge/Components-416-BAFC66?style=flat-square&labelColor=111111" alt="416 registered components">
<img src="https://img.shields.io/badge/Dashboards-20-BAFC66?style=flat-square&labelColor=111111" alt="20 dashboards">
<img src="https://img.shields.io/badge/Status-Development-222222?style=flat-square" alt="Development status">

</div>

---


## Featured Dashboard

<div align="center">
  <img src="./branding/showcase/geniq-showcase.png"
       width="100%"
       alt="Geniq Healthcare Interface Showcase">
</div>

### Geniq Health Intelligence

Healthcare interface concept featuring anatomical visualization,
interactive charts, vital metrics and modular interface systems.

Edited design reference. Not a runtime screenshot.

[Explore dashboard implementation](./dashboards/016-geniq-health-intelligence/)

## Showcase

Visual precision meets native web engineering.

<table>
<tr>
<td width="50%" valign="top">

<img src="./branding/showcase/portfolio-analytics.svg" width="100%" alt="Portfolio analytics illustration">

<strong>Portfolio Analytics</strong>

Financial visualization and data composition.

</td>
<td width="50%" valign="top">

<img src="./branding/showcase/revenue-intelligence.svg" width="100%" alt="Revenue intelligence illustration">

<strong>Revenue Intelligence</strong>

Revenue distribution and visual hierarchy.

</td>
</tr>
</table>

These original SVG illustrations demonstrate the visual direction
of Vectrix. They are not screenshots or verified runtime previews.

## What is Vectrix?

Vectrix is an interface engineering library built around native
web technologies.

It organizes complete visual systems into reusable components,
preserving their structure, styling and interaction logic where
possible.

| System | Description |
| :--- | :--- |
| Component Registry | 416 registered interface components |
| Dashboard Library | 20 complete visual systems |
| Collections | Independent groups of related components |
| Component Explorer | Search, filters and live previews |
| Motion | Native transitions and microinteractions |

## Registry

The registry provides structured component identities,
source implementations, origins and validation metadata.

<a href="./components/registry/">Browse the component registry</a>

Each component follows a source-oriented structure:

    component/
    |-- index.html
    |-- styles.css
    |-- script.js
    |-- component.json
    |-- README.md

## Explorer

Explore the library through a dedicated interface.

- Search by name, identifier or category.
- Filter and sort components.
- Open live component previews.
- Inspect desktop and mobile widths.
- View and copy HTML, CSS and JavaScript.
- Switch between light and dark themes.

The Explorer is implemented using native HTML, CSS
and JavaScript.

## Quick Start

Repository access is required during private development.

Clone the repository:

    git clone https://github.com/Mathues56/vectrix.git
    cd vectrix

Generate the catalog:

    python scripts/build_catalog.py

Start the local server:

    python -m http.server 8000 --bind 127.0.0.1

Open the Component Explorer:

    http://localhost:8000/apps/explorer/

No additional frontend framework is required.

## Architecture

    vectrix/
    |-- apps/
    |   |-- explorer/
    |-- branding/
    |-- components/
    |   |-- registry/
    |-- dashboards/
    |-- collections/
    |-- docs/
    |-- scripts/

[Read the architecture specification](./ARCHITECTURE.md)

## Engineering Principles

- Visual precision over decoration.
- Component independence.
- Purposeful motion.
- Explicit dependencies.
- Responsive interfaces.
- Native web engineering.
- Transparent validation.

## Technology

HTML / CSS / JavaScript / SVG / Web APIs

Python is used for development utilities and
registry generation.

## Project Status

Vectrix is under active development.

Registered components are not automatically certified
as production-ready.

The project is undergoing dependency, portability,
accessibility, security and licensing review.

All example financial, medical and travel information
is illustrative demonstration data.

## Roadmap

- [x] Component registry
- [x] Dashboard library
- [x] Visual identity
- [x] Component Explorer
- [ ] Source Studio validation
- [ ] Developer CLI
- [ ] Dependency and portability review
- [ ] Licensing and attribution review
- [ ] Public release

## Licensing

The intended open-source license is MIT, subject to
source ownership and third-party attribution review.

The project remains in private development until
the release requirements are satisfied.

---

<div align="center">

<img src="./branding/logos/symbol.svg" width="36" alt="Vectrix">

<br>

<strong>VECTRIX</strong>

<br>

<sub>Designed with precision. Built for developers.</sub>

</div>
