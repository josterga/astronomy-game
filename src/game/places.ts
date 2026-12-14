import { placesData } from "../data";
import type { Place } from "../data/types";
import { sepDeg } from "../engine/sphere";

/** The time-zone city for an IANA zone, e.g. "America/Los_Angeles" → Los Angeles. */
export function placeForZone(tz: string, places: readonly Place[] = placesData): Place | undefined {
  return places.find((p) => p.tz === tz);
}

/** The closest time-zone city to a point: a coarse place name that doesn't reveal where the player is. */
export function nearestPlace(lat: number, lon: number, places: readonly Place[] = placesData): Place {
  let best = places[0]!, bestSep = Infinity;
  for (const p of places) {
    const s = sepDeg(lon, lat, p.lon, p.lat);
    if (s < bestSep) [best, bestSep] = [p, s];
  }
  return best;
}
