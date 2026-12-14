import { describe, expect, it } from "vitest";
import { BANDS, bandLabel } from "./band";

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
