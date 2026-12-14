# Roadmap

<!-- Seeded 2026-12-13 from docs/tonights-sky.md. Prune or reorder freely. -->

## Current progress
<!-- updated 2026-12-13 on main -->
Core loop set: tonight's guide (Moon, planet, or bright star) plus 3 constellations around it ([docs/tonights-sky.md](docs/tonights-sky.md)). Engine proven in a Python spike ([docs/engine-spike.md](docs/engine-spike.md)): open data draws all constellations accurately, and the celestial-body anchor model yields a puzzle every night in every band, with coherent neighborhoods and repeats that reinforce learning. Design, user journey, competitor research, and anchor study are written up in `docs/`. Game mechanics and UX come next, after the engine.

## Next steps
1. Tune the drawing: a star-size scale that makes the brightest stars dominate, and the own → mixed → field progression.
2. Curate the pool per band: start from d3-celestial ranks 1–2 and check which constellations never appear near a guide.
3. Pick the web stack and build tooling (browser-only, static hosting).
4. Port the engine to the browser: puzzle generator (astronomy-engine JS) and card renderer (d3-celestial data).
5. Then mechanics and UX: one playable card (chips, 4-step hint ladder, direction feedback), and the user journey's open questions (first-game lesson, streak freeze, share link behavior, progress export, polar sunrise fallback).

## Ideas
- **Celestial-body guide**: each night starts from the Moon, a planet, or a bright star, with 3 constellations around it and nearby bonus bodies. Status: done, adopted as the core loop (`docs/tonights-sky.md`)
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
