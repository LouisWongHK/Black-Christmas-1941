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
- [x] Single-group selection and movement/withdrawal orders.
- [ ] Complete line-of-sight and terrain-aware combat resolution; initial firing, cover modifier and casualty logic are implemented.
- [x] Magazine capacity and reload state.
- [x] Pause and battle completion; speed controls remain outstanding.
- [x] Minimal after-action report.
- [x] Initial automated tests for reload, movement, firing, cover, suppression and casualties; CI verification pending.

**Exit condition:** a complete, repeatable battle loop works in a browser and passes CI/browser playtesting. Current implementation is an early prototype; exit condition not yet met.

## Phase 3 — Campaign persistence and events

- [ ] Campaign state and resource model.
- [ ] Event/decision engine with prerequisites and consequences.
- [ ] Battle-result hand-off and persistent casualties.
- [ ] Versioned save/load with migration tests.
- [ ] Campaign map and mission unlock progression.

## Phase 4 — AI and tactical depth

- [ ] Squad-level orders and role-aware behaviour.
- [ ] Cover seeking and suppression response.
- [ ] Reload and ammunition awareness.
- [ ] Better pathfinding and tactical movement.
- [ ] Enemy AI with difficulty and fairness testing.

## Phase 5 — Content, localisation and polish

- [ ] Historically reviewed campaign missions.
- [ ] English and Hong Kong Traditional Chinese.
- [ ] Audio, UI, accessibility and performance pass.
- [ ] Asset credits and source notes.
- [ ] Browser compatibility and regression testing.

## Release gates

Do not expand mission count until the current vertical slice is stable. Do not publish historical claims or third-party assets without provenance review. Keep Iron Line's repository, branches and deployments completely separate.
