import { describe, expect, it } from "vitest";
import { constellation, poolConstellation, skyData, star, starLabel, starName } from "./index";

describe("sky data", () => {
  it("has the 46-constellation pool and all 88 constellations", () => {
    expect(skyData.pool).toHaveLength(46);
    expect(skyData.pool.length + skyData.others.length).toBe(88);
  });

  it("has every star of magnitude 5.0 or brighter, and every figure star", () => {
    const hips = new Set(skyData.stars.map((s) => s[0]));
    for (const c of [...skyData.pool, ...skyData.others]) {
      for (const h of c.stars) expect(hips).toContain(h);
    }
    expect(skyData.stars.every((s, i, a) => i === 0 || a[i - 1]![3] <= s[3])).toBe(true);
  });

  it("looks up stars and constellations", () => {
    expect(starName(32349)).toBe("Sirius");
    expect(star(32349)![3]).toBeLessThan(-1);
    expect(poolConstellation("Ori")).toMatchObject({ name: "Orion", type: "Person" });
    expect(poolConstellation("Ser")).toBeUndefined();
    expect(constellation("Ser")!.lines.length).toBeGreaterThan(1);
  });

  it("gets the audited brightest stars right", () => {
    const brightest = (id: string) => starName(poolConstellation(id)!.brightest);
    expect(brightest("Peg")).toBe("Enif");
    expect(brightest("Pup")).toBe("Naos");
    expect(brightest("Cen")).toBe("Rigil Kentaurus");
    expect(brightest("CVn")).toBe("Cor Caroli");
    expect(brightest("And")).toBe("Alpheratz");
  });

  it("uses IAU names and genitives", () => {
    expect(starName(39953)).toBeUndefined(); // γ² Velorum has no IAU name
    expect(starName(33856)).toBe("Nganurganity");
    expect(poolConstellation("Cru")!.genitive).toBe("Crucis");
    expect(poolConstellation("Mon")!.genitive).toBe("Monocerotis");
  });

  it("labels stars by IAU name, else designation and genitive", () => {
    expect(starLabel(32349)).toBe("Sirius");
    expect(starLabel(39953)).toBe("γ2 Velorum");
    expect(starLabel(30867)).toBe("β Monocerotis");
  });

  it("includes Mira on the Cetus figure", () => {
    expect(poolConstellation("Cet")!.stars).toContain(10826);
    expect(star(10826)![3]).toBe(3.5);
  });
});
