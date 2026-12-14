import type { BandSchedule, ScheduledNight } from "../engine/schedule";

/** Fetch one band's schedule (e.g. "35N"), built into public/puzzles/ by `npm run data`. */
export async function loadSchedule(band: string): Promise<BandSchedule> {
  const res = await fetch(`${import.meta.env.BASE_URL}puzzles/${band}.json`);
  if (!res.ok) throw new Error(`No schedule for band ${band} (${res.status})`);
  return (await res.json()) as BandSchedule;
}

/** The scheduled night for an evening date, or undefined outside the schedule. */
export function nightOn(schedule: BandSchedule, date: string): ScheduledNight | undefined {
  const i = Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${schedule.start}T00:00:00Z`)) / 86_400_000);
  const night = schedule.nights[i];
  return night?.date === date ? night : undefined;
}
