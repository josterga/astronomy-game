import type { Place } from "../src/data/types.ts";

/** "+340308" → 34.0522: ±DDMM or ±DDMMSS (latitude), ±DDDMM or ±DDDMMSS (longitude). */
function dms(text: string, degDigits: number): number {
  const sign = text[0] === "-" ? -1 : 1;
  const d = text.slice(1);
  const deg = Number(d.slice(0, degDigits));
  const min = Number(d.slice(degDigits, degDigits + 2));
  const sec = d.length > degDigits + 2 ? Number(d.slice(degDigits + 2, degDigits + 4)) : 0;
  return sign * (deg + min / 60 + sec / 3600);
}

/**
 * Time-zone cities from tzdb's zone.tab (public domain): one row per zone, with the zone's
 * principal city and its coordinates. The city name is the zone ID's last part, underscores as spaces.
 */
export function parseZoneTab(text: string): Place[] {
  const out: Place[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [cc, coords, tz] = line.split("\t");
    const m = coords?.match(/^([+-]\d+)([+-]\d+)$/);
    if (!cc || !tz || !m) continue;
    const [, la, lo] = m as unknown as [string, string, string];
    out.push({
      tz,
      name: tz.split("/").at(-1)!.replaceAll("_", " "),
      country: cc,
      lat: Math.round(dms(la, 2) * 1e4) / 1e4,
      lon: Math.round(dms(lo, 3) * 1e4) / 1e4,
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
