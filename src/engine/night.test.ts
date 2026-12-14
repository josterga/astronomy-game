import { describe, expect, it } from "vitest";
import { localSolarDate, nightDate } from "./night";

// Fresno, California: 36.75°N, 119.77°W, UTC−8 in December; sunrise about 7:05am local.
const FRESNO = [36.75, -119.77] as const;
const pst = (iso: string) => new Date(`${iso}-08:00`);

describe("nightDate", () => {
  it("keeps the previous evening's puzzle until sunrise", () => {
    expect(nightDate(pst("2026-12-15T01:00:00"), ...FRESNO)).toBe("2026-12-14");
    expect(nightDate(pst("2026-12-15T06:30:00"), ...FRESNO)).toBe("2026-12-14");
  });

  it("starts the new puzzle at sunrise", () => {
    expect(nightDate(pst("2026-12-15T08:00:00"), ...FRESNO)).toBe("2026-12-15");
    expect(nightDate(pst("2026-12-15T21:00:00"), ...FRESNO)).toBe("2026-12-15");
    expect(nightDate(pst("2026-12-15T23:59:00"), ...FRESNO)).toBe("2026-12-15");
  });

  it("uses 6am local solar time where the sun doesn't rise", () => {
    // Svalbard (78°N, 15°E) in polar night; local solar time is UT + 1h
    expect(nightDate(new Date("2026-12-15T04:30:00Z"), 78, 15)).toBe("2026-12-14");
    expect(nightDate(new Date("2026-12-15T05:30:00Z"), 78, 15)).toBe("2026-12-15");
  });
});

describe("localSolarDate", () => {
  it("shifts UT by longitude", () => {
    expect(localSolarDate(new Date("2026-12-15T02:00:00Z"), -60)).toBe("2026-12-14");
    expect(localSolarDate(new Date("2026-12-15T22:00:00Z"), 45)).toBe("2026-12-16");
  });
});
