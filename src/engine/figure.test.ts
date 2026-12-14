import { describe, expect, it } from "vitest";
import { skyData } from "../data";
import { figureRadius, PASS_MAX, PASS_MIN, passDistance } from "./figure";

describe("figure radius and pass distance", () => {
  it("measures each figure from its center to its farthest star", () => {
    expect(figureRadius("CMi")).toBeCloseTo(2.1, 1);
    expect(figureRadius("Hya")).toBeCloseTo(66.0, 1);
  });

  it("allows half the radius, kept within 4° to 12°", () => {
    expect(passDistance("CMi")).toBe(PASS_MIN);
    expect(passDistance("Hya")).toBe(PASS_MAX);
    expect(passDistance("Ori")).toBeCloseTo(figureRadius("Ori") / 2, 10);
    for (const c of skyData.pool) {
      const d = passDistance(c.id);
      expect(d).toBeGreaterThanOrEqual(PASS_MIN);
      expect(d).toBeLessThanOrEqual(PASS_MAX);
    }
  });
});
