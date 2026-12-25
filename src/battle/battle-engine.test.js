import { describe, expect, it } from "vitest";
import {
  addSuppression,
  applyCasualties,
  canFire,
  createUnit,
  fireAtTarget,
  issueOrder,
  tickUnit
} from "./battle-engine.js";

const weapon = {
  id: "rifle",
  magazineCapacity: 5,
  reloadSeconds: 4,
  effectiveRange: 180,
  accuracy: 0.5,
  fireIntervalSeconds: 1
};

function makeUnit() {
  return createUnit({ id: "defenders", strength: 12, morale: 0.8 }, weapon, { x: 0, y: 0 });
}

describe("battle engine", () => {
  it("consumes one round for each permitted shot", () => {
    const result = fireAtTarget(makeUnit(), { x: 20, y: 0 }, { random: () => 0 });
    expect(result.hit).toBe(true);
    expect(result.unit.weapon.rounds).toBe(4);
  });

  it("prevents firing while the unit is reloading", () => {
    const fired = fireAtTarget(makeUnit(), { x: 20, y: 0 }, { random: () => 1 }).unit;
    const unit = issueOrder(fired, "reload");
    expect(canFire(unit, { x: 20, y: 0 })).toEqual({ allowed: false, reason: "reloading" });
  });

  it("resumes the fire order after a reload completes", () => {
    let unit = issueOrder(makeUnit(), "fire");
    unit = fireAtTarget(unit, { x: 20, y: 0 }, { random: () => 1 }).unit;
    unit = issueOrder(unit, "reload");
    unit = tickUnit(unit, 4);
    expect(unit.weapon.rounds).toBe(5);
    expect(unit.order).toBe("fire");
  });

  it("restores a full magazine only after the reload timer expires", () => {
    let unit = fireAtTarget(makeUnit(), { x: 20, y: 0 }, { random: () => 1 }).unit;
    unit = issueOrder(unit, "reload");
    unit = tickUnit(unit, 3.9);
    expect(unit.weapon.rounds).toBe(4);
    expect(unit.status).toBe("reloading");
    unit = tickUnit(unit, 0.1);
    expect(unit.weapon.rounds).toBe(5);
    expect(unit.status).toBe("ready");
  });

  it("moves to an authored destination and then holds", () => {
    let unit = issueOrder(makeUnit(), "move", { x: 70, y: 0 });
    unit = tickUnit(unit, 1, 35);
    expect(unit.x).toBe(35);
    unit = tickUnit(unit, 1, 35);
    expect(unit.x).toBe(70);
    expect(unit.order).toBe("hold");
  });

  it("applies cover and suppression to hit chance", () => {
    const unit = addSuppression(makeUnit(), 0.5);
    const result = fireAtTarget(unit, { x: 20, y: 0 }, { random: () => 1, cover: 0.5 });
    expect(result.hitChance).toBeLessThan(0.25);
    expect(result.hit).toBe(false);
  });

  it("applies casualties without allowing negative strength", () => {
    const damaged = applyCasualties(makeUnit(), 3);
    expect(damaged.strength).toBe(9);
    const destroyed = applyCasualties(damaged, 99);
    expect(destroyed.strength).toBe(0);
    expect(destroyed.status).toBe("destroyed");
  });

  it("rejects movement orders without a destination", () => {
    expect(() => issueOrder(makeUnit(), "move")).toThrow(/requires a destination/);
  });

  it("keeps orders and ammunition independent between two groups", () => {
    const first = issueOrder(makeUnit(), "fire");
    const second = createUnit({ id: "reserve", strength: 8, morale: 0.72 }, weapon, { x: 40, y: 40 });
    const movedFirst = issueOrder(first, "move", { x: 70, y: 0 });
    const firedSecond = fireAtTarget(second, { x: 60, y: 40 }, { random: () => 1 }).unit;
    expect(movedFirst.order).toBe("move");
    expect(firedSecond.order).toBe("hold");
    expect(firedSecond.weapon.rounds).toBe(4);
    expect(second.weapon.rounds).toBe(5);
    expect(first.order).toBe("fire");
  });
});
