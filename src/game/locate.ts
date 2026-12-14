import { deg, rad } from "../engine/sphere";

/**
 * A point on the dome (zenith at the origin, the guide's direction at the bottom) back to
 * [altitude, azimuth] in degrees. Inverse of the dome projection in nightGeometry.
 */
export function domeToAltAz([x, y]: readonly [number, number], guideAz: number): [number, number] {
  const r = rad(Math.hypot(x, y));
  return [90 - deg(2 * Math.atan(r / 2)), (guideAz + deg(Math.atan2(x, y)) + 360) % 360];
}

/** Angle in degrees between two [altitude, azimuth] directions. */
export function altAzSep([a1, z1]: readonly [number, number], [a2, z2]: readonly [number, number]): number {
  const c = Math.sin(rad(a1)) * Math.sin(rad(a2)) + Math.cos(rad(a1)) * Math.cos(rad(a2)) * Math.cos(rad(z1 - z2));
  return deg(Math.acos(Math.max(-1, Math.min(1, c))));
}

/** How far (degrees) a drop on the dome is from a figure's center at [alt, az]. */
export function missDegrees(drop: readonly [number, number], center: readonly [number, number], guideAz: number): number {
  return altAzSep(domeToAltAz(drop, guideAz), center);
}

export type Closeness = "spot-on" | "close" | "nearly" | "far";

/**
 * How close a placement was, for the feedback words. "spot-on" and "close" are both correct
 * (within the pass distance); "nearly" is within twice it. Scoring itself is `miss <= pass`.
 */
export function closeness(miss: number, pass: number): Closeness {
  if (miss <= pass / 2) return "spot-on";
  if (miss <= pass) return "close";
  if (miss <= 2 * pass) return "nearly";
  return "far";
}
