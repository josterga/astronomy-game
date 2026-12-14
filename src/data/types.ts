/** Compact sky assets built by `scripts/build-data.ts` from d3-celestial. */

export type ConstellationType = "Animal" | "Person" | "Creature" | "Object";
export type Difficulty = "Starter" | "Core" | "Faint";

/** [hip, ra (0–360°), dec (°), magnitude, B−V colour index or null] */
export type Star = [hip: number, ra: number, dec: number, mag: number, bv: number | null];

/** [ra (0–360°), dec (°)] */
export type Point = [ra: number, dec: number];

export interface Constellation {
  id: string;
  name: string;
  /** Latin genitive, for star designations: "Monocerotis" in "β Monocerotis". */
  genitive: string;
  /** d3-celestial rank: 1 most familiar, 3 obscure. */
  rank: number;
  /** Stick figure as line segments, vertices exactly as in d3-celestial. */
  lines: Point[][];
  /** Hipparcos numbers of the catalogue stars at the figure's vertices. */
  stars: number[];
}

/** A constellation in the game's pool, with its curated labels. */
export interface PoolConstellation extends Constellation {
  type: ConstellationType;
  figure: string;
  difficulty: Difficulty;
  /** Hipparcos number of the constellation's brightest catalogued star; ties go to the lower number. */
  brightest: number;
}

export interface SkyData {
  /** Every star of magnitude `maxMag` or brighter, plus every stick-figure star, brightest first. */
  stars: Star[];
  maxMag: number;
  /** IAU (WGSN) star names by Hipparcos number, e.g. 24436 → "Rigel". */
  names: Record<string, string>;
  /** Bayer or Flamsteed designations by Hipparcos number, e.g. "α". */
  desigs: Record<string, string>;
  /** Each star's constellation ID by Hipparcos number. */
  starCons: Record<string, string>;
  /** Pool constellations, sorted by ID. */
  pool: PoolConstellation[];
  /** All other constellations, sorted by ID. */
  others: Constellation[];
}

/** A time-zone city from tzdb's zone.tab. */
export interface Place {
  /** IANA time zone, e.g. "America/Los_Angeles". */
  tz: string;
  /** The zone's principal city, e.g. "Los Angeles". */
  name: string;
  /** ISO 3166 country code. */
  country: string;
  lat: number;
  lon: number;
}

/** Written card-back facts: constellation ID → slot → lines. */
export type Facts = Record<string, { story: string[]; spot: string[] }>;
