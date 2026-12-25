# Architecture — Phase 0

## 1. Product direction

**BLACK CHRISTMAS: THE DEFENCE OF HONG KONG** is a standalone browser game combining a chronological campaign layer with tactical infantry engagements. The campaign follows the defence of the territory in December 1941. The exact mission sequence, dates, orders of battle, map geometry and objectives remain subject to historical verification.

### Intended experience

- Campaign map showing the principal geographic areas and changing situation.
- Event and decision layer presenting operational constraints and consequences.
- Tactical real-time battles with pause.
- Player-issued squad orders with autonomous subordinate behaviour.
- Persistent campaign consequences: casualties, manpower, supplies, ammunition and morale.
- English and Hong Kong Traditional Chinese localisation.

These are design targets, not claims that the features are already implemented.

## 2. Technology

- Vite for local development and production bundling.
- Vanilla JavaScript ES modules for the first version; avoid introducing a framework before it solves a demonstrated problem.
- DOM/CSS for menus, campaign screens, briefings and reports.
- Canvas for the tactical battlefield.
- Vitest for unit and integration tests.
- Browser local storage initially, behind a save-manager interface so storage can later be replaced.

No backend is required for the first playable prototype.

## 3. Proposed structure

```text
.
├── index.html
├── package.json
├── src/
│   ├── main.js
│   ├── style.css
│   ├── core/
│   │   ├── game-state.js
│   │   ├── campaign-engine.js
│   │   ├── event-engine.js
│   │   ├── save-manager.js
│   │   └── time-manager.js
│   ├── strategy/
│   │   ├── resources.js
│   │   ├── regional-control.js
│   │   └── decisions.js
│   ├── battle/
│   │   ├── battle-engine.js
│   │   ├── squad-controller.js
│   │   ├── combat-system.js
│   │   ├── battlefield.js
│   │   └── ai-controller.js
│   ├── render/
│   │   ├── map-renderer.js
│   │   ├── battle-renderer.js
│   │   ├── sprite-loader.js
│   │   └── ui-renderer.js
│   ├── ui/
│   │   ├── main-menu.js
│   │   ├── campaign-screen.js
│   │   ├── event-screen.js
│   │   ├── briefing-screen.js
│   │   └── after-action-screen.js
│   ├── localization/
│   │   ├── en.json
│   │   └── zh-HK.json
│   └── data/
│       ├── campaigns.json
│       ├── events.json
│       ├── units.json
│       ├── battles.json
│       └── maps.json
├── assets/
│   ├── sprites/
│   ├── maps/
│   ├── portraits/
│   ├── audio/
│   └── ui/
├── docs/
└── tests/
```

Create modules incrementally; this is a target boundary map, not a requirement to create empty files for every subsystem immediately.

## 4. State boundaries

### Campaign state — persistent

Owns campaign date/phase, regional status, resources, unit availability, casualties, morale, decisions, completed battles and campaign progression. It is the single source of truth for persistent state.

### Tactical battle state — temporary

Owns positions, current orders, weapon magazines, reload state, suppression, temporary morale effects, line of sight and battle objectives. It must not mutate campaign state directly.

### Battle result — validated hand-off

On completion, the battle engine emits a structured result. The campaign engine validates and applies casualties, ammunition expenditure, objective outcomes and other persistent consequences exactly once. Duplicate result application must be prevented.

### Rendering and UI

Rendering reads state and draws it; it does not decide outcomes or mutate campaign state. UI actions dispatch validated commands to the relevant engine.

## 5. Data-driven design

Campaigns, events, units, maps and battle setup should be declarative JSON data. Keep narrative text and localisation separate from engine logic. Validate data at load time and fail with useful diagnostics.

## 6. Determinism and saves

- Support seeded random number generation so a reported bug can be reproduced.
- Include a save schema version.
- Validate saves before loading.
- Add explicit migrations when the schema changes.
- Write saves atomically where the browser storage API permits; keep a recoverable previous save.
- Test corrupted, missing and older-version saves.

## 7. Testing strategy

- Unit tests: resource changes, event prerequisites, reload/magazine rules, damage resolution and campaign transitions.
- Integration tests: battle result applied once, casualties persisted, save/load round trip.
- Regression tests: campaign progression and localisation loading.
- Manual browser checks: keyboard, mouse, scaling and performance.

## 8. Architectural risks

| Risk | Mitigation |
|---|---|
| Historical errors become embedded in code | Keep sourced historical facts in data/docs and require review before mission implementation |
| Monolithic runtime becomes difficult to debug | Keep campaign, battle, rendering and UI responsibilities separate |
| Tactical outcomes corrupt campaign state | Use a validated result contract and single application point |
| Remote sprite links break | Store permitted assets locally and record provenance |
| Save changes break campaigns | Versioned schema and migration tests |
| Scope expands before a playable loop exists | Build one representative vertical slice before adding all campaigns |

## 9. Non-goals for the first prototype

- Multiplayer.
- Online accounts or cloud saves.
- Full simulation of every historical formation and weapon.
- Unverified recreation of individual soldiers or private testimony.
- Copying the full runtime or assets of any reference project.
