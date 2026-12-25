# Development Roadmap

## Phase 0 — Audit and architecture

- [x] Establish a repository independent of Iron Line.
- [x] Audit the three reference projects at a design/structure level.
- [x] Define technology direction and module boundaries.
- [x] Define historical research and asset provenance rules.
- [x] Identify major technical and scope risks.

**Exit condition:** architecture and research standards documented; no unverified historical detail treated as final.

## Phase 1 — Historical design and vertical-slice specification

- [x] Build a source-backed chronology for the first engagement (Shing Mun); broader campaign chronology remains open.
- [x] Select Shing Mun Redoubt as the first playable slice.
- [ ] Complete unit-level order-of-battle and wartime-map verification; current geography is an abstract gameplay layout.
- [x] Produce a mission brief and initial scenario data schema; map is explicitly an abstract prototype layout.
- [x] Define the initial player command model and tactical readability requirements.
- [ ] Confirm rights or replacement plan for all visual assets.

**Exit condition:** one mission can be implemented without relying on unresolved core historical assumptions.

## Phase 2 — Core playable prototype

- [x] Main menu and first mission entry.
- [x] One schematic tactical map and one playable mission.
- [x] Two independently selectable groups with separate strength, morale, suppression, ammunition, movement and combat state.
- [x] Per-group HOLD / MOVE / FIRE / CEASE FIRE / RELOAD / WITHDRAW orders.
- [x] After-action report breaks out surviving strength by group.
- [x] Initial line-of-sight checks against schematic woodland blockers.
- [x] Cover values for woodland, pillboxes and fallback positions; combat hit chance uses target cover.
- [ ] Validate terrain-aware combat balance and add robust obstacle/path collision handling.
- [x] Ten-round rifle magazine and reload state.
- [x] Automatic reload for a firing unit, resuming its previous fire order when reloaded.
- [x] Pause, battle completion and 1×/2× simulation speed control.
- [x] Minimal after-action report.
- [x] Automated tests for reload, movement, firing, cover, suppression, casualties, line of sight and cover selection; latest CI run must be confirmed green.

**Exit condition:** a complete, repeatable battle loop works in a browser and passes CI/browser playtesting. Current implementation is an early prototype; exit condition not yet met.

## Phase 3 — Campaign persistence and events

- [ ] Campaign state and resource model.
- [ ] Event/decision engine with prerequisites and consequences.
- [ ] Battle-result hand-off and persistent casualties.
- [ ] Versioned save/load with migration tests.
- [ ] Campaign map and mission unlock progression.

## Phase 4 — AI and tactical depth

- [x] Independent squad-level orders and per-group combat state.
- [x] Basic autonomous cover-seeking when a squad is pinned and exposed.
- [x] Threat selection prioritises visible contacts in effective range, accounting for nearby friendly groups.
- [ ] Role-aware behaviour, deeper suppression response and terrain-aware tactical repositioning.
- [x] Basic enemy movement towards nearby cover points (prototype behaviour).
- [x] Basic suppression-triggered cover movement.
- [ ] More advanced suppression response and tactical repositioning.
- [ ] Reload and ammunition awareness.
- [ ] Better pathfinding and tactical movement.
- [x] Enemy contact firing requires range and line of sight.
- [ ] Threat prioritisation, suppression response, difficulty and fairness testing.

## Phase 5 — Content, localisation and polish

- [ ] Historically reviewed campaign missions.
- [ ] English and Hong Kong Traditional Chinese.
- [ ] Audio, UI, accessibility and performance pass.
- [ ] Asset credits and source notes.
- [ ] Browser compatibility and regression testing.

## Release gates

Do not expand mission count until the current vertical slice is stable. Do not publish historical claims or third-party assets without provenance review. Keep Iron Line's repository, branches and deployments completely separate.
