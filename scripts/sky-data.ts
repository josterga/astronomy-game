import type {
  Constellation,
  ConstellationType,
  Difficulty,
  Point,
  PoolConstellation,
  SkyData,
  Star,
} from "../src/data/types.ts";

/** The d3-celestial files the assets are built from. */
export interface SkySources {
  stars: { features: { id: number | string; properties: { mag: number; bv?: string }; geometry: { coordinates: number[] } }[] };
  starnames: Record<string, { desig?: string; c?: string }>;
  constellations: { features: { id: string; properties: { name: string; gen: string; rank: string } }[] };
  lines: { features: { id: string; geometry: { coordinates: number[][][] } }[] };
  /** IAU Catalog of Star Names (WGSN), IAU-CSN.txt. */
  iauNames: string;
}

export interface TypeRow {
  id: string;
  figure: string;
  type: ConstellationType;
  difficulty: Difficulty;
}

/** Stars brighter than this are kept for card backgrounds and the sky view. */
export const MAX_MAG = 5.0;
/** The constellation pool: d3-celestial ranks 1 and 2. */
export const POOL_MAX_RANK = 2;
/** A stick-figure vertex within this many degrees of a catalogue star is that star. */
export const MATCH_DEG = 0.05;

/**
 * Mira (ο Ceti) is missing from stars.6.json. It is variable (about 2 to 10); 3.5 is a typical
 * brightness near maximum, and its position is the IAU catalog's.
 */
export const MIRA: Star = [10826, 34.836617, -2.97764, 3.5, null];

/** d3-celestial labels that differ from the IAU's. */
export const CONSTELLATION_FIXES: Record<string, { name?: string; genitive?: string }> = {
  CrA: { name: "Corona Australis", genitive: "Coronae Australis" },
  Cru: { genitive: "Crucis" },
  Ser: { name: "Serpens" },
};

/** {hip: name} from IAU-CSN.txt: fixed-width rows, name in columns 19–36, HIP fifth from the end. */
export function parseIauNames(text: string): Map<number, string> {
  const out = new Map<number, string>();
  for (const line of text.split("\n")) {
    if (!line.trim() || line[0] === "#" || line[0] === "$") continue;
    const hip = line.replaceAll("*", " ").trim().split(/\s+/).at(-5);
    if (hip && hip !== "_") out.set(Number(hip), line.slice(18, 36).trim());
  }
  return out;
}

/** d3-celestial lost the υ in a few designations ("undefined3" for υ³ Eridani). */
export function fixDesig(desig: string): string {
  return desig.replaceAll("undefined", "υ");
}

/** d3-celestial stores right ascension as longitude in −180..180°. */
export function raDeg(lon: number): number {
  const r = lon % 360;
  return r < 0 ? r + 360 : r;
}

export function sepDeg(ra1: number, dec1: number, ra2: number, dec2: number): number {
  const rad = Math.PI / 180;
  const c =
    Math.sin(dec1 * rad) * Math.sin(dec2 * rad) +
    Math.cos(dec1 * rad) * Math.cos(dec2 * rad) * Math.cos((ra1 - ra2) * rad);
  return Math.acos(Math.max(-1, Math.min(1, c))) / rad;
}

/** Rows of the type table in docs/constellation-types.md. */
export function parseTypes(markdown: string): TypeRow[] {
  const row = /^\| (\w{3}) \| [^|]+ \| ([^|]+) \| (Animal|Person|Creature|Object) \| (Starter|Core|Faint) \|/gm;
  return [...markdown.matchAll(row)].map((m) => ({
    id: m[1]!,
    figure: m[2]!.trim(),
    type: m[3] as ConstellationType,
    difficulty: m[4] as Difficulty,
  }));
}

export interface BuildReport {
  /** Stick-figure vertices with no catalogue star within MATCH_DEG, by constellation. */
  unmatched: Record<string, number>;
}

export function buildSkyData(src: SkySources, types: TypeRow[]): { data: SkyData; report: BuildReport } {
  const catalog: Star[] = src.stars.features.map((f) => {
    const [lon, dec] = f.geometry.coordinates as [number, number];
    const bv = f.properties.bv === undefined || f.properties.bv === "" ? null : Number(f.properties.bv);
    return [Number(f.id), raDeg(lon), dec, f.properties.mag, Number.isFinite(bv) ? bv : null];
  });
  if (!catalog.some((s) => s[0] === MIRA[0])) catalog.push(MIRA);

  // 1° grid for vertex matching
  const grid = new Map<string, Star[]>();
  const cell = (ra: number, dec: number) => `${Math.floor(ra)}:${Math.floor(dec + 90)}`;
  for (const s of catalog) {
    const k = cell(s[1], s[2]);
    const list = grid.get(k);
    if (list) list.push(s);
    else grid.set(k, [s]);
  }
  const starAt = (ra: number, dec: number): Star | undefined => {
    let best: Star | undefined;
    let bestSep = MATCH_DEG;
    for (let dra = -1; dra <= 1; dra++) {
      for (let ddec = -1; ddec <= 1; ddec++) {
        const k = `${(Math.floor(ra) + dra + 360) % 360}:${Math.floor(dec + 90) + ddec}`;
        for (const s of grid.get(k) ?? []) {
          const d = sepDeg(ra, dec, s[1], s[2]);
          if (d < bestSep) {
            best = s;
            bestSep = d;
          }
        }
      }
    }
    return best;
  };

  const meta = new Map(src.constellations.features.map((f) => [f.id, f.properties]));
  const typeById = new Map(types.map((t) => [t.id, t]));
  const unmatched: Record<string, number> = {};
  const figureHips = new Set<number>();
  const pool: PoolConstellation[] = [];
  const others: Constellation[] = [];

  // Serpens comes as two features (head and tail); their segments are joined under one ID.
  const segmentsById = new Map<string, number[][][]>();
  for (const f of src.lines.features) {
    segmentsById.set(f.id, [...(segmentsById.get(f.id) ?? []), ...f.geometry.coordinates]);
  }

  for (const [id, segments] of [...segmentsById].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const m = meta.get(id);
    if (!m) throw new Error(`Stick figure ${id} has no constellation entry`);
    const lines: Point[][] = segments.map((seg) => seg.map(([lon, dec]) => [raDeg(lon!), dec!] as Point));
    const hips = new Set<number>();
    for (const [ra, dec] of lines.flat()) {
      const s = starAt(ra, dec);
      if (s) hips.add(s[0]);
      else unmatched[id] = (unmatched[id] ?? 0) + 1;
    }
    hips.forEach((h) => figureHips.add(h));
    const base: Constellation = {
      id,
      name: CONSTELLATION_FIXES[id]?.name ?? m.name,
      genitive: CONSTELLATION_FIXES[id]?.genitive ?? m.gen,
      rank: Number(m.rank),
      lines,
      stars: [...hips].sort((a, b) => a - b),
    };
    if (base.rank <= POOL_MAX_RANK) {
      const t = typeById.get(id);
      if (!t) throw new Error(`Pool constellation ${id} has no row in docs/constellation-types.md`);
      const own = catalog.filter((s) => src.starnames[String(s[0])]?.c === id);
      const top = own.sort((a, b) => a[3] - b[3] || a[0] - b[0])[0];
      if (!top) throw new Error(`Pool constellation ${id} has no catalogued stars`);
      pool.push({ ...base, type: t.type, figure: t.figure, difficulty: t.difficulty, brightest: top[0] });
    } else {
      others.push(base);
    }
  }

  const poolIds = new Set(pool.map((c) => c.id));
  for (const t of types) {
    if (!poolIds.has(t.id)) throw new Error(`Type row ${t.id} is not a pool constellation`);
  }

  const stars = catalog
    .filter((s) => s[3] <= MAX_MAG || figureHips.has(s[0]))
    .sort((a, b) => a[3] - b[3] || a[0] - b[0]);
  const iau = parseIauNames(src.iauNames);
  const names: Record<string, string> = {};
  const desigs: Record<string, string> = {};
  const starCons: Record<string, string> = {};
  for (const [hip] of stars) {
    const name = iau.get(hip);
    const info = src.starnames[String(hip)];
    if (name) names[hip] = name;
    if (info?.desig) desigs[hip] = fixDesig(info.desig);
    if (info?.c) starCons[hip] = info.c;
  }

  return { data: { stars, maxMag: MAX_MAG, names, desigs, starCons, pool, others }, report: { unmatched } };
}
