import type { ConstellationType } from "../data/types";
import { closeness, missDegrees } from "../game/locate";
import type { CardAnswers } from "../game/store";
import type { Tonight, TonightCard } from "../game/tonight";
import { drawCard } from "./card";
import { h, s, svgPoint } from "./dom";
import { drawShape, drawSky, shapeBox } from "./sky";

const TYPES: ConstellationType[] = ["Animal", "Person", "Creature", "Object"];
/** Feedback words for how close a placement was (src/game/locate.ts, closeness). */
const CLOSENESS = { "spot-on": "Spot on!", close: "Close enough: that counts.", nearly: "Nearly: just outside.", far: "Not quite." } as const;
const SLIDE_MS = 600;

/** Move `g` from translate(dx, dy) to translate(0, 0) with an ease-out, then call `done`. */
function slide(g: SVGGElement, dx: number, dy: number, ms: number, done: () => void): void {
  const start = performance.now();
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / ms);
    const k = 1 - (1 - p) ** 3;
    g.setAttribute("transform", `translate(${dx * (1 - k)},${dy * (1 - k)})`);
    if (p < 1) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}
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
  /** Tonight's answering clock: runs while a question is open. */
  clock: { run(): void; pause(): void };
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
      if (!replaying) ctx.clock.pause(); // reading the flipped card is free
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
      const go = h("button", { class: "primary", text: "Find it in tonight's sky", style: "margin-top:4px", onclick: () => { go.remove(); ctx.clock.run(); locationStep(); } }, next);
      if (!replaying) setTimeout(() => showStep(scroller, next, pin), 750); // after the flip, once the card has grown to fit its back
    }
    if (ctx.saved.name) chooseName(ctx.saved.name);
  }

  // 3 · Location
  function locationStep() {
    h("h2", { text: `Where is ${c.name} in tonight's sky?` }, below);
    h("div", { class: "note", text: "Tap to place the constellation, then lock it in." }, below);
    const { svg, unit, labels } = drawSky(below, t, `Tonight's sky around ${t.guide.name}`);
    for (const p of ctx.placed) {
      drawShape(svg, p.geo, "var(--landmark)", unit, "landmark");
      labels.near(shapeBox(p.geo), p.name, "var(--landmark)");
    }
    const [cx0, cy0] = c.geo.skyCenter;
    const tok = s("g", { style: "display:none", "pointer-events": "none" }, svg);
    drawShape(tok, c.geo, "var(--drag)", unit, "placing");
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
      if (!replaying) ctx.clock.pause();
      answers.drop = [Math.round(pos[0] * 1e4) / 1e4, Math.round(pos[1] * 1e4) / 1e4];
      const miss = missDegrees(pos, [c.geo.alt, c.geo.az], t.guide.az);
      const ok = miss <= c.pass;
      answered(ok);
      // The player's outline stays as a dashed guess, with a dotted line from its center to the true center.
      const [dx, dy] = [pos[0] - cx0, pos[1] - cy0];
      drawShape(svg, c.geo, "var(--drag)", unit, "guess").setAttribute("transform", `translate(${dx},${dy})`);
      s("line", {
        x1: pos[0], y1: pos[1], x2: cx0, y2: cy0, stroke: "var(--text)", "stroke-width": unit * 0.3,
        "stroke-dasharray": `${unit * 0.8} ${unit * 0.8}`, "stroke-linecap": "round", opacity: 0.6,
      }, svg);
      const reveal = () => {
        tok.remove();
        const color = ok ? "var(--ok)" : "var(--line)";
        drawShape(svg, c.geo, color, unit, "answer");
        labels.near(shapeBox(c.geo), c.name, color);
        // The miss in degrees beside the dotted line, when the line is long enough to label.
        if (Math.hypot(dx, dy) > unit * 8) {
          const [mx, my] = [(pos![0] + cx0) / 2, (pos![1] + cy0) / 2];
          labels.near([mx, my, mx, my], `${Math.round(miss)}°`, "var(--text)");
        }
        h("div", { class: `msg ${ok ? "ok" : "bad"}`, role: "status", text: `${CLOSENESS[closeness(miss, c.pass)]} Your outline (dashed) was ${Math.round(miss)}° from its center. ${c.name} is ${c.geo.where} tonight.` }, below);
        ctx.onDone(below);
      };
      // The placed outline slides from where it was dropped to the true position, then the answer is drawn.
      if (replaying || matchMedia("(prefers-reduced-motion: reduce)").matches) reveal();
      else slide(tok, dx, dy, SLIDE_MS, reveal);
    }
    if (ctx.saved.drop) {
      moveTo(ctx.saved.drop);
      lockIn();
    } else step(below);
  }

  // Replay saved answers without animation or scrolling, then play on live.
  if (ctx.saved.type) chooseType(ctx.saved.type);
  replaying = false;
  // The clock runs while the type or name question is open; it's paused on the flipped card and after a lock-in.
  if (!answers.name) ctx.clock.run();
}
