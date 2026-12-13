# Roadmap

<!-- Seeded 2026-12-13 from docs/tonights-sky.md. Prune or reorder freely. -->

## Current progress
<!-- updated 2026-12-13 on main @ initial commit -->
Design plan written and its open questions decided ([docs/tonights-sky.md](docs/tonights-sky.md)). No code yet.

## Next steps
1. Pick the web stack and build tooling (browser-only, static hosting).
2. Spike the data layer: load d3-celestial constellation lines and stars, and use astronomy-engine to list constellations above 25° at 9pm for a given latitude band and date.
3. Curate the northern pool: about 45 constellations in 3 difficulty tiers, each with a brightest-star name and a one-line hint.
4. Build one playable card: star dots, guess chips, the 4-step hint ladder, direction feedback.
5. Build the rest of the MVP: daily selection rule, Neighbor and Stretch cards, Moon and planet bonus cards, sky dome, "Go look" card, share text, atlas and streak in local storage.

## Ideas
- **Hard mode** (no line drawings, possibly typed answers): Status: planned for after v1 (`docs/tonights-sky.md`)
- **Southern hemisphere easy tier** (Crux, Scorpius, Carina): Status: planned (`docs/tonights-sky.md`)
- **"1 hour after dark" for bright high-latitude summers**: Status: planned (`docs/tonights-sky.md`)
- **City light pollution note on "Go look" card**: Status: planned (`docs/tonights-sky.md`)
- **Push reminders**: Status: idea, after v1
- **Friends or leaderboards**: Status: idea, after v1
- **More than 2 bonus types**: Status: idea, after v1
- **Accounts or a backend**: Status: dropped for v1 (everything stays on the device)
- **AR or camera features**: Status: dropped for v1
- **Deep-sky objects**: Status: dropped for v1

## Done
- 2026-12-13 Design plan written
- 2026-12-13 Decided: chips for answers, 4 guesses per card, daily streak counted on finishing the set
