import { Body, Observer, SearchRiseSet } from "astronomy-engine";
import { factsData, poolConstellation } from "../data";
import type { ConstellationType } from "../data/types";
import { loadSchedule, nightOn } from "../data/schedule";
import { bandFor, bandLabel } from "../engine/band";
import { passDistance } from "../engine/figure";
import { nightGeometry, observingTime, type CardGeometry, type GuideGeometry, type NightGeometry } from "../engine/geometry";
import { nightDate } from "../engine/night";
import type { ScheduledNight } from "../engine/schedule";

export interface Choice {
  id: string;
  name: string;
  figure: string;
}

/** One constellation card, everything the UI needs to play it. */
export interface TonightCard {
  id: string;
  name: string;
  figure: string;
  type: ConstellationType;
  /** The 4 name chips, sorted by name. */
  choices: Choice[];
  geo: CardGeometry;
  facts: { stars: string; story: string; spot: string };
  /** Allowed miss on the location tier, degrees. */
  pass: number;
}

export interface Tonight {
  /** Evening date, YYYY-MM-DD. */
  date: string;
  /** Band label for files and storage: "35N". */
  band: string;
  /** Band as shown to the player: "35°N". */
  bandShown: string;
  /** The observing time (9pm local solar time) in the player's clock time, e.g. "8:59 PM". */
  time: string;
  guide: GuideGeometry & { name: string };
  cards: TonightCard[];
  geo: NightGeometry;
  /** When the next puzzle starts (next local sunrise), or null where the Sun doesn't rise. */
  next: Date | null;
}

const choice = (id: string): Choice => {
  const c = poolConstellation(id);
  if (!c) throw new Error(`Unknown pool constellation ${id}`);
  return { id, name: c.name, figure: c.figure };
};

/** Tonight's puzzle from a scheduled night, at the player's exact place. */
export function buildTonight(lat: number, lon: number, night: ScheduledNight, band: number, now: Date): Tonight | null {
  if (!night.guide || !night.picks || !night.name || !night.kind) return null;
  const ids = night.picks.map((p) => p.id);
  const geo = nightGeometry(lat, lon, night.date, night.guide, ids);
  const cards = night.picks.map((p, i): TonightCard => {
    const c = poolConstellation(p.id)!;
    const f = factsData[p.id];
    if (!f) throw new Error(`No facts for ${p.id}`);
    return {
      id: p.id,
      name: c.name,
      figure: c.figure,
      type: c.type,
      choices: p.choices.map(choice).sort((a, b) => a.name.localeCompare(b.name)),
      geo: geo.cards[i]!,
      facts: { stars: `${c.stars.length} stars make up its figure.`, story: f.story[0]!, spot: f.spot[0]! },
      pass: passDistance(p.id),
    };
  });
  const sunrise = SearchRiseSet(Body.Sun, new Observer(lat, lon, 0), +1, now, 2);
  return {
    date: night.date,
    band: bandLabel(band),
    bandShown: `${Math.abs(band)}°${band < 0 ? "S" : "N"}`,
    time: observingTime(night.date, lon).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    guide: { ...geo.guide, name: night.name },
    cards,
    geo,
    next: sunrise ? sunrise.date : null,
  };
}

/** Load tonight's puzzle for a place at time `now`, or null if the schedule has none. */
export async function loadTonight(lat: number, lon: number, now = new Date()): Promise<Tonight | null> {
  const band = bandFor(lat);
  const date = nightDate(now, lat, lon);
  const night = nightOn(await loadSchedule(bandLabel(band)), date);
  return night ? buildTonight(lat, lon, night, band, now) : null;
}
