/** What the app keeps on the device, in localStorage under the `noctle.` keys. */

export interface SavedLocation {
  lat: number;
  lon: number;
  /** "gps": the browser's location; "zone": the time-zone city, from the browser's time zone or picked. */
  source: "gps" | "zone";
  /** Place name for the header and share text: the nearest or chosen time-zone city. */
  place: string;
  /** Evening date of the puzzle night the location was set on; it can't change again until the next night. */
  setFor?: string;
}

/** A player's answers on one card, as given: enough to replay the card exactly. */
export interface CardAnswers {
  type?: string;
  name?: string;
  /** Where the outline was locked in, on the dome. */
  drop?: [number, number];
}

export interface Progress {
  date: string;
  band: string;
  cards: CardAnswers[];
}

export interface Streak {
  /** Evening date of the last finished night, or null. */
  last: string | null;
  count: number;
}

const KEYS = { location: "noctle.location", progress: "noctle.progress", streak: "noctle.streak" } as const;

function read<T>(store: Storage, key: string): T | null {
  try {
    const v = store.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

export class Store {
  constructor(private readonly store: Storage = localStorage) {}

  location(): SavedLocation | null {
    return read<SavedLocation>(this.store, KEYS.location);
  }
  setLocation(loc: SavedLocation): void {
    this.store.setItem(KEYS.location, JSON.stringify(loc));
  }

  /** Saved answers for this night and band, or an empty start. */
  progress(date: string, band: string): Progress {
    const p = read<Progress>(this.store, KEYS.progress);
    return p && p.date === date && p.band === band ? p : { date, band, cards: [] };
  }
  setProgress(p: Progress): void {
    this.store.setItem(KEYS.progress, JSON.stringify(p));
  }

  streak(): Streak {
    return read<Streak>(this.store, KEYS.streak) ?? { last: null, count: 0 };
  }
  setStreak(s: Streak): void {
    this.store.setItem(KEYS.streak, JSON.stringify(s));
  }
}

const dayBefore = (date: string): string => new Date(Date.parse(`${date}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

/** The streak after finishing the night of `date`: one more if the night before was finished, else 1. */
export function finishNight(s: Streak, date: string): Streak {
  if (s.last === date) return s;
  return { last: date, count: s.last === dayBefore(date) ? s.count + 1 : 1 };
}

/** The streak to show on the night of `date`: it holds until a night is missed. */
export function currentStreak(s: Streak, date: string): number {
  return s.last === date || s.last === dayBefore(date) ? s.count : 0;
}

/**
 * Whether the player may change location on the night of `date`: not on the night it was set,
 * and not once tonight's puzzle has been started. A change waits for the next puzzle day.
 */
export function canChangeLocation(loc: SavedLocation, progress: Progress, date: string): boolean {
  return loc.setFor !== date && progress.cards.length === 0;
}
