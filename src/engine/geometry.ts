/**
 * Sky geometry for one place and night, ported from research/playtest/build.py: altitude and
 * azimuth at 9pm local solar time, the card projection (zenith up, centred on the figure), and
 * the whole-sky dome (zenith in the centre, the guide's direction at the bottom).
 */
import { Body, Equator, Illumination, MakeTime, Observer, SiderealTime, type AstroTime } from "astronomy-engine";
import { constellation, skyData, star, type Point, type Star } from "../data";
import { centerOf, deg, pyMod, rad, sepDeg } from "./sphere";

/** Horizon radius of the dome, r = 2·tan(zenith angle / 2) at the horizon, in degree units. */
export const DOME = deg(2);
/** Faintest star drawn on a card. */
export const CARD_MAX_MAG = 5.0;
/** Faintest star drawn on the dome. */
export const SKY_MAX_MAG = 4.5;
/** Degrees around the guide that the sky view frames. */
export const ZOOM_REACH = 40;

export type XY = [x: number, y: number];

/**
 * The UT instant of 9pm local solar time at longitude `lon` on `date`, to the minute (seconds
 * dropped, as in the reference).
 */
export function observingTime(date: string, lon: number): Date {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const ms = Date.UTC(y, m - 1, d, 21, 0, 0) - Math.round((lon / 15) * 3_600_000_000) / 1000;
  return new Date(Math.floor(ms / 60_000) * 60_000);
}

const COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];

/** Plain-words position: "halfway up in the east". */
export function where(alt: number, az: number): string {
  const height = alt >= 55 ? "high in the" : alt >= 30 ? "halfway up in the" : "low in the";
  return `${height} ${COMPASS[pyMod(Math.floor((az + 22.5) / 45), 8)]}`;
}

export class SkyAt {
  readonly time: AstroTime;
  readonly utc: Date;
  readonly observer: Observer;
  /** Local sidereal time in degrees. */
  readonly lst: number;

  constructor(
    readonly lat: number,
    readonly lon: number,
    readonly date: string,
  ) {
    this.utc = observingTime(date, lon);
    this.time = MakeTime(this.utc);
    this.observer = new Observer(lat, lon, 0);
    this.lst = pyMod(SiderealTime(this.time) * 15 + lon, 360);
  }

  /** [altitude, azimuth] in degrees (azimuth from north through east), no refraction. */
  altaz(ra: number, dec: number): [alt: number, az: number] {
    const H = rad(this.lst - ra), p = rad(this.lat), d = rad(dec);
    const alt = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H));
    const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(H));
    return [deg(alt), pyMod(deg(az), 360)];
  }

  /** J2000 [ra, dec] of a planet at the observing time. */
  planet(name: string): [ra: number, dec: number] {
    const j = Equator(name as Body, this.time, this.observer, false, true);
    return [j.ra * 15, j.dec];
  }
}

/** Stereographic projection centred on (alt0, az0), zenith up, larger azimuth to the right; SVG y down. */
export function proj(alt: number, az: number, alt0: number, az0: number): XY {
  const a = rad(alt), z = rad(az), a0 = rad(alt0), z0 = rad(az0);
  const cosc = Math.sin(a0) * Math.sin(a) + Math.cos(a0) * Math.cos(a) * Math.cos(z - z0);
  const k = 2 / (1 + cosc);
  const x = k * Math.cos(a) * Math.sin(z - z0);
  const y = k * (Math.cos(a0) * Math.sin(a) - Math.sin(a0) * Math.cos(a) * Math.cos(z - z0));
  return [deg(x), -deg(y)];
}

export interface GuideGeometry {
  id: string;
  kind: "body" | "star";
  ra: number;
  dec: number;
  mag: number;
  alt: number;
  az: number;
  where: string;
  /** Position on the dome. */
  xy: XY;
}

export interface CardGeometry {
  id: string;
  /** Square view box [x, y, side] around the figure, in card projection units. */
  box: [number, number, number];
  /** Stick figure in card projection. */
  lines: XY[][];
  /** Stars on the card: [x, y, mag, 1 if on the figure else 0]. */
  stars: [number, number, number, 0 | 1][];
  /** Stick figure on the dome. */
  skyLines: XY[][];
  /** Figure centre on the dome. */
  skyCenter: XY;
  /** Figure stars on the dome: [x, y, mag]. */
  skyOwn: [number, number, number][];
  /** Figure centre altitude and azimuth. */
  alt: number;
  az: number;
  where: string;
  /** The constellation's brightest star and where it is. */
  brightest: { hip: number; alt: number; az: number; where: string };
}

export interface NightGeometry {
  guide: GuideGeometry;
  cards: CardGeometry[];
  dome: number;
  /** Stars of magnitude SKY_MAX_MAG or brighter above the horizon, on the dome: [x, y, mag]. */
  skyStars: [number, number, number][];
  /** Every stick-figure star above the horizon, on the dome: [x, y, mag]. */
  figureStars: [number, number, number][];
  /** Square dome box [x, y, side] framing ZOOM_REACH degrees around the guide and the picks' figures. */
  zoom: [number, number, number];
  /** Compass points on the dome rim: [label, x, y]. */
  cardinals: [string, number, number][];
}

/** Geometry for tonight's guide (ID from the schedule) and picks at an exact place. */
export function nightGeometry(lat: number, lon: number, date: string, guideId: string, picks: readonly string[]): NightGeometry {
  const sky = new SkyAt(lat, lon, date);
  const isStar = guideId.startsWith("HIP ");
  let ra: number, dec: number, mag: number;
  if (isStar) {
    const s = star(Number(guideId.slice(4)));
    if (!s) throw new Error(`Unknown guide star ${guideId}`);
    [, ra, dec, mag] = s;
  } else {
    [ra, dec] = sky.planet(guideId);
    mag = Illumination(guideId as Body, sky.time).mag;
  }
  const [gAlt, gAz] = sky.altaz(ra, dec);

  /** Whole sky as seen lying on your back: zenith in the centre, the guide's direction at the bottom. */
  const dome = (alt: number, az: number): XY => {
    const r = deg(2 * Math.tan(rad(90 - alt) / 2));
    const t = rad(az - gAz);
    return [r * Math.sin(t), r * Math.cos(t)];
  };
  const domeOf = (p: Point): XY => dome(...sky.altaz(p[0], p[1]));
  const onDome = (s: Star): [number, number, number] | null => {
    const [alt, az] = sky.altaz(s[1], s[2]);
    return alt >= 0 ? [...dome(alt, az), s[3]] : null;
  };

  const cards = picks.map((id): CardGeometry => {
    const c = constellation(id);
    const pc = skyData.pool.find((p) => p.id === id);
    if (!c || !pc) throw new Error(`Unknown pool constellation ${id}`);
    const pts = distinctPoints(c.lines);
    const [cra, cdec] = centerOf(pts);
    const [calt, caz] = sky.altaz(cra, cdec);
    const lines = c.lines.map((seg) => seg.map(([pra, pdec]) => proj(...sky.altaz(pra, pdec), calt, caz)));
    const xs = lines.flat().map((p) => p[0]);
    const ys = lines.flat().map((p) => p[1]);
    const half = (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2) * 1.3 + 2;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const own = new Set(c.stars);
    const stars: CardGeometry["stars"] = [];
    for (const s of skyData.stars) {
      if (s[3] > CARD_MAX_MAG || sepDeg(s[1], s[2], cra, cdec) > half * 1.6 + 3) continue;
      const [x, y] = proj(...sky.altaz(s[1], s[2]), calt, caz);
      if (Math.abs(x - cx) <= half && Math.abs(y - cy) <= half) stars.push([x, y, s[3], own.has(s[0]) ? 1 : 0]);
    }
    const b = star(pc.brightest)!;
    const [balt, baz] = sky.altaz(b[1], b[2]);
    return {
      id,
      box: [cx - half, cy - half, 2 * half],
      lines,
      stars,
      skyLines: c.lines.map((seg) => seg.map(domeOf)),
      skyCenter: dome(calt, caz),
      skyOwn: c.stars.map((h) => star(h)!).map((s) => [...domeOf([s[1], s[2]]), s[3]]),
      alt: calt,
      az: caz,
      where: where(calt, caz),
      brightest: { hip: pc.brightest, alt: balt, az: baz, where: where(balt, baz) },
    };
  });

  const skyStars = skyData.stars.filter((s) => s[3] <= SKY_MAX_MAG).map(onDome).filter((s) => s !== null);
  const figureHips = new Set([...skyData.pool, ...skyData.others].flatMap((c) => c.stars));
  const figureStars = skyData.stars.filter((s) => figureHips.has(s[0])).map(onDome).filter((s) => s !== null);

  const include = picks.flatMap((id) => constellation(id)!.lines.flat().map(domeOf));
  const zoom = zoomBox(dome, gAlt, gAz, ZOOM_REACH, 0.06, include);
  const cardinals = (
    [["N", 0], ["NE", 45], ["E", 90], ["SE", 135], ["S", 180], ["SW", 225], ["W", 270], ["NW", 315]] as const
  ).map(([n, az]): [string, number, number] => [n, ...dome(0, az)]);

  return {
    guide: { id: guideId, kind: isStar ? "star" : "body", ra, dec, mag, alt: gAlt, az: gAz, where: where(gAlt, gAz), xy: dome(gAlt, gAz) },
    cards,
    dome: DOME,
    skyStars,
    figureStars,
    zoom,
    cardinals,
  };
}

/** Distinct stick-figure points, in first-seen order. */
export function distinctPoints(lines: readonly Point[][]): Point[] {
  const seen = new Map<string, Point>();
  for (const p of lines.flat()) if (!seen.has(`${p[0]},${p[1]}`)) seen.set(`${p[0]},${p[1]}`, p);
  return [...seen.values()];
}

/**
 * Square dome box covering everything within `reach` degrees of the guide, widened if needed so
 * every point in `include` fits.
 */
function zoomBox(
  dome: (alt: number, az: number) => XY,
  gAlt: number,
  gAz: number,
  reach: number,
  pad: number,
  include: XY[],
): [number, number, number] {
  const pts: XY[] = [dome(gAlt, gAz), ...include];
  const a1 = rad(gAlt);
  const dd = rad(reach);
  for (let bearing = 0; bearing < 360; bearing += 5) {
    const b = rad(bearing);
    const a2 = Math.asin(Math.sin(a1) * Math.cos(dd) + Math.cos(a1) * Math.sin(dd) * Math.cos(b));
    const z2 = gAz + deg(Math.atan2(Math.sin(b) * Math.sin(dd) * Math.cos(a1), Math.cos(dd) - Math.sin(a1) * Math.sin(a2)));
    pts.push(dome(Math.max(deg(a2), 0), z2));
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const side = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * (1 + 2 * pad);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return [cx - side / 2, cy - side / 2, side];
}
