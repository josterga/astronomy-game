# Roadmap

<!-- Seeded 2026-12-13 from docs/tonights-sky.md. Prune or reorder freely. -->

## Current progress
<!-- updated 2026-12-13 on main -->
Core loop set: tonight's guide (Moon, planet, or bright star) plus one constellation around it, identified in three tiers: type, name, location ([docs/tonights-sky.md](docs/tonights-sky.md)). Three constellations per night is kept as Variant B to playtest against it. Engine proven in a Python spike ([docs/engine-spike.md](docs/engine-spike.md)): open data draws all constellations accurately, and the celestial-body anchor model yields a puzzle every night in every band, with coherent neighborhoods and repeats that reinforce learning. Design, user journey, competitor research, and anchor study are written up in `docs/`. Game mechanics and UX come next, after the engine.

## Next steps
1. Review the type labels in `docs/constellation-types.md`, especially the judgment calls (centaurs, sea creatures, Big Dipper).
2. Tune the drawing: a star-size scale that makes the brightest stars dominate, and the own → mixed → field progression.
3. Curate the pool per band: start from d3-celestial ranks 1–2 and check which constellations never appear near a guide.
4. Playtest the mockup (`research/playtest/`): Variant A (one constellation, 3 tiers) vs C (three constellations, 3 tiers each) vs B (three, name only) on real nights; log findings in `docs/playtest-notes.md`.
5. Pick the web stack and build tooling (browser-only, static hosting).
6. Port the engine to the browser: puzzle generator (astronomy-engine JS) and card renderer (d3-celestial data).
7. Then remaining mechanics and UX: the design doc's open questions (tries per tier, hint cost, location scoring) and the user journey's (first-game lesson, streak freeze, share link behavior, progress export, polar sunrise fallback).

## Ideas
- **Celestial-body guide**: each night starts from the Moon, a planet, or a bright star, with 3 constellations around it and nearby bonus bodies. Status: done, adopted as the core loop (`docs/tonights-sky.md`)
- **Drag to name**: show one constellation at a time with a row of names below (tonight's answers plus decoys from near the guide); drag the image onto its name. Decoys stop the last match being forced; none in week 1, more later. Status: idea
- **Drag onto the sky**: tonight's guide in the middle of a sky view with empty outlines around it; drag each constellation to where it really sits relative to the guide. Teaches position, not just names. Status: idea
- **Staged mechanics**: drag to name early on, drag onto the sky later, both in hard mode. Status: idea
- **Tiered identification** (type → name → location around the guide): Status: done, adopted as the core loop (`docs/tonights-sky.md`)
- **Three constellations per night, name only** (Variant B): Status: in playtest; found very challenging (`docs/playtest-notes.md`)
- **Three constellations per night, three tiers each** (Variant C): Status: in playtest; favorite so far (`docs/playtest-notes.md`)
- **Constellation facts**: after each constellation, a short card of facts and detail (myth, brightest stars, what's notable, when it's best seen). Status: idea
- **Tonight's sky overview**: general detail about tonight's sky in the game (Moon phase, which planets are up or rising, notable sights, what's coming into season). Status: idea
- **Clean sky view and starred drag outline**: a sky view with minimal clutter, and a drag outline that shows its stars as well as its lines, for dot-for-dot alignment. Status: planned (`docs/playtest-notes.md`)
- **Final name**: "Tonight's Sky" is used as a feature name by Almagest, Star Hunter, and Skyfarer, and "TonightSky" is a desktop game. Status: open question
- **Hard mode** (no line drawings, possibly typed answers): Status: planned for after v1 (`docs/tonights-sky.md`)
- **Southern hemisphere easy tier** (Crux, Scorpius, Carina): Status: planned (`docs/tonights-sky.md`)
- **"1 hour after dark" for bright high-latitude summers**: Status: planned (`docs/tonights-sky.md`)
- **"Go look" card** (where to face tonight, city light pollution notes): Status: dropped (2026-12-13)
- **Push reminders**: Status: idea, after v1
- **Friends or leaderboards**: Status: idea, after v1
- **More than 2 bonus types**: Status: idea, after v1
- **Accounts or a backend**: Status: dropped for v1 (everything stays on the device)
- **AR or camera features**: Status: dropped for v1
- **Deep-sky objects**: Status: dropped for v1

## Done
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
