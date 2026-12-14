import { describe, expect, it } from "vitest";
import { buildSkyData, parseTypes, raDeg, type SkySources } from "./sky-data";

const types = parseTypes(`
| ID | Constellation | Figure | Type | Difficulty | Judgment call |
|---|---|---|---|---|---|
| Ori | Orion | Hunter | Person | Starter | |
`);

const source = (): SkySources => ({
  stars: {
    features: [
      { id: 1, properties: { mag: 0.5, bv: "-0.03" }, geometry: { coordinates: [-10, 5] } },
      { id: 2, properties: { mag: 1.2, bv: "" }, geometry: { coordinates: [20, 10] } },
      { id: 3, properties: { mag: 5.8, bv: "1.1" }, geometry: { coordinates: [21, 11] } },
      { id: 4, properties: { mag: 5.9 }, geometry: { coordinates: [100, 40] } },
    ],
  },
  starnames: { "1": { name: "Alpha", desig: "α" }, "3": { name: "", desig: "ζ" } },
  constellations: {
    features: [
      { id: "Ori", properties: { name: "Orion", rank: "1" } },
      { id: "Ser", properties: { name: "Serpens", rank: "3" } },
    ],
  },
  lines: {
    features: [
      { id: "Ori", geometry: { coordinates: [[[-10, 5], [20, 10]]] } },
      { id: "Ser", geometry: { coordinates: [[[20, 10], [21.01, 11]]] } },
      { id: "Ser", geometry: { coordinates: [[[30, 30], [31, 31]]] } },
    ],
  },
});

describe("raDeg", () => {
  it("maps −180..180 longitude to 0..360 right ascension", () => {
    expect(raDeg(-10)).toBe(350);
    expect(raDeg(20)).toBe(20);
    expect(raDeg(-5.4658)).toBe(-5.4658 + 360);
  });
});

describe("parseTypes", () => {
  it("reads ID, figure, type, and difficulty", () => {
    expect(types).toEqual([{ id: "Ori", figure: "Hunter", type: "Person", difficulty: "Starter" }]);
  });
});

describe("buildSkyData", () => {
  const { data, report } = buildSkyData(source(), types);

  it("labels pool constellations and keeps line vertices exact", () => {
    expect(data.pool).toHaveLength(1);
    expect(data.pool[0]).toMatchObject({ id: "Ori", type: "Person", figure: "Hunter", difficulty: "Starter" });
    expect(data.pool[0]!.lines).toEqual([[[350, 5], [20, 10]]]);
    expect(data.pool[0]!.stars).toEqual([1, 2]);
  });

  it("joins a constellation split across features", () => {
    expect(data.others).toHaveLength(1);
    expect(data.others[0]!.lines).toHaveLength(2);
    expect(report.unmatched).toEqual({ Ser: 2 });
  });

  it("keeps bright stars and faint figure stars, brightest first", () => {
    expect(data.stars.map((s) => s[0])).toEqual([1, 2, 3]);
    expect(data.stars[0]).toEqual([1, 350, 5, 0.5, -0.03]);
    expect(data.stars[1]![4]).toBeNull();
  });

  it("keeps names and designations only where present", () => {
    expect(data.names).toEqual({ 1: "Alpha" });
    expect(data.desigs).toEqual({ 1: "α", 3: "ζ" });
  });

  it("fails when a pool constellation has no type row", () => {
    expect(() => buildSkyData(source(), [])).toThrow(/Ori has no row/);
  });

  it("fails when a type row is not in the pool", () => {
    const extra = [...types, { id: "Ser", figure: "Serpent", type: "Animal" as const, difficulty: "Faint" as const }];
    expect(() => buildSkyData(source(), extra)).toThrow(/Ser is not a pool constellation/);
  });
});
