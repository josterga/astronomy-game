# Roadmap

<!-- Seeded 2026-12-13 from docs/tonights-sky.md. Prune or reorder freely. -->

## Current progress
<!-- updated 2026-12-14 on main -->
Design settled on Variant C as the core loop: tonight's guide plus three constellation cards, each identified by type, name, and location, with flip-to-facts cards, a progress row, and a clean zoomed sky ([docs/tonights-sky.md](docs/tonights-sky.md)). Engine proven in a Python spike ([docs/engine-spike.md](docs/engine-spike.md)); the playable mockup is `research/playtest/demo-c-2026-12-13.html`. Two launches planned: a static demo on GitHub Pages, then a light backend ([docs/launch-plan.md](docs/launch-plan.md)). No production code yet.

## Next steps
1. Review the type labels in `docs/constellation-types.md`, especially the judgment calls (centaurs, sea creatures, Big Dipper).
2. Curate the constellation pool per latitude band: start from d3-celestial ranks 1–2 and check which constellations never appear near a guide.
3. Create the GitHub repository (name and visibility) and scaffold the app: Vite + TypeScript, mobile-first, with the module layout in `docs/launch-plan.md`.
4. Build-time data script: compact star, line, name, type, and fact assets from d3-celestial.
5. Port the engine to TypeScript (night date, guide, three picks with deterministic replay, bonus, sky geometry) and test it against the Python spike for the same nights and places.
6. Build the UI from the Variant C demo: location setup, progress row, flip cards, tiers, zoomed sky with drag, bonus, share, atlas and streak in browser storage.
7. Launch 1: deploy to GitHub Pages by hand, then automate with GitHub Actions.
8. Launch 2: choose the backend (recommended: Cloudflare Workers + D1), then add anonymous puzzle records, success measures, and the speed ranking.

## Ideas
- **Celestial-body guide**: each night starts from the Moon, a planet, or a bright star, with 3 constellations around it and nearby bonus bodies. Status: done, adopted as the core loop (`docs/tonights-sky.md`)
- **Drag to name**: show one constellation at a time with a row of names below (tonight's answers plus decoys from near the guide); drag the image onto its name. Decoys stop the last match being forced; none in week 1, more later. Status: idea
- **Drag onto the sky**: tonight's guide in the middle of a sky view with empty outlines around it; drag each constellation to where it really sits relative to the guide. Teaches position, not just names. Status: idea
- **Staged mechanics**: drag to name early on, drag onto the sky later, both in hard mode. Status: idea
- **Tiered identification** (type → name → location around the guide): Status: done, part of the core loop (`docs/tonights-sky.md`)
- **Three constellations per night, name only** (Variant B): Status: dropped (very challenging in playtest; `docs/playtest-notes.md`)
- **Three constellations per night, three tiers each** (Variant C): Status: done, adopted as the core loop (`docs/tonights-sky.md`)
- **One constellation per night, three tiers** (Variant A): Status: dropped (Variant C preferred in playtest)
- **Constellation facts**: after each constellation, a short card of facts and detail (myth, brightest stars, what's notable, when it's best seen). Status: in progress; the flip card's back shows brightest star, star count, and zodiac in the Variant C demo
- **Flip cards and progress row**: each constellation is a card that flips after type and name to show its figure and facts; three slots at the top go locked → current → done. Status: done in the Variant C demo
- **Constellation artwork**: illustrated figures for the card backs. Candidate sources: Stellarium's constellation art, historical atlases (Hevelius, Bode); licenses to check before use. Status: idea
- **Tonight's sky overview**: general detail about tonight's sky in the game (Moon phase, which planets are up or rising, notable sights, what's coming into season). Status: idea
- **Clean sky view and starred drag outline**: a sky view with minimal clutter, and a drag outline that shows its stars as well as its lines, for dot-for-dot alignment. Status: done in the Variant C demo (`docs/playtest-notes.md`)
- **Speed ranking**: score each tier on accuracy; time to answer is pooled across everyone playing the same night's puzzle (same latitude band), and the player sees their placement, e.g. "faster than 72% of players tonight". Needs a small anonymous backend (no accounts). Status: planned for launch 2 (`docs/launch-plan.md`)
- **Final name**: "Tonight's Sky" is used as a feature name by Almagest, Star Hunter, and Skyfarer, and "TonightSky" is a desktop game. Status: open question
- **Hard mode** (no line drawings, possibly typed answers): Status: planned for after v1 (`docs/tonights-sky.md`)
- **Southern hemisphere easy tier** (Crux, Scorpius, Carina): Status: planned (`docs/tonights-sky.md`)
- **"1 hour after dark" for bright high-latitude summers**: Status: planned (`docs/tonights-sky.md`)
- **"Go look" card** (where to face tonight, city light pollution notes): Status: dropped (2026-12-13)
- **Push reminders**: Status: idea, after v1
- **Friends or leaderboards**: Status: idea, after v1
- **More than 2 bonus types**: Status: idea, after v1
- **Light backend**: anonymous puzzle records, success measures, speed ranking. Status: planned for launch 2 (`docs/launch-plan.md`)
- **Accounts**: Status: dropped for v1
- **AR or camera features**: Status: dropped for v1
- **Deep-sky objects**: Status: dropped for v1

## Done
- 2026-12-14 Variant C adopted as the core loop; two-launch plan written (GitHub Pages demo, then light backend; Vite + TypeScript, mobile-first)
- 2026-12-13 Variant C demo (`research/playtest/demo-c-2026-12-13.html`): clean sky of stick-figure stars only, starred drag outline, English meanings on name chips
- 2026-12-13 Playtest 1 (California, guide Saturn): tier 3 rebuilt as a full-sky dome with a to-scale outline; Variant B found very challenging (`docs/playtest-notes.md`)
- 2026-12-13 Playtest mockup of both variants for central California, night of Dec 13–14 (guide: Saturn)
- 2026-12-13 Core loop: one constellation per night in three tiers (type, name, location), lines on with a toggle; three-per-night kept as Variant B. Type labels drafted (`docs/constellation-types.md`)
- 2026-12-13 Core loop switched to tonight's guide + 3 constellations; anchor/neighbor/stretch and the 6-day no-repeat rule retired
- 2026-12-13 Engine spike: line data 99.9% matched to the star catalog; card renders in own/mixed/field styles; 3 years × 6 bands of generated puzzles with no empty nights (`docs/engine-spike.md`)
- 2026-12-13 Decided: card stars are a mix (own stars early, background added as hints fade); some repeats are fine because they reinforce learning
- 2026-12-13 Design plan written
- 2026-12-13 Decided: atlas counts a constellation as found only on a correct guess
- 2026-12-13 Decided: a puzzle covers one night (sunset to sunrise, new puzzle at sunrise); every card ends with the answer revealed
- 2026-12-13 Decided: browser location (time zone fallback); player-facing "Tonight's guide" and "tonight's sky" wording
- 2026-12-13 Anchor study: Moon/planet/bright-star anchor availability for 2027 (`docs/moon-anchor.md`)
- 2026-12-13 Competitor research (`docs/competitors.md`)
- 2026-12-13 Decided: chips for answers, 4 guesses per card, daily streak counted on finishing the set
