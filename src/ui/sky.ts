import type { CardGeometry, XY } from "../engine/geometry";
import type { Tonight } from "../game/tonight";
import { points, s } from "./dom";
import { drawStar, starR } from "./stars";

/** [x0, y0, x1, y1] in dome units. */
export type Box = [number, number, number, number];

/**
 * How an outline is drawn on the sky:
 * - "placing": the player's outline while placing it, stars circled to line them up;
 * - "answer": the true outline once locked in, stars circled;
 * - "guess": the player's locked-in outline, thin and dashed;
 * - "landmark": a constellation already placed, or on the score card: lines only.
 */
export type ShapeRole = "placing" | "answer" | "guess" | "landmark";

/**
 * Labels on the sky, all in one style: one size, a dark outline so they read over stars and
 * lines, and set beside what they name rather than on it, clear of each other.
 */
export class Labels {
  private readonly taken: Box[] = [];
  private readonly layer: SVGGElement;

  constructor(private readonly svg: SVGSVGElement, private readonly unit: number, private readonly view: Box) {
    this.layer = s("g", { "pointer-events": "none" }, svg);
  }

  /** Keep labels off `box`, e.g. the guide's marker. */
  reserve(box: Box): void {
    this.taken.push(box);
  }

  /** Place `text` beside `box`: below, above, right, or left, the first spot in view and clear of other labels. */
  near(box: Box, text: string, color: string): void {
    this.svg.appendChild(this.layer); // labels stay above anything drawn since
    const fs = this.unit * 3.4;
    const w = text.length * fs * 0.56;
    const gap = this.unit * 1.2;
    const [x0, y0, x1, y1] = box;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    // Each spot is the label's centre: below, above, right, left, then the corners, then the same farther out.
    const spots: XY[] = [];
    for (const k of [1, 2.5, 4]) {
      const g = gap * k;
      const [bx, by, ax, ay] = [y1 + g + fs / 2, y0 - g - fs / 2, x1 + g + w / 2, x0 - g - w / 2];
      spots.push([cx, bx], [cx, by], [ax, cy], [ay, cy], [ax, bx], [ay, bx], [ax, by], [ay, by]);
    }
    const rect = ([x, y]: XY): Box => [x - w / 2, y - fs / 2, x + w / 2, y + fs / 2];
    const inView = (r: Box) => r[0] >= this.view[0] && r[1] >= this.view[1] && r[2] <= this.view[2] && r[3] <= this.view[3];
    const clear = (r: Box) => this.taken.every((t) => r[2] < t[0] || r[0] > t[2] || r[3] < t[1] || r[1] > t[3]);
    const spot = spots.find((p) => inView(rect(p)) && clear(rect(p))) ?? spots.find((p) => inView(rect(p))) ?? spots[0]!;
    this.taken.push(rect(spot));
    s("text", {
      x: spot[0], y: spot[1] + fs * 0.35, fill: color, "font-size": fs, "text-anchor": "middle",
      stroke: "var(--sky)", "stroke-width": this.unit * 0.9, "paint-order": "stroke", "stroke-linejoin": "round",
      text,
    }, this.layer);
  }
}

export interface Sky {
  svg: SVGSVGElement;
  /** 1% of the view's width, in dome units. */
  unit: number;
  labels: Labels;
}

/** Tonight's sky around the guide: the dome seen lying on your back, zoomed to the guide and the picks. */
export function drawSky(parent: Element, t: Tonight, label: string): Sky {
  const R = t.geo.dome;
  const [zx, zy, zw] = t.geo.zoom;
  const unit = zw / 100;
  const svg = s("svg", { class: "sky", viewBox: `${zx} ${zy} ${zw} ${zw}`, role: "img", "aria-label": label }, parent);
  s("rect", { x: zx, y: zy, width: zw, height: zw, fill: "var(--sky)" }, svg);
  s("circle", { cx: 0, cy: 0, r: R, fill: "#060a16", stroke: "#2b5a40", "stroke-width": unit * 0.35 }, svg);
  for (const [x, y, mag] of t.geo.figureStars) drawStar(svg, x, y, starR(mag, unit * 0.5), mag, 0.85);
  // Compass letters just inside the horizon, only where one fits wholly in the zoomed view.
  const margin = unit * 3;
  for (const [n, x, y] of t.geo.cardinals) {
    if (n.length > 1) continue;
    const k = (R - unit * 3) / R;
    const [lx, ly] = [x * k, y * k + unit * 1.1];
    if (lx < zx + margin || lx > zx + zw - margin || ly < zy + margin || ly > zy + zw - margin) continue;
    s("text", { x: lx, y: ly, fill: "#5fa07c", "font-size": unit * 3, "text-anchor": "middle", text: n }, svg);
  }
  const labels = new Labels(svg, unit, [zx, zy, zx + zw, zy + zw]);
  const [gx, gy] = t.guide.xy;
  const gr = unit * 1.8;
  s("circle", { cx: gx, cy: gy, r: gr, fill: "none", stroke: "var(--accent)", "stroke-width": unit * 0.4 }, svg);
  labels.reserve([gx - gr * 1.4, gy - gr * 1.4, gx + gr * 1.4, gy + gr * 1.4]);
  labels.near([gx - gr, gy - gr, gx + gr, gy + gr], t.guide.name, "var(--accent)");
  return { svg, unit, labels };
}

/** The bounding box of a figure on the dome, shifted by (dx, dy). */
export function shapeBox(geo: CardGeometry, dx = 0, dy = 0): Box {
  const pts = geo.skyLines.flat();
  const xs = pts.map((p) => p[0] + dx);
  const ys = pts.map((p) => p[1] + dy);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** A constellation's outline on the dome, drawn for its role. */
export function drawShape(parent: Element, geo: CardGeometry, color: string, unit: number, role: ShapeRole): SVGGElement {
  const g = s("g", {}, parent);
  const dashed = role === "guess";
  const lg = s("g", {
    stroke: color, fill: "none", "stroke-linecap": "round",
    "stroke-width": unit * (dashed || role === "landmark" ? 0.3 : 0.4),
    "stroke-dasharray": dashed ? `${unit * 1.2} ${unit * 0.9}` : null,
    opacity: dashed ? 0.7 : role === "landmark" ? 0.75 : 1,
  }, g);
  for (const seg of geo.skyLines) s("polyline", { points: points(seg) }, lg);
  if (role === "placing" || role === "answer")
    for (const [x, y, mag] of geo.skyOwn)
      s("circle", { cx: x, cy: y, r: starR(mag, unit * 0.5) * 1.15, fill: "none", stroke: color, "stroke-width": unit * 0.3 }, g);
  return g;
}
