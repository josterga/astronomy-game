/**
 * Check the written card-back facts in `content/facts.yaml` against the style guide in
 * docs/fact-cards.md, and reduce them to the text the app shows.
 */
import { parse } from "yaml";

/** Slots every listed constellation must fill. */
export const REQUIRED_SLOTS = ["story", "spot"] as const;
export type Slot = (typeof REQUIRED_SLOTS)[number];

export const MAX_CHARS = 120;
export const MAX_SENTENCES = 2;
export const MAX_GRADE = 7;

/** Written facts the app loads: constellation ID → slot → lines. */
export type Facts = Record<string, Record<Slot, string[]>>;

interface Line {
  text: string;
  source: string;
  status: string;
  checked: string;
}

/** The style guide's color words by B−V color index: [lowest bv, words allowed]. Bands start at their lowest value. */
export const COLOR_BANDS: [number, string[]][] = [
  [-Infinity, ["blue-white"]],
  [0.0, ["white"]],
  [0.3, ["yellow-white"]],
  [0.6, ["yellow"]],
  [0.95, ["orange"]],
  [1.4, ["orange", "red"]],
];

export function colorWords(bv: number): string[] {
  let words: string[] = [];
  for (const [from, w] of COLOR_BANDS) if (bv >= from) words = w;
  return words;
}

const COLOR_RE = /(?<![\w-])(blue-white|yellow-white|white|yellow|orange|red)\s+([A-Z][a-z]+)/gi;

/** Syllables in one word, by vowel groups; good enough for a reading-level gate. */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return /\d/.test(word) ? 1 : 0;
  let n = (w.match(/[aeiouy]+/g) ?? []).length;
  if (w.length > 2 && w.endsWith("e") && !w.endsWith("le") && !w.endsWith("ee")) n--;
  if (/[^aeiouy]ed$/.test(w) && !/[td]ed$/.test(w)) n--;
  return Math.max(1, n);
}

export function sentences(text: string): number {
  return text.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim()).length;
}

/** Flesch-Kincaid grade level. Hyphenated words count as one word. */
export function fkGrade(text: string): number {
  const words = text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
  const syl = words.reduce((n, w) => n + w.split("-").reduce((m, part) => m + syllables(part), 0), 0);
  return 0.39 * (words.length / sentences(text)) + 11.8 * (syl / words.length) - 15.59;
}

/** Style-guide problems in one line of text, as messages. */
export function lineProblems(text: string, bvByName: Map<string, number>): string[] {
  const out: string[] = [];
  if (text.length > MAX_CHARS) out.push(`${text.length} characters (max ${MAX_CHARS})`);
  if (sentences(text) > MAX_SENTENCES) out.push(`${sentences(text)} sentences (max ${MAX_SENTENCES})`);
  if (/[—;]/.test(text)) out.push("em dash or semicolon");
  const grade = fkGrade(text);
  if (grade > MAX_GRADE) out.push(`reading grade ${grade.toFixed(1)} (max ${MAX_GRADE})`);
  for (const [, color = "", name = ""] of text.matchAll(COLOR_RE)) {
    const bv = bvByName.get(name);
    if (bv === undefined) continue;
    const ok = colorWords(bv);
    if (!ok.includes(color.toLowerCase())) out.push(`"${color} ${name}": color index ${bv} reads as ${ok.join(" or ")}`);
  }
  return out;
}

/**
 * Parse and check the facts file. Every pool constellation needs an entry. Throws with every problem
 * listed if any entry or line breaks a rule.
 * `poolIds` are the pool constellations; `bvByName` maps IAU star names to their color index.
 */
export function checkFacts(yamlText: string, poolIds: Set<string>, bvByName: Map<string, number>): Facts {
  const raw = (parse(yamlText) ?? {}) as Record<string, Record<string, Line[]>>;
  const problems: string[] = [];
  const facts: Facts = {};
  for (const [id, slots] of Object.entries(raw)) {
    if (!poolIds.has(id)) problems.push(`${id}: not a pool constellation`);
    for (const slot of Object.keys(slots ?? {}))
      if (!(REQUIRED_SLOTS as readonly string[]).includes(slot)) problems.push(`${id}: unknown slot "${slot}"`);
    const out = {} as Record<Slot, string[]>;
    for (const slot of REQUIRED_SLOTS) {
      const lines = slots?.[slot] ?? [];
      if (!lines.length) problems.push(`${id}: no ${slot} line`);
      out[slot] = [];
      lines.forEach((line, i) => {
        const at = `${id}.${slot}[${i}]`;
        if (typeof line?.text !== "string" || !line.text.trim()) return problems.push(`${at}: no text`);
        if (typeof line.source !== "string" || !line.source.trim()) problems.push(`${at}: no source`);
        if (line.status !== "verified") problems.push(`${at}: status "${line.status}" (must be verified)`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(line.checked ?? ""))) problems.push(`${at}: no checked date`);
        for (const p of lineProblems(line.text, bvByName)) problems.push(`${at}: ${p}`);
        out[slot].push(line.text);
      });
    }
    facts[id] = out;
  }
  for (const id of poolIds) if (!(id in raw)) problems.push(`${id}: pool constellation has no facts`);
  if (problems.length) throw new Error(`content/facts.yaml:\n  ${problems.join("\n  ")}`);
  return facts;
}
