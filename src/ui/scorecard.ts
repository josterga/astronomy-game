import { shareText } from "../game/score";
import type { Tonight } from "../game/tonight";
import { h, points, s } from "./dom";
import { drawShape, drawSky, labelShape } from "./sky";

function copyText(text: string): Promise<void> {
  if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(text);
  const t = h("textarea", { readonly: "", style: "position:fixed;opacity:0" }, document.body);
  t.value = text;
  t.select();
  document.execCommand("copy");
  t.remove();
  return Promise.resolve();
}

/** The share sheet: the text, the phone's share menu where the browser has one, and Copy. */
export function openShare(text: string): void {
  const bg = h("div", { class: "modal-bg", onclick: (e) => { if (e.target === bg) close(); } }, document.body);
  const m = h("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": "Share tonight's result" }, bg);
  h("h2", { text: "Share tonight's result" }, m);
  h("div", { class: "share", text }, m);
  const row = h("div", { class: "modal-actions" }, m);
  const close = () => { bg.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  h("button", { text: "Close", onclick: close }, row);
  const copy = h("button", { text: "Copy", onclick: () => { void copyText(text).then(() => { copy.textContent = "Copied"; }); } }, row);
  if (navigator.share) h("button", { class: "primary", text: "Share…", onclick: () => { navigator.share({ text }).catch(() => {}); } }, row);
  copy.focus();
}

const until = (d: Date, now: Date): string => {
  const min = Math.max(0, Math.round((d.getTime() - now.getTime()) / 60_000));
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
};

export interface ScoreInput {
  tonight: Tonight;
  marks: boolean[][];
  place: string;
  streak: number;
  /** Scroll back to card k. */
  goTo(k: number): void;
}

/** Final card: the score, the share button, the streak, and tonight's sky with all three in place. */
export function scoreCard(parent: HTMLElement, x: ScoreInput, now = new Date()): HTMLElement {
  const t = x.tonight;
  const right = x.marks.flat().filter(Boolean).length;
  const total = x.marks.flat().length;
  const sc = h("section", { class: "part", "aria-label": "Tonight's score" }, parent);
  h("div", { class: "step", text: "Tonight's score" }, sc);
  h("div", { class: "score-total", text: `${right} of ${total}` }, sc);
  h("div", { class: "note", text: `Streak: ${x.streak} ${x.streak === 1 ? "night" : "nights"}${t.next ? ` · next puzzle at sunrise, in ${until(t.next, now)}` : ""}` }, sc);
  const text = shareText({
    date: t.date, place: x.place, band: t.bandShown, guideName: t.guide.name, guideKind: t.guide.kind,
    marks: x.marks, url: `${location.origin}${location.pathname}`,
  });
  h("button", { class: "primary", text: "Share", style: "margin-top:8px", onclick: () => openShare(text) }, sc);
  const { svg, unit } = drawSky(sc, t, "Tonight's sky with all three constellations");
  t.cards.forEach((c, k) => {
    // Each constellation on the sky links back to its card; a wide invisible stroke makes it easy to tap.
    const g = s("g", { style: "cursor:pointer", onclick: () => x.goTo(k) }, svg);
    const hit = s("g", { stroke: "transparent", "stroke-width": unit * 5, fill: "none", "pointer-events": "stroke" }, g);
    for (const seg of c.geo.skyLines) s("polyline", { points: points(seg) }, hit);
    drawShape(g, c.geo, "var(--line)", unit, true);
    labelShape(g, c.geo, c.name, "var(--line)", unit);
  });
  h("div", { class: "note", text: "Tap a constellation to see its card again." }, sc);
  return sc;
}
