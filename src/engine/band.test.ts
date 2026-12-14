import { describe, expect, it } from "vitest";
import { BANDS, bandFor, bandLabel } from "./band";

describe("bandLabel", () => {
  it("labels bands like schedule.py", () => {
    expect(bandLabel(35)).toBe("35N");
    expect(bandLabel(0)).toBe("0N");
    expect(bandLabel(-30)).toBe("30S");
    expect(bandLabel(-90)).toBe("90S");
  });
});

describe("BANDS", () => {
  it("covers 90S to 90N in 5° steps", () => {
    expect(BANDS).toHaveLength(37);
    expect(BANDS[0]).toBe(-90);
    expect(BANDS[36]).toBe(90);
  });
});

describe("bandFor", () => {
  it("rounds to the nearest 5° band", () => {
    expect(bandFor(36.75)).toBe(35);
    expect(bandFor(37.4)).toBe(35);
    expect(bandFor(37.6)).toBe(40);
    expect(bandFor(-33.9)).toBe(-35);
    expect(bandFor(51.5)).toBe(50);
  });

  it("rounds an exact half step away from the equator", () => {
    expect(bandFor(37.5)).toBe(40);
    expect(bandFor(-37.5)).toBe(-40);
    expect(bandFor(2.5)).toBe(5);
    expect(bandFor(-2.5)).toBe(-5);
  });

  it("puts the equator and nearby latitudes in 0N", () => {
    expect(bandFor(0)).toBe(0);
    expect(bandFor(-0)).toBe(0);
    expect(bandFor(-2.4)).toBe(0);
    expect(bandLabel(bandFor(-2.4))).toBe("0N");
  });

  it("reaches the poles", () => {
    expect(bandFor(90)).toBe(90);
    expect(bandFor(87.6)).toBe(90);
    expect(bandFor(-90)).toBe(-90);
  });

  it("always returns a scheduled band", () => {
    for (let lat = -90; lat <= 90; lat += 0.25) {
      expect(BANDS).toContain(bandFor(lat));
    }
  });

  it("rejects latitudes outside -90 to 90", () => {
    expect(() => bandFor(90.1)).toThrow(RangeError);
    expect(() => bandFor(-91)).toThrow(RangeError);
    expect(() => bandFor(Number.NaN)).toThrow(RangeError);
  });
});
