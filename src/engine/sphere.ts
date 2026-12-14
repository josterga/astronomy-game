/**
 * Spherical astronomy helpers. Degree–radian conversion and the order of operations follow
 * Python's `math.radians` / `math.degrees` so results match the reference to the last bit
 * wherever the underlying functions agree.
 */
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export const rad = (deg: number): number => deg * DEG_TO_RAD;
export const deg = (r: number): number => r * RAD_TO_DEG;

/** Python's float modulo: the result takes the sign of the divisor. */
export function pyMod(a: number, m: number): number {
  const r = a % m;
  return r !== 0 && r < 0 !== m < 0 ? r + m : r;
}

/** Angular separation in degrees. */
export function sepDeg(ra1: number, dec1: number, ra2: number, dec2: number): number {
  const r1 = rad(ra1), d1 = rad(dec1), r2 = rad(ra2), d2 = rad(dec2);
  const c = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(r1 - r2);
  return deg(Math.acos(Math.max(-1, Math.min(1, c))));
}

/** Mean direction of (ra, dec) points, as [ra, dec]. Points are summed in the order given. */
export function centerOf(points: readonly (readonly [number, number])[]): [number, number] {
  let x = 0, y = 0, z = 0;
  for (const [ra, dec] of points) {
    const r = rad(ra), d = rad(dec);
    x += Math.cos(d) * Math.cos(r);
    y += Math.cos(d) * Math.sin(r);
    z += Math.sin(d);
  }
  return [pyMod(deg(Math.atan2(y, x)), 360), deg(Math.atan2(z, Math.hypot(x, y)))];
}

/** Altitude in degrees of (ra, dec) for local sidereal time `lst` (degrees) and latitude `lat`. No refraction. */
export function altOf(ra: number, dec: number, lst: number, lat: number): number {
  const H = rad(lst - ra), p = rad(lat), d = rad(dec);
  return deg(Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H)));
}
