import { formatTime } from "./clock";

/** Share-text marks for a right and a wrong answer. */
export const MARK_RIGHT = "⭐";
export const MARK_WRONG = "▫️";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A night by its two dates: "Dec 14–15", or "Dec 31–Jan 1" across a month. */
export function nightLabel(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const e = new Date(d.getTime() + 86_400_000);
  const first = `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
  return e.getUTCMonth() === d.getUTCMonth() ? `${first}–${e.getUTCDate()}` : `${first}–${MONTHS[e.getUTCMonth()]} ${e.getUTCDate()}`;
}

export const marksText = (marks: readonly boolean[]): string => marks.map((m) => (m ? MARK_RIGHT : MARK_WRONG)).join("");

export interface ShareInput {
  date: string;
  place: string;
  band: string;
  guideName: string;
  guideKind: "body" | "star";
  /** One list of tier results per constellation, in play order. */
  marks: readonly (readonly boolean[])[];
  url: string;
  /** Answering time, milliseconds; shown as "⏱ 1:42" after the marks. */
  ms?: number;
}

/**
 * The share text: night, place, and band; the guide, one mark per tier per constellation, and the time; the URL.
 * A star guide is marked ✦ so it doesn't read as a right answer.
 */
export function shareText(s: ShareInput): string {
  const icon = s.guideKind === "body" ? "🪐" : "✦";
  const time = s.ms === undefined ? "" : ` · ⏱ ${formatTime(s.ms)}`;
  return `Noctle ${nightLabel(s.date)} · 📍 ${s.place}, ${s.band}\n${icon} ${s.guideName} · ${s.marks.map(marksText).join(" ")}${time}\n${s.url}`;
}
