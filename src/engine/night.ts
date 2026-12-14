import { Body, Observer, SearchRiseSet } from "astronomy-engine";

/** Where no sunrise falls in the past day (polar summer or winter), the new puzzle starts at this local solar hour. */
export const POLAR_START_HOUR = 6;

/** Calendar date at local solar time (UT shifted by longitude / 15 hours), YYYY-MM-DD. */
export function localSolarDate(instant: Date, lon: number): string {
  return new Date(instant.getTime() + (lon / 15) * 3_600_000).toISOString().slice(0, 10);
}

/**
 * The evening date of the puzzle being played at `now`. A puzzle covers one night and a new one
 * starts at local sunrise, so at 1am the puzzle is still the previous evening's.
 */
export function nightDate(now: Date, lat: number, lon: number): string {
  const sunrise = SearchRiseSet(Body.Sun, new Observer(lat, lon, 0), +1, now, -1);
  if (sunrise) return localSolarDate(sunrise.date, lon);
  return localSolarDate(new Date(now.getTime() - POLAR_START_HOUR * 3_600_000), lon);
}
