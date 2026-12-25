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

- [ ] Main menu and campaign entry.
- [ ] One tactical map and one playable mission.
- [ ] Selection and movement orders.
- [ ] Basic line of sight, cover, weapon firing and damage.
- [ ] Magazine capacity and reload state.
- [ ] Pause, speed controls and battle completion.
- [ ] Minimal after-action report.
- [ ] Automated tests for core combat rules.

**Exit condition:** a complete, repeatable battle loop works in a browser.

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
