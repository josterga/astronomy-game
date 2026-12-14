/** Latitude bands are 5° apart, from 90S to 90N; each band shares one puzzle schedule. */
export const BAND_STEP = 5;

/** All band latitudes in degrees, south to north. */
export const BANDS: readonly number[] = Array.from(
  { length: 180 / BAND_STEP + 1 },
  (_, i) => -90 + i * BAND_STEP,
);

/** Band label as used in schedule file names and the share text: 35N, 0N, 30S. */
export function bandLabel(band: number): string {
  return `${Math.abs(band)}${band < 0 ? "S" : "N"}`;
}

/**
 * The band for a latitude in degrees: the nearest multiple of 5°, with an exact
 * half step rounded away from the equator (37.5 → 40, −37.5 → −40).
 */
export function bandFor(latitude: number): number {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new RangeError(`Latitude out of range: ${latitude}`);
  }
  const band = Math.sign(latitude) * Math.round(Math.abs(latitude) / BAND_STEP) * BAND_STEP;
  return band === 0 ? 0 : band;
}
