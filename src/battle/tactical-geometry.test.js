import { describe, expect, it } from "vitest";
import { coverAt, hasLineOfSight, nearestCoverPosition } from "./tactical-geometry.js";

describe("tactical geometry", () => {
  const woods = [{ id: "woods", x: 50, y: 0, radius: 12, cover: 0.4, blocksLineOfSight: true }];
  it("blocks a shot when woodland intersects the firing line", () => {
    expect(hasLineOfSight({ x: 0, y: 0 }, { x: 100, y: 0 }, woods)).toBe(false);
  });
  it("keeps line of sight when the blocker is clear of the firing line", () => {
    expect(hasLineOfSight({ x: 0, y: 0 }, { x: 100, y: 0 }, [
      { x: 50, y: 30, radius: 10, blocksLineOfSight: true }
    ])).toBe(true);
  });
  it("returns the strongest nearby cover value", () => {
    expect(coverAt({ x: 4, y: 0 }, [
      { x: 0, y: 0, radius: 10, cover: 0.35 },
      { x: 3, y: 0, radius: 8, cover: 0.8 }
    ])).toBe(0.8);
  });
  it("finds the nearest cover position", () => {
    const near = { x: 10, y: 0, cover: 0.4 };
    expect(nearestCoverPosition({ x: 0, y: 0 }, [near, { x: 80, y: 0, cover: 0.8 }])).toBe(near);
  });
});
