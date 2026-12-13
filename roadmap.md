# Roadmap

<!-- Seeded 2026-12-13 from docs/tonights-sky.md. Prune or reorder freely. -->

## Current progress
<!-- updated 2026-12-13 on main @ initial commit -->
Design plan written and its open questions decided ([docs/tonights-sky.md](docs/tonights-sky.md)). User journey drafted with open questions ([docs/user-journey.md](docs/user-journey.md)). Competitor research done ([docs/competitors.md](docs/competitors.md)). Celestial-body anchor proposed and checked against the 2027 sky ([docs/moon-anchor.md](docs/moon-anchor.md)). No code yet.

## Next steps
1. Decide whether the celestial-body anchor replaces the anchor/neighbor/stretch loop; if yes, fold it into `docs/tonights-sky.md`.
2. Review the user journey draft and decide its open questions (day rollover time, first-game lesson, streak freeze, share link behavior, progress export).
3. Pick the web stack and build tooling (browser-only, static hosting).
4. Spike the data layer: load d3-celestial constellation lines and stars, and use astronomy-engine to list constellations above 25° at 9pm for a given latitude band and date.
5. Curate the northern pool: about 45 constellations in 3 difficulty tiers, each with a brightest-star name and a one-line hint.
6. Build one playable card: star dots, guess chips, the 4-step hint ladder, direction feedback.
7. Build the rest of the MVP: daily selection rule, Neighbor and Stretch cards, Moon and planet bonus cards, sky dome, share text, atlas and streak in local storage.

## Ideas
- **Celestial-body anchor**: each day anchors on the Moon, a planet, or a bright star, with 3 random surrounding constellations and nearby bonus bodies. Anchor study done. Status: idea (`docs/moon-anchor.md`)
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
- 2026-12-13 Design plan written
- 2026-12-13 Anchor study: Moon/planet/bright-star anchor availability for 2027 (`docs/moon-anchor.md`)
- 2026-12-13 Competitor research (`docs/competitors.md`)
- 2026-12-13 Decided: chips for answers, 4 guesses per card, daily streak counted on finishing the set
