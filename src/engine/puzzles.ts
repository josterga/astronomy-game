/**
 * The nightly puzzle rules, ported from research/engine-spike/puzzles.py (`run`, `name_choices`).
 * The schedule generator runs these at build time; the picks must match the Python reference exactly.
 */
import { Body, Equator, Horizon, Illumination, MakeTime, Observer, SiderealTime, type AstroTime } from "astronomy-engine";
import { skyData, type ConstellationType, type Point } from "../data";
import { fnv1a } from "./hash";
import { altOf, centerOf, pyMod, sepDeg } from "./sphere";

/** Constellations around the guide: stick-figure points within this many degrees of it. */
export const RADIUS = 45;
/** Lowest altitude at which a stick-figure point counts as up. */
export const CONST_MIN_ALT = 15;
/** Share of a stick figure's points that must be within RADIUS and above CONST_MIN_ALT. */
export const FIGURE_SHARE = 0.6;
export const PLANET_MIN_ALT = 10;
export const STAR_GUIDE_MIN_ALT = 20;
export const PLANET_MAX_MAG = 1.5;
export const STAR_GUIDE_MAX_MAG = 2.0;
/** A guide star this close (1 arcminute) to a brighter one is the same point to the eye. */
export const DOUBLE_SEP = 1 / 60;
/** How many previous nights' picks to avoid. */
export const EXCLUDE_NIGHTS = 1;
export const PICKS = 3;
/** First night of the schedule. */
export const SCHEDULE_START = "2026-12-01";

const PLANETS = [Body.Venus, Body.Mars, Body.Jupiter, Body.Saturn] as const;

export interface GuideCandidate {
  /** Planet name, or "HIP <number>" for a star. */
  id: string;
  ra: number;
  dec: number;
  mag: number;
  kind: "body" | "star";
}

export interface Night {
  /** Evening date, YYYY-MM-DD. */
  date: string;
  /** Null on a night with no puzzle. */
  guide: GuideCandidate | null;
  /** Pool constellations around the guide, sorted by ID. */
  around: string[];
  /** Tonight's three constellations in play order. */
  picks: string[];
  /** For each pick, its 4 name choices sorted by ID. */
  choices: Record<string, string[]>;
}

const POOL = skyData.pool.map((c) => c.id).sort();
const TYPE = new Map<string, ConstellationType>(skyData.pool.map((c) => [c.id, c.type]));

/** Each pool constellation's distinct stick-figure points, sorted by (ra, dec). */
const FIG = new Map<string, Point[]>(
  skyData.pool.map((c) => {
    const seen = new Map<string, Point>();
    for (const p of c.lines.flat()) seen.set(`${p[0]},${p[1]}`, p);
    const pts = [...seen.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return [c.id, pts];
  }),
);
const CENTRE = new Map<string, [number, number]>([...FIG].map(([c, pts]) => [c, centerOf(pts)]));

/** Guide stars, brightest first; the fainter star of a close pair is left out. */
export const GUIDE_STARS: readonly GuideCandidate[] = (() => {
  const bright = skyData.stars
    .filter((s) => s[3] <= STAR_GUIDE_MAX_MAG)
    .map(([hip, ra, dec, mag]) => ({ hip, ra, dec, mag }))
    .sort((a, b) => a.mag - b.mag || a.hip - b.hip || a.ra - b.ra || a.dec - b.dec);
  return bright
    .filter((s, i) => !bright.slice(0, i).some((o) => sepDeg(s.ra, s.dec, o.ra, o.dec) <= DOUBLE_SEP))
    .map((s) => ({ id: `HIP ${s.hip}`, ra: s.ra, dec: s.dec, mag: s.mag, kind: "star" as const }));
})();

function figureShareOk(c: string, ok: (ra: number, dec: number) => boolean): boolean {
  const pts = FIG.get(c)!;
  let n = 0;
  for (const [ra, dec] of pts) if (ok(ra, dec)) n++;
  return n >= FIGURE_SHARE * pts.length;
}

/** Pool constellations whose stick figures are mostly within RADIUS of (ra, dec) and up. */
export function around(ra: number, dec: number, lst: number, lat: number): string[] {
  return POOL.filter((c) =>
    figureShareOk(c, (pra, pdec) => sepDeg(ra, dec, pra, pdec) <= RADIUS && altOf(pra, pdec, lst, lat) >= CONST_MIN_ALT),
  );
}

/** Pool constellations with most of their stick figure above CONST_MIN_ALT. */
export function upTonight(lst: number, lat: number): Set<string> {
  return new Set(POOL.filter((c) => figureShareOk(c, (ra, dec) => altOf(ra, dec, lst, lat) >= CONST_MIN_ALT)));
}

/** The answer plus 3 others of its type, those up tonight first, then by hash; sorted by ID. */
export function nameChoices(c: string, up: Set<string>, tag: string): string[] {
  const same = POOL.filter((x) => x !== c && TYPE.get(x) === TYPE.get(c));
  const key = (x: string): [number, number] => [up.has(x) ? 0 : 1, fnv1a(`${tag}:${c}:${x}`)];
  const ordered = same
    .map((x) => ({ x, k: key(x) }))
    .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1])
    .map((e) => e.x);
  return [c, ...ordered.slice(0, 3)].sort();
}

/** Bright planets at least PLANET_MIN_ALT up, then guide stars at least STAR_GUIDE_MIN_ALT up. */
export function guideCandidates(t: AstroTime, obs: Observer, lst: number, lat: number): GuideCandidate[] {
  const out: GuideCandidate[] = [];
  for (const b of PLANETS) {
    const eq = Equator(b, t, obs, true, true);
    const alt = Horizon(t, obs, eq.ra, eq.dec, "normal").altitude;
    const mag = Illumination(b, t).mag;
    if (alt >= PLANET_MIN_ALT && mag <= PLANET_MAX_MAG) {
      const j = Equator(b, t, obs, false, true);
      out.push({ id: b, ra: j.ra * 15, dec: j.dec, mag, kind: "body" });
    }
  }
  for (const s of GUIDE_STARS) if (altOf(s.ra, s.dec, lst, lat) >= STAR_GUIDE_MIN_ALT) out.push(s);
  return out;
}

const NEVER = -(10 ** 6);
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * One puzzle per night for `days` nights from `start` for a band at latitude `lat`, computed at
 * 21:00 UT at longitude 0 (9pm local solar time). Each night depends on the nights before it.
 */
export function run(lat: number, start: string = SCHEDULE_START, days: number): Night[] {
  const obs = new Observer(lat, 0, 0);
  const [y, m, d] = start.split("-").map(Number) as [number, number, number];
  const t0 = MakeTime(new Date(Date.UTC(y, m - 1, d, 21, 0, 0)));
  const lastGuide = new Map<string, number>();
  const lastPick = new Map<string, number>();
  const recent: string[][] = [];
  const nights: Night[] = [];

  for (let n = 0; n < days; n++) {
    const date = addDays(start, n);
    const t = t0.AddDays(n);
    const lst = pyMod(SiderealTime(t) * 15, 360);
    const cands = guideCandidates(t, obs, lst, lat);
    // least recently used guide first, then the brightest, then by ID
    const gap = (c: GuideCandidate) => -(n - (lastGuide.get(c.id) ?? NEVER));
    cands.sort((a, b) => gap(a) - gap(b) || a.mag - b.mag || cmp(a.id, b.id));

    let guide: GuideCandidate | null = null;
    let pool: string[] = [];
    for (const c of cands) {
      pool = around(c.ra, c.dec, lst, lat);
      if (pool.length >= PICKS) {
        guide = c;
        break;
      }
    }
    if (!guide) {
      nights.push({ date, guide: null, around: [], picks: [], choices: {} });
      recent.push([]);
      if (recent.length > EXCLUDE_NIGHTS) recent.shift();
      continue;
    }
    lastGuide.set(guide.id, n);
    const tag = `${lat}:${date}`;
    const banned = new Set(recent.flat());
    let fresh = pool.filter((c) => !banned.has(c));
    if (fresh.length < PICKS) {
      const yesterday = new Set(recent.at(-1) ?? []);
      fresh = pool.filter((c) => !yesterday.has(c));
    }
    if (fresh.length < PICKS) fresh = pool;
    const lru = fresh
      .map((c) => ({ c, last: lastPick.get(c) ?? NEVER, h: fnv1a(`${tag}:${c}`) }))
      .sort((a, b) => a.last - b.last || a.h - b.h)
      .map((e) => e.c);
    // played highest in the sky first
    const picks = lru
      .slice(0, PICKS)
      .map((c) => ({ c, alt: altOf(...CENTRE.get(c)!, lst, lat) }))
      .sort((a, b) => -a.alt - -b.alt || cmp(a.c, b.c))
      .map((e) => e.c);
    const up = upTonight(lst, lat);
    for (const c of picks) lastPick.set(c, n);
    const choices = Object.fromEntries(picks.map((c) => [c, nameChoices(c, up, tag)]));
    nights.push({ date, guide, around: pool, picks, choices });
    recent.push(picks);
    if (recent.length > EXCLUDE_NIGHTS) recent.shift();
  }
  return nights;
}
