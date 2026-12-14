import { describe, expect, it } from "vitest";
import { nightOn } from "../data/schedule";
import fixture from "./fixtures/picks.json";
import { bandSchedule } from "./schedule";

const F = fixture as unknown as { bands: Record<string, [string, string | null, string[]?, [string, string[]][]?][]> };

describe("bandSchedule", () => {
  const s = bandSchedule(-30, "2026-12-01", 30);

  it("labels the band and lists each night in order", () => {
    expect(s.band).toBe("30S");
    expect(s.nights).toHaveLength(30);
    expect(s.nights[29]!.date).toBe("2026-12-30");
  });

  it("matches the reference picks and names the guide", () => {
    s.nights.forEach((night, i) => {
      const [date, guide, , picks] = F.bands["-30"]![i]!;
      expect(night.date).toBe(date);
      expect(night.guide).toBe(guide);
      expect(night.picks).toEqual(picks!.map(([id, choices]) => ({ id, choices })));
      expect(night.name).toBeTruthy();
      expect(night.name).not.toMatch(/^HIP /);
    });
  });
});

describe("nightOn", () => {
  const s = bandSchedule(35, "2026-12-01", 10);

  it("finds a night by date", () => {
    expect(nightOn(s, "2026-12-01")).toBe(s.nights[0]);
    expect(nightOn(s, "2026-12-10")).toBe(s.nights[9]);
  });

  it("is undefined outside the schedule", () => {
    expect(nightOn(s, "2026-11-30")).toBeUndefined();
    expect(nightOn(s, "2026-12-11")).toBeUndefined();
  });
});
