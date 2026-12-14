import facts from "./generated/facts.json";
import places from "./generated/places.json";
import sky from "./generated/sky.json";
import type { Constellation, Facts, Place, PoolConstellation, SkyData, Star } from "./types";

export type * from "./types";

export const skyData = sky as unknown as SkyData;
/** Verified card-back facts for every pool constellation, from content/facts.yaml. */
export const factsData = facts as Facts;
/** Time-zone cities, sorted by name. */
export const placesData = places as Place[];

const starByHip = new Map<number, Star>(skyData.stars.map((s) => [s[0], s]));
const poolById = new Map<string, PoolConstellation>(skyData.pool.map((c) => [c.id, c]));
const constellationById = new Map<string, Constellation>(
  [...skyData.pool, ...skyData.others].map((c) => [c.id, c]),
);

export function star(hip: number): Star | undefined {
  return starByHip.get(hip);
}

/** A star's proper name, or undefined if it has none. */
export function starName(hip: number): string | undefined {
  return skyData.names[hip];
}

/** IAU name, else designation plus the constellation's genitive ("β Monocerotis"), else "HIP <number>". */
export function starLabel(hip: number): string {
  const name = skyData.names[hip];
  if (name) return name;
  const desig = skyData.desigs[hip];
  const con = skyData.starCons[hip];
  const gen = con ? constellationById.get(con)?.genitive : undefined;
  return desig && gen ? `${desig} ${gen}` : `HIP ${hip}`;
}

export function poolConstellation(id: string): PoolConstellation | undefined {
  return poolById.get(id);
}

export function constellation(id: string): Constellation | undefined {
  return constellationById.get(id);
}
