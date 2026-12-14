import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nightOn } from "../data/schedule";
import type { BandSchedule } from "../engine/schedule";
import { buildTonight } from "./tonight";

const schedule = JSON.parse(readFileSync(new URL("../../public/puzzles/35N.json", import.meta.url), "utf8")) as BandSchedule;

describe("tonight", () => {
  it("joins the schedule, geometry, facts, and scoring for one night", () => {
    const night = nightOn(schedule, "2026-12-15")!;
    const t = buildTonight(36.75, -119.77, night, 35, new Date("2026-12-16T05:00:00Z"))!;
    expect(t.band).toBe("35N");
    expect(t.bandShown).toBe("35°N");
    expect(t.guide.name).toBe("Alhena");
    expect(t.cards.map((c) => c.id)).toEqual(["Tau", "Gem", "CMi"]);
    const tau = t.cards[0]!;
    expect(tau.choices).toHaveLength(4);
    expect(tau.choices.map((c) => c.name)).toEqual([...tau.choices.map((c) => c.name)].sort());
    expect(tau.choices.map((c) => c.id)).toContain("Tau");
    expect(tau.facts.story).toMatch(/^In one Greek telling, Zeus/);
    expect(tau.facts.stars).toMatch(/^\d+ stars make up its figure\.$/);
    expect(t.cards[2]!.pass).toBe(4);
    expect(t.next!.getTime()).toBeGreaterThan(Date.parse("2026-12-16T05:00:00Z"));
  });
});
