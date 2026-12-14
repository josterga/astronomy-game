# Plan: app UI (branch `feat/app-ui`)

Status 2026-12-14: built. Steps 1–4 below are done; see "Result" at the end.

Build the v1 game in the app (`src/`) from the Variant C demo (`research/playtest/template-c.html`), in the decided direction ([design-direction.md](../design-direction.md)). The demo is the reference for behavior; the app computes everything at play time from the engine instead of baking one night into the page.

## Scope

In:
- **Setup:** browser location; if declined or unavailable, the time-zone city (from the browser's time zone) with a picker to correct it. Stored on the device.
- **Night:** header with the place, night, and streak; tonight's guide; progress row; three cards, each type → name → flip to facts → location; score card.
- **Location tier** scored at `clamp(radius / 2, 4°, 12°)` from the figure's center.
- **Facts** on the card back from `src/data/generated/facts.json` (stars, story, spot it).
- **Score card:** score out of 9, tonight's sky with all three placed, Share (modal with text, Web Share, Copy), streak, countdown to the next puzzle.
- **Persistence** in `localStorage`: location, tonight's answers after every answer (resume mid-game; reopening after finishing lands on the score card), and the streak (nights finished in a row; a missed night resets it).

Out (stay in the roadmap): settings beyond changing location, seasonal hook, red night or light mode, hard mode, bonus cards, speed ranking.

## Data and logic (pure, unit-tested)

| Module | What it does |
|---|---|
| `src/engine/figure.ts` | `figureRadius(id)`: angle from the figure's center (`centerOf`) to its farthest vertex; `passDistance(id)` = `clamp(radius / 2, 4, 12)` |
| `src/game/places.ts` | Zone cities from tzdb `zone.tab` (public domain), built into `src/data/generated/places.json` by `build-data.ts`: `placeForZone(tz)` and `nearestPlace(lat, lon)` (the place name in the share text, as coarse as a time-zone city) |
| `src/game/score.ts` | Marks per tier, the total, and the share text: `Noctle Dec 14–15 · 📍 Los Angeles, 35°N` / `🪐 Saturn · ⭐⭐▫️ ⭐▫️▫️ ▫️⭐▫️` / the game's URL |
| `src/game/store.ts` | Load and save location, tonight's progress, and the streak; streak rules |
| `src/game/night.ts` | Tonight for a location: night date (`nightDate`), band schedule (`loadSchedule`, `nightOn`), geometry (`nightGeometry`), joined into one object the UI renders |

## UI (DOM and SVG, no framework)

| Module | Ported from the demo |
|---|---|
| `src/ui/dom.ts` | `el()` helper for HTML and SVG |
| `src/ui/stars.ts` | star size by magnitude, glow and glimmer |
| `src/ui/card.ts` | flip card: front figure, back with figure, name, and facts |
| `src/ui/sky.ts` | zoomed dome, guide marker, shapes, tap to place, Lock in |
| `src/ui/play.ts` | one card's three tiers, one step on screen at a time, card pinned during type and name |
| `src/ui/progress.ts` | progress row as navigation, highlight for the section on screen |
| `src/ui/score.ts` | score card and share modal |
| `src/ui/setup.ts` | first launch and changing location |
| `src/ui/app.ts` | wires setup, night, and score; resumes saved progress |

Styles in `src/style.css` use the Observatory tokens from the design doc.

## Departures from the demo

- **Share marks** ⭐/▫️ instead of 🟩/🟥. A star guide's icon in the share text is ✦, so it doesn't read as a mark (🪐 for a planet as before).
- **Place name** is the nearest time-zone city, not a hand-typed place.
- **Location scoring** scales with the figure (above), not a flat 12°.

## Order

1. Data and logic modules with tests; `zone.tab` into the data script.
2. UI modules, app wiring, styles.
3. Check: tests, typecheck, and a headless run through one night to the score card.
4. Docs: README runbook (what the app does, storage keys), roadmap.

## Result

- Logic modules and tests as planned (`src/engine/figure.ts`, `src/game/`), plus `src/game/locate.ts`: a drop on the dome back to altitude and azimuth, and its miss in degrees.
- The UI modules as planned; the score card module is `src/ui/scorecard.ts`.
- Checked in headless Chrome on a 390 × 844 phone viewport against the built app (`dist/`, opened as a file with `--allow-file-access-from-files`, driven over the DevTools pipe): setup, a full night of three cards, a reload mid-card, the score card, the share text, and reopening a finished night. A drop on a figure's own center scores "Yes, 0°". No page errors.
- Bugs found that way and fixed: on resume, replaying a finished card ended replay mode too early, so the restored page scrolled back to card 1 and a finished night didn't reopen on its score card.
- The night's guide in the share text is ✦ for a star (⭐ is a right answer).
