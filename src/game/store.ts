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
  /** Answering time so far, milliseconds (src/game/clock.ts). */
  ms?: number;
}

const KEYS = { location: "noctle.location", progress: "noctle.progress" } as const;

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
}

/**
 * Whether the player may change location on the night of `date`: not on the night it was set,
 * and not once tonight's puzzle has been started. A change waits for the next puzzle day.
 */
export function canChangeLocation(loc: SavedLocation, progress: Progress, date: string): boolean {
  return loc.setFor !== date && progress.cards.length === 0;
}
