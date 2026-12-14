import { formatTime } from "../game/clock";
import { shareText } from "../game/score";
import type { Tonight } from "../game/tonight";
import { h, points, s } from "./dom";
import { drawShape, drawSky, shapeBox } from "./sky";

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
  /** Answering time, milliseconds. */
  ms: number;
  /** Where the player locked in each constellation, on the dome, in play order. */
  drops: readonly (readonly [number, number] | undefined)[];
  /** Scroll back to card k. */
  goTo(k: number): void;
}

/** Final card: the score, when the next puzzle starts, the share button, and tonight's sky with all three in place. */
export function scoreCard(parent: HTMLElement, x: ScoreInput, now = new Date()): HTMLElement {
  const t = x.tonight;
  const right = x.marks.flat().filter(Boolean).length;
  const total = x.marks.flat().length;
  const sc = h("section", { class: "part", "aria-label": "Tonight's score" }, parent);
  h("div", { class: "step", text: "Tonight's score" }, sc);
  h("div", { class: "score-total", text: `${right} of ${total} · ⏱ ${formatTime(x.ms)}` }, sc);
  if (t.next) h("div", { class: "next", text: `Next puzzle in ${until(t.next, now)}` }, sc);
  const text = shareText({
    date: t.date, place: x.place, band: t.bandShown, guideName: t.guide.name, guideKind: t.guide.kind,
    marks: x.marks, url: `${location.origin}${location.pathname}`, ms: x.ms,
  });
  h("button", { class: "primary", text: "Share", style: "margin-top:8px", onclick: () => openShare(text) }, sc);
  const toggle = h("button", { class: "toggle", text: "Show my guesses", "aria-pressed": "false" }, sc);
  const { svg, unit, labels } = drawSky(sc, t, "Tonight's sky with all three constellations");
  // The player's guesses, drawn as on the location tier, hidden until the toggle shows them.
  const guesses = s("g", { style: "display:none", "pointer-events": "none" }, svg);
  t.cards.forEach((c, k) => {
    const d = x.drops[k];
    if (!d) return;
    const [cx0, cy0] = c.geo.skyCenter;
    drawShape(guesses, c.geo, "var(--drag)", unit, "guess").setAttribute("transform", `translate(${d[0] - cx0},${d[1] - cy0})`);
    s("line", {
      x1: d[0], y1: d[1], x2: cx0, y2: cy0, stroke: "var(--text)", "stroke-width": unit * 0.3,
      "stroke-dasharray": `${unit * 0.8} ${unit * 0.8}`, "stroke-linecap": "round", opacity: 0.6,
    }, guesses);
  });
  toggle.addEventListener("click", () => {
    const on = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", String(on));
    toggle.textContent = on ? "Hide my guesses" : "Show my guesses";
    guesses.style.display = on ? "" : "none";
  });
  t.cards.forEach((c, k) => {
    // Each constellation on the sky links back to its card; a wide invisible stroke makes it easy to tap.
    const g = s("g", { style: "cursor:pointer", onclick: () => x.goTo(k) }, svg);
    const hit = s("g", { stroke: "transparent", "stroke-width": unit * 5, fill: "none", "pointer-events": "stroke" }, g);
    for (const seg of c.geo.skyLines) s("polyline", { points: points(seg) }, hit);
    drawShape(g, c.geo, "var(--line)", unit, "landmark");
    labels.near(shapeBox(c.geo), c.name, "var(--line)");
  });
  return sc;
}
