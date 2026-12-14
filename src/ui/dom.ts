/** Attributes for h() and s(): "text" and "html" set content, "on…" adds a listener, the rest are attributes. */
export type Attrs = Record<string, string | number | null | undefined | ((e: Event) => void)>;

function apply<E extends Element>(e: E, attrs: Attrs, parent?: Element): E {
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    if (k === "text") e.textContent = String(v);
    else if (k === "html") e.innerHTML = String(v);
    else if (typeof v === "function") e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, String(v));
  }
  parent?.appendChild(e);
  return e;
}

/** An HTML element. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element): HTMLElementTagNameMap[K] {
  return apply(document.createElement(tag), attrs, parent);
}

/** An SVG element. */
export function s<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element): SVGElementTagNameMap[K] {
  return apply(document.createElementNS("http://www.w3.org/2000/svg", tag), attrs, parent);
}

export const points = (seg: readonly (readonly [number, number])[]): string => seg.map((p) => p.join(",")).join(" ");

/** A point from a pointer event in an SVG's own coordinates. */
export function svgPoint(svg: SVGSVGElement, e: MouseEvent): [number, number] {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  return [p.x, p.y];
}
