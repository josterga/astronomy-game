import { describe, expect, it } from "vitest";
import { marksText, nightLabel, shareText } from "./score";

describe("share text", () => {
  it("labels a night by both dates", () => {
    expect(nightLabel("2026-12-14")).toBe("Dec 14–15");
    expect(nightLabel("2026-12-31")).toBe("Dec 31–Jan 1");
    expect(nightLabel("2028-02-28")).toBe("Feb 28–29");
  });

  it("marks each tier with a star or a dot", () => {
    expect(marksText([true, true, false])).toBe("⭐⭐▫️");
  });

  it("writes the night, place, guide, marks, and URL", () => {
    const base = { date: "2026-12-14", place: "Los Angeles", band: "35°N", url: "https://noctle.app/" };
    const marks = [[true, true, false], [true, false, false], [false, true, false]];
    expect(shareText({ ...base, guideName: "Saturn", guideKind: "body", marks })).toBe(
      "Noctle Dec 14–15 · 📍 Los Angeles, 35°N\n🪐 Saturn · ⭐⭐▫️ ⭐▫️▫️ ▫️⭐▫️\nhttps://noctle.app/",
    );
    expect(shareText({ ...base, guideName: "Alhena", guideKind: "star", marks })).toContain("✦ Alhena · ⭐⭐▫️");
    expect(shareText({ ...base, guideName: "Alhena", guideKind: "star", marks, ms: 102_400 })).toContain("▫️⭐▫️ · ⏱ 1:42\n");
  });
});
