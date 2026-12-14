import { constellation } from "../data";
import { distinctPoints } from "./geometry";
import { centerOf, sepDeg } from "./sphere";

/** Location tier: the allowed miss is half the figure's radius, kept within these bounds (degrees). */
export const PASS_MIN = 4;
export const PASS_MAX = 12;

/** Angle in degrees from a figure's center (as the card and sky views use it) to its farthest stick-figure vertex. */
export function figureRadius(id: string): number {
  const c = constellation(id);
  if (!c) throw new Error(`Unknown constellation ${id}`);
  const pts = distinctPoints(c.lines);
  const [ra, dec] = centerOf(pts);
  return Math.max(...pts.map((p) => sepDeg(ra, dec, p[0], p[1])));
}

/** How far (degrees) a placement may miss the figure's center and still count as correct. */
export function passDistance(id: string): number {
  return Math.min(PASS_MAX, Math.max(PASS_MIN, figureRadius(id) / 2));
}
