import { describe, expect, it } from "vitest";
import fixture from "./fixtures/geometry.json";
import { nightGeometry, observingTime, where } from "./geometry";

interface Place {
  lat: number; lon: number; date: string; guideId: string; picks: string[];
  guide: { alt: number; az: number; where: string; xy: number[] };
  cards: { id: string; box: number[]; lines: number[][][]; stars: number[][]; skyLines: number[][][]; skyCenter: number[]; skyOwn: number[][]; alt: number; az: number; where: string }[];
  dome: number; zoom: number[]; cardinals: [string, number, number][]; skyStars: number[][]; figureStars: number[][];
}
const places = (fixture as unknown as { places: Place[] }).places;

/** build.py rounds coordinates to 2–3 decimals. */
const TOL = 0.006;

function close(got: unknown, want: unknown, path = "") {
  if (typeof want === "number") {
    expect(Math.abs((got as number) - want), `${path}: ${got} vs ${want}`).toBeLessThanOrEqual(TOL);
  } else if (Array.isArray(want)) {
    expect((got as unknown[]).length, `${path}: length`).toBe(want.length);
    want.forEach((w, i) => close((got as unknown[])[i], w, `${path}[${i}]`));
  } else {
    expect(got, path).toEqual(want);
  }
}

/** Star lists come out in different orders: every reference row must pair with its own row within TOL. */
function sameRows(got: readonly (readonly number[])[], want: readonly (readonly number[])[], path: string) {
  expect(got.length, `${path}: length`).toBe(want.length);
  const left = [...got];
  for (const w of want) {
    const i = left.findIndex((g) => g.every((v, k) => Math.abs(v - w[k]!) <= TOL));
    expect(i, `${path}: no match for ${JSON.stringify(w)}`).toBeGreaterThanOrEqual(0);
    left.splice(i, 1);
  }
}

describe.each(places.map((p) => [`${p.lat},${p.lon} ${p.date}`, p] as const))("%s", (_, p) => {
  const g = nightGeometry(p.lat, p.lon, p.date, p.guideId, p.picks);

  it("places the guide", () => {
    close([g.guide.alt, g.guide.az, ...g.guide.xy], [p.guide.alt, p.guide.az, ...p.guide.xy], "guide");
    expect(g.guide.where).toBe(p.guide.where);
  });

  it("draws the cards", () => {
    p.cards.forEach((want, i) => {
      const got = g.cards[i]!;
      expect(got.id).toBe(want.id);
      close([got.alt, got.az], [want.alt, want.az], `${want.id} alt/az`);
      expect(got.where).toBe(want.where);
      close(got.box, want.box, `${want.id} box`);
      close(got.lines, want.lines, `${want.id} lines`);
      sameRows(got.stars, want.stars, `${want.id} stars`);
      close(got.skyLines, want.skyLines, `${want.id} skyLines`);
      close(got.skyCenter, want.skyCenter, `${want.id} skyCenter`);
      sameRows(got.skyOwn, want.skyOwn, `${want.id} skyOwn`);
    });
  });

  it("draws the dome", () => {
    close(g.dome, p.dome, "dome");
    close(g.zoom, p.zoom, "zoom");
    close(g.cardinals.map((c) => [c[1], c[2]]), p.cardinals.map((c) => [c[1], c[2]]), "cardinals");
    sameRows(g.skyStars, p.skyStars, "skyStars");
    sameRows(g.figureStars, p.figureStars, "figureStars");
  });
});

describe("observingTime", () => {
  it("is 9pm local solar time, to the minute", () => {
    // 119.77°W: 21:00 + 7h 59m 4.8s → 04:59 UT next day
    expect(observingTime("2026-12-15", -119.77).toISOString()).toBe("2026-12-16T04:59:00.000Z");
    expect(observingTime("2026-12-15", 0).toISOString()).toBe("2026-12-15T21:00:00.000Z");
    expect(observingTime("2026-12-15", 151.21).toISOString()).toBe("2026-12-15T10:55:00.000Z");
  });
});

describe("where", () => {
  it("names height and compass point", () => {
    expect(where(60, 0)).toBe("high in the north");
    expect(where(40, 100)).toBe("halfway up in the east");
    expect(where(10, 350)).toBe("low in the north");
    expect(where(20, 337)).toBe("low in the northwest");
  });
});
