import type { CardGeometry } from "../engine/geometry";
import type { TonightCard } from "../game/tonight";
import { h, points, s } from "./dom";
import { drawStar, starR } from "./stars";

/** Placeholder art behind the figure on the card back, until illustrated figures exist. */
const ART: Record<string, string> = {
  Ari: "🐏", Tau: "🐂", Psc: "🐟", PsA: "🐟", Cet: "🐋", Leo: "🦁", Cnc: "🦀", Sco: "🦂", Cyg: "🦢", Aql: "🦅", Pav: "🦚",
  UMa: "🐻", UMi: "🐻", CMa: "🐕", CMi: "🐕", CVn: "🐕", Cam: "🦒", Peg: "🐎", Dra: "🐉", Hya: "🐍", Mon: "🦄", Phe: "🔥", Cap: "🐐",
  Cen: "🏹", Sgr: "🏹", Lyr: "🎵", Lib: "⚖️", CrB: "👑", Cru: "✝️", Car: "⛵", Pup: "⛵", Vel: "⛵", Eri: "🌊", TrA: "🔺", Gem: "👯",
  Ori: "🏹", Per: "⚔️", Her: "💪", And: "⛓️", Cas: "👑", Cep: "👑", Aur: "🐐", Boo: "🐂", Vir: "🌾", Aqr: "🏺", Oph: "🐍",
};

export interface FigureOptions {
  line: string;
  width: number;
  art?: string;
  ownOnly?: boolean;
  noGlow?: boolean;
  cls?: string;
}

/** A constellation's stick figure and stars, as on its card. */
export function figureSvg(parent: Element, geo: CardGeometry, o: FigureOptions): SVGSVGElement {
  const [x0, y0, w] = geo.box;
  const unit = w / 100;
  const svg = s("svg", { class: o.cls ?? "card", viewBox: `${x0} ${y0} ${w} ${w}`, role: "img" }, parent);
  if (o.art) s("text", { x: x0 + w / 2, y: y0 + w * 0.62, "font-size": w * 0.55, "text-anchor": "middle", opacity: 0.14, text: o.art }, svg);
  const lines = s("g", { stroke: o.line, "stroke-width": unit * o.width, fill: "none", opacity: 0.9, "stroke-linecap": "round" }, svg);
  for (const seg of geo.lines) s("polyline", { points: points(seg) }, lines);
  for (const [x, y, mag, own] of geo.stars) {
    if (!own && o.ownOnly) continue;
    drawStar(svg, x, y, starR(mag, unit), mag, own ? 1 : 0.55, !o.noGlow);
  }
  return svg;
}

export interface Card {
  el: HTMLElement;
  /** Turn the card to its facts, with the verdict on the name; `instant` skips the animation. */
  flip(ok: boolean, instant?: boolean): void;
}

/** Front: the puzzle. Back: the named constellation with its figure and facts. */
export function drawCard(parent: Element, c: TonightCard): Card {
  const flip = h("div", { class: "flip" }, parent);
  const inner = h("div", { class: "inner" }, flip);
  const front = h("div", { class: "face front" }, inner);
  figureSvg(front, c.geo, { line: "var(--line)", width: 0.45 });
  s("title", { text: "A constellation to identify" }, front.querySelector("svg")!);

  const back = h("div", { class: "face back", "aria-hidden": "true" }, inner);
  figureSvg(back, c.geo, { line: "var(--accent)", width: 0.6, art: ART[c.id], ownOnly: true });
  const kicker = h("div", { class: "verdict", role: "status" }, back);
  h("h3", { text: c.name }, back);
  h("div", { class: "figure", text: `The ${c.figure.toLowerCase()} · ${c.type}` }, back);
  const ul = h("ul", {}, back);
  for (const [k, v] of [["Stars", c.facts.stars], ["Story", c.facts.story], ["Spot it", c.facts.spot]] as const) {
    const li = h("li", {}, ul);
    h("b", { text: k }, li);
    li.append(` ${v}`);
  }
  return {
    el: flip,
    flip(ok, instant = false) {
      kicker.textContent = ok ? "✓ Yes" : "✗ Not quite: it's";
      kicker.classList.add(ok ? "ok" : "bad");
      back.removeAttribute("aria-hidden");
      front.setAttribute("aria-hidden", "true");
      if (instant) flip.classList.add("instant");
      inner.style.height = `${inner.offsetHeight}px`;
      flip.classList.add("flipped");
      void inner.offsetHeight; // commit the starting height so the change below animates
      inner.style.height = `${back.offsetHeight}px`;
    },
  };
}
