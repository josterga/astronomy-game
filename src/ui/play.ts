import type { ConstellationType } from "../data/types";
import { missDegrees } from "../game/locate";
import type { CardAnswers } from "../game/store";
import type { Tonight, TonightCard } from "../game/tonight";
import { drawCard } from "./card";
import { h, s, svgPoint } from "./dom";
import { drawShape, drawSky, labelShape } from "./sky";

const TYPES: ConstellationType[] = ["Animal", "Person", "Creature", "Object"];
const article = (t: string): string => (t === "Object" || t === "Animal" ? "an " : "a ") + t.toLowerCase();

export interface PlayContext {
  scroller: HTMLElement;
  tonight: Tonight;
  /** Constellations already placed tonight, shown on the sky as landmarks. */
  placed: TonightCard[];
  /** Saved answers to replay without animation. */
  saved: CardAnswers;
  /** Called after each answer with the card's marks so far and its answers. */
  onAnswer(marks: boolean[], answers: CardAnswers): void;
  /** Called once the location is locked in, with the box to put the next button in. */
  onDone(box: HTMLElement): void;
}

/** Remove the space-filling height left by the previous step. */
export function unfill(scroller: HTMLElement): void {
  scroller.querySelectorAll<HTMLElement>("[data-fill]").forEach((x) => {
    x.style.minHeight = "";
    x.removeAttribute("data-fill");
  });
}

/**
 * One question at a time: the newest step fills the space it scrolls into, so it sits at the top
 * (just under the pinned card, if any) with the previous step scrolled out of view.
 */
export function showStep(scroller: HTMLElement, node: HTMLElement, cover: HTMLElement | null = null, instant = false): void {
  unfill(scroller);
  const covered = cover ? cover.offsetHeight : 0;
  node.style.minHeight = `${scroller.clientHeight - covered}px`;
  node.setAttribute("data-fill", "");
  if (instant) scroller.scrollTo({ top: node.offsetTop - covered });
  else setTimeout(() => scroller.scrollTo({ top: node.offsetTop - covered, behavior: "smooth" }), 60);
}

/** Play one card: type → name → flip to facts → location. */
export function playCard(parent: HTMLElement, c: TonightCard, ctx: PlayContext): void {
  const { scroller, tonight: t } = ctx;
  const answers: CardAnswers = {};
  const marks: boolean[] = [];
  let replaying = ctx.saved.type !== undefined;
  const step = (node: HTMLElement, cover: HTMLElement | null = null) => {
    if (!replaying) showStep(scroller, node, cover);
  };
  const answered = (ok: boolean) => {
    marks.push(ok);
    ctx.onAnswer(marks.slice(), { ...answers });
  };

  const stage = h("div", { class: "stage" }, parent);
  const pin = h("div", { class: "pin" }, stage);
  const card = drawCard(pin, c);
  const flow = h("div", {}, stage);
  const below = h("div", {}, parent);

  // 1 · Type
  h("h2", { text: "What is this constellation a picture of?" }, flow);
  const t1 = h("div", { class: "chips grid" }, flow);
  const typeButtons = TYPES.map((ty) => h("button", { text: ty, onclick: () => chooseType(ty) }, t1));
  function chooseType(ty: string) {
    if (answers.type) return;
    answers.type = ty;
    const ok = ty === c.type;
    typeButtons.forEach((b) => {
      b.disabled = true;
      if (b.textContent === c.type) b.className = "ok";
      else if (b.textContent === ty) b.className = "bad";
    });
    answered(ok);
    const box = h("div", {}, flow);
    h("div", { class: `msg ${ok ? "ok" : "bad"}`, role: "status", text: `${ok ? "Yes" : "Not quite"}: it's ${article(c.type)}.` }, box);
    nameStep(box);
    step(box, pin);
  }

  // 2 · Name
  function nameStep(box: HTMLElement) {
    h("h2", { text: `Which ${c.type.toLowerCase()} is it?` }, box);
    const t2 = h("div", { class: "chips grid" }, box);
    const nameButtons = c.choices.map((u) =>
      h("button", { html: `${u.name}<small>${u.figure.toLowerCase()}</small>`, "data-id": u.id, onclick: () => chooseName(u.id) }, t2),
    );
    function chooseName(id: string) {
      if (answers.name) return;
      answers.name = id;
      const ok = id === c.id;
      nameButtons.forEach((b) => {
        b.disabled = true;
        if (b.dataset.id === c.id) b.className = "ok";
        else if (b.dataset.id === id) b.className = "bad";
      });
      answered(ok);
      const next = h("div", {}, flow);
      h("div", { class: `msg ${ok ? "ok" : "bad"}`, role: "status", text: `${ok ? "Yes:" : "It's"} ${c.name}, the ${c.figure.toLowerCase()}.` }, next);
      card.flip(replaying);
      if (ctx.saved.drop) return locationStep();
      // Pause on the flipped card; the location tier starts when the player is ready.
      const go = h("button", { class: "primary", text: "Find it in tonight's sky", style: "margin-top:4px", onclick: () => { go.remove(); locationStep(); } }, next);
      if (!replaying) setTimeout(() => showStep(scroller, next, pin), 750); // after the flip, once the card has grown to fit its back
    }
    if (ctx.saved.name) chooseName(ctx.saved.name);
  }

  // 3 · Location
  function locationStep() {
    h("h2", { text: `Where is ${c.name} in tonight's sky?` }, below);
    h("div", { class: "note", text: "Tap to place the constellation, then lock it in." }, below);
    const { svg, unit } = drawSky(below, t, `Tonight's sky around ${t.guide.name}`);
    for (const p of ctx.placed) drawShape(svg, p.geo, "#34466e", unit, false);
    const [cx0, cy0] = c.geo.skyCenter;
    const tok = s("g", { style: "display:none", "pointer-events": "none" }, svg);
    drawShape(tok, c.geo, "var(--drag)", unit, true);
    let pos: [number, number] | null = null;
    let locked = false;
    const moveTo = (p: [number, number]) => {
      pos = p;
      tok.style.display = "";
      tok.setAttribute("transform", `translate(${p[0] - cx0},${p[1] - cy0})`);
      lock.disabled = false;
    };
    svg.addEventListener("click", (e) => { if (!locked) moveTo(svgPoint(svg, e)); });
    // Lock in stays pinned to the bottom of the screen while the sky is in view.
    const bar = h("div", { class: "action-bar" }, below);
    const lock = h("button", { class: "primary", text: "Lock in", disabled: "", onclick: () => lockIn() }, bar);
    function lockIn() {
      if (locked || !pos) return;
      locked = true;
      bar.remove();
      answers.drop = [Math.round(pos[0] * 1e4) / 1e4, Math.round(pos[1] * 1e4) / 1e4];
      const miss = missDegrees(pos, [c.geo.alt, c.geo.az], t.guide.az);
      const ok = miss <= c.pass;
      answered(ok);
      // The player's outline stays, dimmed, with a dotted line from its center to the true center.
      tok.setAttribute("opacity", "0.55");
      s("line", {
        x1: pos[0], y1: pos[1], x2: cx0, y2: cy0, stroke: "var(--text)", "stroke-width": unit * 0.3,
        "stroke-dasharray": `${unit * 0.8} ${unit * 0.8}`, "stroke-linecap": "round", opacity: 0.7,
      }, svg);
      s("text", { x: pos[0], y: pos[1] + unit * 4, fill: "var(--drag)", "font-size": unit * 2.8, "text-anchor": "middle", opacity: 0.8, text: "You" }, svg);
      // The miss in degrees beside the dotted line, when the line is long enough to label without crowding.
      const [dx, dy] = [cx0 - pos[0], cy0 - pos[1]];
      const len = Math.hypot(dx, dy);
      if (len > unit * 8) {
        const off = unit * 2.2;
        s("text", {
          x: (pos[0] + cx0) / 2 + (-dy / len) * off, y: (pos[1] + cy0) / 2 + (dx / len) * off + unit,
          fill: "var(--text)", "font-size": unit * 2.8, "text-anchor": "middle", opacity: 0.9,
          stroke: "var(--sky)", "stroke-width": unit * 0.8, "paint-order": "stroke", "stroke-linejoin": "round",
          text: `${Math.round(miss)}°`,
        }, svg);
      }
      const color = ok ? "var(--ok)" : "var(--line)";
      drawShape(svg, c.geo, color, unit, true);
      labelShape(svg, c.geo, c.name, color, unit);
      h("div", { class: `msg ${ok ? "ok" : "bad"}`, role: "status", text: `${ok ? "Yes" : "Not quite"}: you were ${Math.round(miss)}° from its center. ${c.name} is ${c.geo.where} tonight.` }, below);
      ctx.onDone(below);
    }
    if (ctx.saved.drop) {
      moveTo(ctx.saved.drop);
      lockIn();
    } else step(below);
  }

  // Replay saved answers without animation or scrolling, then play on live.
  if (ctx.saved.type) chooseType(ctx.saved.type);
  replaying = false;
}
