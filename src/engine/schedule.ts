import { starLabel } from "../data";
import { BANDS, bandLabel } from "./band";
import { run, SCHEDULE_START } from "./puzzles";

/** Nights per schedule build. */
export const SCHEDULE_NIGHTS = 1100;

export interface ScheduledNight {
  date: string;
  /** Guide ID ("HIP 32349" or a planet name), or null on a night with no puzzle. */
  guide: string | null;
  name?: string;
  kind?: "body" | "star";
  /** Constellations in play order, each with its 4 name choices. */
  picks?: { id: string; choices: string[] }[];
}

export interface BandSchedule {
  band: string;
  start: string;
  nights: ScheduledNight[];
}

/** One band's schedule, in the same shape as research/engine-spike/schedule.py writes. */
export function bandSchedule(band: number, start = SCHEDULE_START, nights = SCHEDULE_NIGHTS): BandSchedule {
  return {
    band: bandLabel(band),
    start,
    nights: run(band, start, nights).map((x): ScheduledNight => {
      if (!x.guide) return { date: x.date, guide: null };
      const g = x.guide;
      return {
        date: x.date,
        guide: g.id,
        name: g.kind === "star" ? starLabel(Number(g.id.slice(4))) : g.id,
        kind: g.kind,
        picks: x.picks.map((id) => ({ id, choices: x.choices[id]! })),
      };
    }),
  };
}

export function allSchedules(start = SCHEDULE_START, nights = SCHEDULE_NIGHTS): BandSchedule[] {
  return BANDS.map((b) => bandSchedule(b, start, nights));
}
