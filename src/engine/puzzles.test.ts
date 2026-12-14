import { describe, expect, it } from "vitest";
import fixture from "./fixtures/picks.json";
import { GUIDE_STARS, run } from "./puzzles";

type Row = [date: string, guide: string | null, around?: string[], picks?: [string, string[]][]];
const F = fixture as unknown as { start: string; nights: number; guideStars: string[]; bands: Record<string, Row[]> };

describe("guide stars", () => {
  it("match the Python reference, Toliman left out", () => {
    expect(GUIDE_STARS.map((s) => s.id)).toEqual(F.guideStars);
    expect(F.guideStars).not.toContain("HIP 71681");
  });
});

describe.each(Object.keys(F.bands))("band %s", (band) => {
  it(`matches puzzles.py for ${F.nights} nights`, () => {
    const nights = run(Number(band), F.start, F.nights);
    const got: Row[] = nights.map((x) =>
      x.guide ? [x.date, x.guide.id, x.around, x.picks.map((c) => [c, x.choices[c]!])] : [x.date, null],
    );
    // puzzles.py can sort its `around` list in place when every candidate is fresh; compare it sorted
    const want = F.bands[band]!.map((r): Row => (r[2] ? [r[0], r[1], [...r[2]].sort(), r[3]] : r));
    const first = got.findIndex((g, i) => JSON.stringify(g) !== JSON.stringify(want[i]));
    expect(first === -1 ? null : { night: first, got: got[first], want: want[first] }).toBeNull();
  });
});
