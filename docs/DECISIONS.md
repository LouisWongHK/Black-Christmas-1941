# Architecture Decision Records

## ADR-001 — Standalone repository

**Decision:** develop this game in its own repository, independent of Iron Line.

**Reason:** the setting, campaign structure, visual direction and tactical requirements differ. Shared concepts may be studied, but project history and source must remain separate.

## ADR-002 — Vanilla JavaScript ES modules and Vite

**Decision:** use Vite with vanilla JavaScript ES modules for the first prototype.

**Reason:** a small browser game does not initially need a framework. ES modules provide clear boundaries and Vite provides a lightweight development/build workflow.

## ADR-003 — Separate strategic and tactical state

**Decision:** tactical battles operate on temporary state and return a validated result to the campaign engine.

**Reason:** this prevents combat code from directly corrupting persistent campaign progression and makes battle resolution testable.

## ADR-004 — Historical evidence and asset provenance are first-class requirements

**Decision:** record source quality, uncertainty and asset rights alongside content planning.

**Reason:** the game depicts real events and must not blur documented history with invented material or assume that publicly visible art is free to reuse.
