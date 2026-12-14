import type { CardGeometry } from "../engine/geometry";
import type { Tonight } from "../game/tonight";
import { points, s } from "./dom";
import { drawStar, starR } from "./stars";

export interface Sky {
  svg: SVGSVGElement;
  /** 1% of the view's width, in dome units. */
  unit: number;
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
  const [gx, gy] = t.guide.xy;
  s("circle", { cx: gx, cy: gy, r: unit * 1.8, fill: "none", stroke: "var(--accent)", "stroke-width": unit * 0.4 }, svg);
  s("text", { x: gx + unit * 2.6, y: gy - unit * 2.2, fill: "var(--accent)", "font-size": unit * 3, text: t.guide.name }, svg);
  return { svg, unit };
}

/** A constellation's outline on the dome, with its stars circled if `withStars`. */
export function drawShape(parent: Element, geo: CardGeometry, color: string, unit: number, withStars: boolean): SVGGElement {
  const g = s("g", {}, parent);
  const lg = s("g", { stroke: color, "stroke-width": unit * 0.4, fill: "none", "stroke-linecap": "round" }, g);
  for (const seg of geo.skyLines) s("polyline", { points: points(seg) }, lg);
  if (withStars)
    for (const [x, y, mag] of geo.skyOwn)
      s("circle", { cx: x, cy: y, r: starR(mag, unit * 0.5) * 1.15, fill: "none", stroke: color, "stroke-width": unit * 0.3 }, g);
  return g;
}

export function labelShape(parent: Element, geo: CardGeometry, name: string, color: string, unit: number): void {
  s("text", { x: geo.skyCenter[0], y: geo.skyCenter[1], fill: color, "font-size": unit * 2.8, "text-anchor": "middle", text: name }, parent);
}
