import { h } from "./dom";

export type SlotState = "locked" | "current" | "done";

/** The row of card slots and the Score slot. It's the navigation: a tap scrolls to that section. */
export class ProgressRow {
  readonly el: HTMLElement;
  private readonly slots: HTMLButtonElement[];
  readonly sections: (HTMLElement | undefined)[] = [];

  constructor(parent: Element, cards: number, private readonly scroller: HTMLElement) {
    this.el = h("nav", { class: "progress", "aria-label": "Tonight's progress" }, parent);
    this.slots = [...Array.from({ length: cards }, (_, k) => `${k + 1}`), "Score"].map((label, k) =>
      h("button", {
        class: "slot locked",
        disabled: "",
        html: `<span class="big">${k < cards ? "?" : "🏁"}</span>${label}`,
        "aria-label": k < cards ? `Card ${label}` : "Score",
        onclick: () => this.sections[k]?.scrollIntoView({ behavior: "smooth", block: "start" }),
      }, this.el),
    );
    scroller.addEventListener("scroll", () => this.highlight(), { passive: true });
  }

  slot(k: number): HTMLButtonElement {
    return this.slots[k]!;
  }

  set(k: number, state: SlotState, html?: string): void {
    const b = this.slots[k]!;
    b.classList.remove("locked", "current", "done");
    b.classList.add(state);
    b.disabled = state === "locked";
    if (html !== undefined) b.innerHTML = html;
    this.highlight();
  }

  /** Highlight the slot for the section being read: the last one whose top is above 40% of the scroll area. */
  highlight(): void {
    let k = this.sections.length ? 0 : -1;
    const top = this.scroller.getBoundingClientRect().top;
    this.sections.forEach((sec, j) => {
      if (sec && sec.getBoundingClientRect().top - top <= this.scroller.clientHeight * 0.4) k = j;
    });
    this.slots.forEach((b, j) => b.classList.toggle("active", j === k));
  }
}
