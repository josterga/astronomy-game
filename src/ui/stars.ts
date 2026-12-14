import { s } from "./dom";

/** Star radius for a magnitude, in a view whose unit is 1% of its width. */
export const starR = (mag: number, unit: number): number => Math.max(unit * 0.22, unit * 0.3 * Math.pow(Math.max(5.6 - mag, 0.3), 1.25));

/** The shared glow gradient, added to the page once. */
export function ensureGlow(): void {
  if (document.getElementById("glow")) return;
  const svg = s("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" }, document.body);
  const g = s("radialGradient", { id: "glow" }, s("defs", {}, svg));
  for (const [offset, color, opacity] of [["0", "#fff", ".85"], [".22", "#cfe0ff", ".4"], [".55", "#9fb8ff", ".1"], ["1", "#9fb8ff", "0"]] as const)
    s("stop", { offset, "stop-color": color, "stop-opacity": opacity }, g);
}

/** A star: a soft halo behind a bright core. Stars brighter than magnitude 3.5 glimmer at their own pace. */
export function drawStar(parent: Element, x: number, y: number, r: number, mag: number, opacity = 1, glow = true): SVGCircleElement {
  if (glow) {
    const halo = s("circle", { cx: x, cy: y, r: r * 3.4, fill: "url(#glow)", "fill-opacity": opacity }, parent);
    if (mag < 3.5) {
      halo.classList.add("tw");
      halo.style.setProperty("--d", `${(2 + Math.random() * 3).toFixed(2)}s`);
      halo.style.setProperty("--o", `${(-Math.random() * 5).toFixed(2)}s`);
    }
  }
  return s("circle", { cx: x, cy: y, r, fill: "#fff", opacity }, parent);
}
