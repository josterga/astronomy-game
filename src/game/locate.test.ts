import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nightOn } from "../data/schedule";
import type { BandSchedule } from "../engine/schedule";
import { altAzSep, closeness, domeToAltAz, missDegrees } from "./locate";
import { buildTonight } from "./tonight";

const schedule = JSON.parse(readFileSync(new URL("../../public/puzzles/35N.json", import.meta.url), "utf8")) as BandSchedule;

describe("location tier geometry", () => {
  it("maps the dome back to the sky", () => {
    expect(domeToAltAz([0, 0], 90)[0]).toBeCloseTo(90, 10);
    expect(altAzSep([10, 0], [20, 0])).toBeCloseTo(10, 10);
    expect(altAzSep([0, 350], [0, 10])).toBeCloseTo(20, 10);
  });

  it("scores a drop on a figure's own center as a near-zero miss", () => {
    const t = buildTonight(36.75, -119.77, nightOn(schedule, "2026-12-15")!, 35, new Date("2026-12-16T05:00:00Z"))!;
    for (const c of t.cards) {
      expect(missDegrees(c.geo.skyCenter, [c.geo.alt, c.geo.az], t.guide.az)).toBeLessThan(0.01);
      expect(missDegrees(t.guide.xy, [t.guide.alt, t.guide.az], t.guide.az)).toBeLessThan(0.01);
    }
  });
});

describe("closeness", () => {
  it("names how close a placement was, with the same pass line as scoring", () => {
    for (const pass of [4, 12]) {
      expect(closeness(0, pass)).toBe("spot-on");
      expect(closeness(pass / 2, pass)).toBe("spot-on");
      expect(closeness(pass / 2 + 0.01, pass)).toBe("close");
      expect(closeness(pass, pass)).toBe("close");
      expect(closeness(pass + 0.01, pass)).toBe("nearly");
      expect(closeness(2 * pass, pass)).toBe("nearly");
      expect(closeness(2 * pass + 0.01, pass)).toBe("far");
    }
  });
});
