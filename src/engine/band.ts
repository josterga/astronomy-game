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
