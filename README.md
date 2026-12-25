# BLACK CHRISTMAS: THE DEFENCE OF HONG KONG

A standalone historical strategy and tactical game about the defence of Hong Kong in December 1941.

> **Project status: Phase 1 — historical research and vertical-slice foundation.** This repository is independent of [Iron Line](https://github.com/LouisWongHK/iron-line). Iron Line is a reference for selected engineering ideas only; it is not a source branch or dependency.

## Project principles

- Historical integrity: distinguish documented history, interpretation, gameplay abstraction and counterfactual content.
- Modular, data-driven campaign and battle systems.
- Strategic campaign state is persistent; each tactical battle runs in isolated temporary state and returns a validated result.
- English and Hong Kong Traditional Chinese (繁體中文／香港).
- Tactical real-time combat with pause is the current design direction.
- No remote runtime dependency on third-party sprite hosts; assets must be locally stored and have documented reuse rights.

## Current phase

See [Architecture](docs/ARCHITECTURE.md), [Historical Research Protocol](docs/HISTORICAL_RESEARCH.md), and [Roadmap](docs/ROADMAP.md).

The first engagement is scoped as Shing Mun Redoubt (night of 9/10 December 1941). Historical research, scenario data, a pure battle-rules module, initial Vitest tests and a CI workflow are now in place. The browser battlefield and playable interface are not implemented yet.

## Development

The initial application shell uses Vite and vanilla JavaScript ES modules.

```bash
npm install
npm run dev
npm test
```

## Reference projects

- [Battle for Hong Kong 1.2](https://github.com/LouisWongHK/Battle-for-Hong-Kong-1.2) — visual and unit-identity reference, subject to asset-rights review.
- [Demo-1941](https://github.com/LouisWongHK/Demo-1941) — event-driven campaign and strategic-choice reference.
- [Iron Line](https://github.com/LouisWongHK/iron-line) — selected engineering concepts only; remains a separate project.

## License and assets

No license or third-party asset permissions are assumed by this initial commit. Do not redistribute reference-project art until its ownership and reuse terms are confirmed.
