import { marksText, nightLabel } from "../game/score";
import { nightDate } from "../engine/night";
import { canChangeLocation, currentStreak, finishNight, Store, type SavedLocation } from "../game/store";
import { loadTonight, type Tonight, type TonightCard } from "../game/tonight";
import { figureSvg } from "./card";
import { h } from "./dom";
import { playCard, showStep, unfill } from "./play";
import { ProgressRow } from "./progress";
import { scoreCard } from "./scorecard";
import { renderSetup } from "./setup";
import { ensureGlow } from "./stars";

export function mountApp(root: HTMLElement, store = new Store()): void {
  ensureGlow();
  const start = (picked: SavedLocation) => {
    const loc = { ...picked, setFor: nightDate(new Date(), picked.lat, picked.lon) };
    store.setLocation(loc);
    void showNight(root, store, loc, () => renderSetup(root, loc, start));
  };
  const loc = store.location();
  if (loc) void showNight(root, store, loc, () => renderSetup(root, loc, start));
  else renderSetup(root, null, start);
}

function message(root: HTMLElement, text: string, changeLocation?: () => void): void {
  root.innerHTML = "";
  const main = h("main", { class: "setup" }, root);
  h("h1", { class: "brand", html: "<i>✦</i> Noctle" }, main);
  h("p", { role: "status", text }, main);
  if (changeLocation) h("button", { text: "Change location", onclick: changeLocation }, main);
}

async function showNight(root: HTMLElement, store: Store, loc: SavedLocation, changeLocation: () => void): Promise<void> {
  message(root, "Loading tonight's sky…");
  let t: Tonight | null;
  try {
    t = await loadTonight(loc.lat, loc.lon);
  } catch {
    return message(root, "Tonight's puzzle couldn't be loaded. Check your connection and reload.", changeLocation);
  }
  if (!t) return message(root, "There's no puzzle for this place tonight.", changeLocation);
  renderNight(root, store, loc, t, changeLocation);
}

function renderNight(root: HTMLElement, store: Store, loc: SavedLocation, t: Tonight, changeLocation: () => void): void {
  root.innerHTML = "";
  const header = h("header", {}, root);
  const top = h("div", { class: "top" }, header);
  h("h1", { class: "brand", html: "<i>✦</i> Noctle" }, top);
  const streakEl = h("span", { class: "streak" }, top);
  const showStreak = () => {
    const n = currentStreak(store.streak(), t.date);
    streakEl.textContent = n ? `${n} ${n === 1 ? "night" : "nights"} in a row` : "";
  };
  showStreak();
  const sub = h("div", { class: "sub" }, header);
  sub.append(`Tonight's sky from ${loc.place} · ${nightLabel(t.date)} · ${t.time} `);
  const change = h("button", { class: "link", text: "Change", "aria-label": "Change location", onclick: changeLocation }, sub);
  const saved = store.progress(t.date, t.band);
  // Location is set once per puzzle day: it can change only on a later night, before that night's puzzle starts.
  const lockChange = () => { if (!canChangeLocation(loc, saved, t.date)) change.remove(); };
  lockChange();

  const main = h("main", { id: "night" }, root);
  const progress = new ProgressRow(header, t.cards.length, main);
  h("div", { class: "guide", html: `Tonight's constellations are near the ${t.guide.kind === "body" ? "planet" : "star"} <b></b>, ${t.guide.where} at ${t.time}.` }, main)
    .querySelector("b")!.textContent = t.guide.name;

  const marks: boolean[][] = [];
  const placed: TonightCard[] = [];
  const resuming = saved.cards.length > 0;
  let i = 0;

  const next = () => {
    unfill(main);
    if (i >= t.cards.length) return finish();
    const k = i++;
    const c = t.cards[k]!;
    marks[k] = [];
    if (k > 0) h("hr", { class: "divider" }, main);
    const part = h("section", { class: "part", "aria-label": `Card ${k + 1}` }, main);
    progress.sections[k] = part;
    progress.set(k, "current", `<span class="big">✦</span>${k + 1}`);
    const live = !saved.cards[k]?.type;
    const wasDone = !!saved.cards[k]?.drop;
    if (k > 0 && live) showStep(main, part);
    const tick = (m: boolean[]) => {
      marks[k] = m;
      const named = m.length >= 2;
      progress.set(k, m.length === 3 ? "done" : "current", named ? `<span class="nm">${c.name}</span>${marksText(m)}` : `<span class="big">✦</span>${k + 1}<br>${marksText(m)}`);
      if (named) progress.slot(k).prepend(figureSvg(progress.slot(k), c.geo, { line: "var(--accent)", width: 1.6, ownOnly: true, noGlow: true, cls: "mini-fig" }));
    };
    playCard(part, c, {
      scroller: main,
      tonight: t,
      placed: placed.slice(),
      saved: saved.cards[k] ?? {},
      onAnswer: (m, answers) => {
        tick(m);
        saved.cards[k] = answers;
        store.setProgress(saved);
        lockChange();
      },
      onDone: (box) => {
        placed.push(c);
        // Replaying a card finished earlier: carry straight on to the next one if it was started too, or to the score.
        if (wasDone && (saved.cards[k + 1]?.type || k + 1 === t.cards.length)) return next();
        const b = h("button", { class: "primary", text: k + 1 < t.cards.length ? "Next constellation" : "See your score", style: "margin-top:8px", onclick: () => { b.remove(); next(); } }, box);
        setTimeout(() => b.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
      },
    });
  };

  // A night already finished on this device reopens on its score card.
  const finishedBefore = saved.cards.length === t.cards.length && saved.cards.every((a) => a.drop);

  function finish() {
    store.setStreak(finishNight(store.streak(), t.date));
    showStreak();
    h("hr", { class: "divider" }, main);
    const sc = scoreCard(main, {
      tonight: t,
      marks,
      place: loc.place,
      streak: currentStreak(store.streak(), t.date),
      goTo: (k) => progress.sections[k]?.scrollIntoView({ behavior: "smooth", block: "start" }),
    });
    progress.sections[t.cards.length] = sc;
    const right = marks.flat().filter(Boolean).length;
    progress.set(t.cards.length, "done", `<span class="big">🏁</span>${right}/${marks.flat().length}`);
    showStep(main, sc, null, finishedBefore);
  }

  next();
  // Resuming mid-night: open on the card in play.
  const last = progress.sections.at(-1);
  if (resuming && !finishedBefore && last) showStep(main, last, null, true);
}
