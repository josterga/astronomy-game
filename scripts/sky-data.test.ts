import { describe, expect, it } from "vitest";
import { buildSkyData, fixDesig, MIRA, parseIauNames, parseTypes, raDeg, type SkySources } from "./sky-data";

const types = parseTypes(`
| ID | Constellation | Figure | Type | Difficulty | Judgment call |
|---|---|---|---|---|---|
| Ori | Orion | Hunter | Person | Starter | |
`);

const IAU = [
  "# header",
  "$ https://www.iau.org/",
  "Alpha             Alpha             HR 1         alf   α     Ori _    _           0.50  V      1      1  350.000000   5.000000 2016-06-30 ",
  "Rigil Kentaurus   Rigil Kentaurus   HR 5459      alf   α     Cen A    14396-6050 -0.01  V  71683 128620 219.902066 -60.833975 2016-11-06 * ",
  "Absolutno         Absolutno         XO-5         _     _     Lyn _    _          11.95  G      _      _ 116.716506  39.094572 2019-12-17 ",
].join("\n");

const source = (): SkySources => ({
  stars: {
    features: [
      { id: 1, properties: { mag: 0.5, bv: "-0.03" }, geometry: { coordinates: [-10, 5] } },
      { id: 2, properties: { mag: 1.2, bv: "" }, geometry: { coordinates: [20, 10] } },
      { id: 3, properties: { mag: 5.8, bv: "1.1" }, geometry: { coordinates: [21, 11] } },
      { id: 4, properties: { mag: 5.9 }, geometry: { coordinates: [100, 40] } },
      { id: 5, properties: { mag: 0.5 }, geometry: { coordinates: [-12, 5] } },
    ],
  },
  starnames: {
    "1": { desig: "α", c: "Ori" },
    "2": { desig: "undefined3", c: "Ori" },
    "3": { desig: "ζ", c: "Ser" },
    "5": { desig: "β", c: "Ori" },
  },
  constellations: {
    features: [
      { id: "Ori", properties: { name: "Orion", gen: "Orionis", rank: "1" } },
      { id: "Ser", properties: { name: "Serpens Cauda", gen: "Serpentis", rank: "3" } },
    ],
  },
  lines: {
    features: [
      { id: "Ori", geometry: { coordinates: [[[-10, 5], [20, 10]]] } },
      { id: "Ser", geometry: { coordinates: [[[20, 10], [21.01, 11]]] } },
      { id: "Ser", geometry: { coordinates: [[[30, 30], [31, 31]]] } },
    ],
  },
  iauNames: IAU,
});

describe("raDeg", () => {
  it("maps −180..180 longitude to 0..360 right ascension", () => {
    expect(raDeg(-10)).toBe(350);
    expect(raDeg(20)).toBe(20);
    expect(raDeg(-5.4658)).toBe(-5.4658 + 360);
  });
});

describe("parseIauNames", () => {
  it("reads names with spaces and skips rows without a HIP number", () => {
    expect([...parseIauNames(IAU)]).toEqual([
      [1, "Alpha"],
      [71683, "Rigil Kentaurus"],
    ]);
  });
});

describe("fixDesig", () => {
  it("restores the lost υ", () => {
    expect(fixDesig("undefined3")).toBe("υ3");
    expect(fixDesig("γ2")).toBe("γ2");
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

  it("keeps bright stars, faint figure stars, and Mira, brightest first", () => {
    expect(data.stars.map((s) => s[0])).toEqual([1, 5, 2, MIRA[0], 3]);
    expect(data.stars[0]).toEqual([1, 350, 5, 0.5, -0.03]);
    expect(data.stars[1]![4]).toBeNull();
  });

  it("takes names from the IAU list and fixes designations", () => {
    expect(data.names).toEqual({ 1: "Alpha" });
    expect(data.desigs).toEqual({ 1: "α", 2: "υ3", 3: "ζ", 5: "β" });
    expect(data.starCons).toEqual({ 1: "Ori", 2: "Ori", 3: "Ser", 5: "Ori" });
  });

  it("applies IAU constellation names and genitives", () => {
    expect(data.pool[0]!.genitive).toBe("Orionis");
    expect(data.others[0]).toMatchObject({ name: "Serpens", genitive: "Serpentis" });
  });

  it("finds the brightest star among the constellation's own stars, lower HIP on a tie", () => {
    // stars 1 and 5 are both 0.5 and both in Ori; star 5 isn't on the figure
    expect(data.pool[0]!.brightest).toBe(1);
    const own = source();
    own.starnames["1"]!.c = "Tau";
    expect(buildSkyData(own, types).data.pool[0]!.brightest).toBe(5);
  });

  it("fails when a pool constellation has no type row", () => {
    expect(() => buildSkyData(source(), [])).toThrow(/Ori has no row/);
  });

  it("fails when a type row is not in the pool", () => {
    const extra = [...types, { id: "Ser", figure: "Serpent", type: "Animal" as const, difficulty: "Faint" as const }];
    expect(() => buildSkyData(source(), extra)).toThrow(/Ser is not a pool constellation/);
  });
});
