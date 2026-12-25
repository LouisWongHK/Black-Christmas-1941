# Phase 1: First Playable Vertical Slice

## Scenario

**Shing Mun Redoubt — The Inner Line**  
Historical date label: night of 9/10 December 1941.  
Perspective: fictionalized small-unit command representing the 2nd Battalion, The Royal Scots.  
Historical mode outcome: the Redoubt is lost, consistent with the documented chronology. Player performance affects force preservation and cohesion, not the strategic outcome.

This is a gameplay abstraction. The public AFCD visitor map is not to scale and is not a tactical map.

## Player experience goals

1. Understand the physical idea of a fortified position: pillboxes, observation post, connecting passages and obstacles.
2. Issue clear orders to small groups without micromanaging every soldier.
3. Use cover, line of sight and suppression as readable tactical concepts.
4. Manage weapon magazines and reloads. Ammunition may be abstracted as plentiful in this first test, but magazines are finite and reloading takes time.
5. Experience uncertainty: limited visibility, delayed information and imperfect unit response.
6. Make a meaningful choice between holding a position, repositioning, and preserving a reserve.
7. Receive an after-action report that separates historical outcome from player performance.

## Prototype scope

### Included
- One compact, top-down, 2D battlefield.
- Player-controlled defensive groups with selectable unit cards.
- Basic movement between authored cover positions.
- Fire, cease fire, reload and hold-position commands.
- Finite magazine capacity and reload timer; no per-round inventory simulation yet.
- Simple line-of-sight checks and cover modifiers.
- Suppression and morale/cohesion indicators.
- Opposing force represented by abstract pressure events and visible contacts; no claim to reproduce exact historical attack routes or sequence.
- Pause, normal speed and restart.
- English and Hong Kong Traditional Chinese UI labels.
- End-of-scenario report and testable outcome data.

### Explicitly out of scope
- Full five-chapter campaign.
- Strategic resource economy and regional control.
- Multiplayer, online accounts or backend services.
- Detailed ballistics, penetration simulation or individual body-part damage.
- Exact historical tactical reconstruction before source verification.
- Reproducing the entire Battle for Hong Kong 1.2 game or its unverified third-party assets.

## Prototype rules

### Squad abstraction
- One selectable group contains several soldiers represented by a single tactical unit.
- Unit size is a scenario-data value, not hard-coded to a universal squad size.
- Individual soldiers are not separately simulated in this slice.
- The UI must distinguish confirmed historical unit identity from a fictionalized gameplay grouping.

### Orders
- Hold: remain at assigned position and engage only under configured rules.
- Move: move to a selected authored position.
- Fire: engage a visible target when in range and when the weapon is ready.
- Cease fire: stop firing and conserve ammunition.
- Reload: spend a defined reload duration; the unit cannot fire during the reload.
- Withdraw: move to a designated fallback position if the scenario allows it.

### Combat model
- Real-time with pause.
- Each weapon has magazine capacity, rounds remaining, reload duration, effective range and a simple accuracy value.
- A shot consumes one round. Empty magazines require a reload.
- Suppression affects accuracy and order response, not health directly.
- Cover modifies hit probability; it is not invulnerability.
- All random outcomes use an injectable seeded random source so tests can reproduce failures.
- Rendering reads state; it must not mutate combat state.

### Historical integrity
- Mission briefings distinguish documented fact, interpretation and gameplay abstraction.
- The historical outcome is fixed in Historical Mode. Player performance is measured by force preservation, cohesion, ammunition discipline and orderly withdrawal.
- Any alternate outcome is labelled Counterfactual / Alternate History.
- Never attribute invented dialogue or private thoughts to real historical people.

## Acceptance criteria

- [ ] npm install and npm run dev start the application.
- [ ] The scenario loads from JSON data.
- [ ] Player can select a group and issue all listed orders.
- [ ] A group cannot fire while reloading or with an empty magazine.
- [ ] Reloading restores the configured magazine capacity after the configured duration.
- [ ] Units can move between authored positions and stop at the destination.
- [ ] Cover and line of sight affect combat resolution.
- [ ] Suppression changes combat performance and recovers over time.
- [ ] Pause freezes simulation time.
- [ ] Same seed and same command sequence produce the same simulation result.
- [ ] After-action report distinguishes historical result from player score.
- [ ] Core combat rules have automated Vitest coverage.
- [ ] UI labels are available in English and Hong Kong Traditional Chinese.

## Next implementation sequence

1. Define scenario, terrain, unit and weapon data in JSON.
2. Implement a pure battle-state model and deterministic simulation tick.
3. Add command validation and magazine/reload state transitions.
4. Add a minimal battlefield renderer and command UI.
5. Add bilingual labels and after-action report.
6. Run tests, build and browser playtest before expanding the scenario.
