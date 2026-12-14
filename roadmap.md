# Roadmap

<!-- Seeded 2026-12-13 from docs/tonights-sky.md. Prune or reorder freely. -->

## Current progress
<!-- updated 2026-12-14 on main @ 8278049 -->
Design settled on Variant C as the core loop: tonight's guide plus three constellation cards, each identified by type, name, and location, with flip-to-facts cards, a progress row, and a clean zoomed sky ([docs/tonights-sky.md](docs/tonights-sky.md)). v1 is one puzzle a night; a perfect night is 9 of 9. Everyone in a latitude band, worldwide, plays the same puzzle at 9pm local solar time; the guide is a planet or bright star. The reference engine (`research/engine-spike/puzzles.py`) follows these rules with a portable FNV-1a tie-break, and `schedule.py` writes the schedule per band (all 37 bands have a puzzle every night for 400 nights). The demo (`research/playtest/demo-c-2026-12-15.html`) takes its picks from that schedule, with 4 name chips, tap to place, and no Lines toggle; an automated headless run plays it through to 9 of 9. Name chosen: Noctle, "a nightly star hop". Two launches planned: a static demo on GitHub Pages, then a light backend ([docs/launch-plan.md](docs/launch-plan.md)). The repository is public at `josterga/astronomy-game`. The app is scaffolded (Vite + TypeScript, Vitest) and merged to `main`, with band labels and rounding, the sky assets built from d3-celestial and the IAU star names (`scripts/build-data.ts`), the engine ported to TypeScript (puzzle rules, night date, sky geometry) and matching the Python reference, the schedule for all 37 bands generated at build time for 1,100 nights from 2026-12-01 (`scripts/build-schedule.ts`), and an empty mobile shell. The data accuracy audit's fixes are in both the Python reference and the data script ([docs/data-accuracy.md](docs/data-accuracy.md)); the schedule was regenerated. Fact cards: the style guide is approved, and the five-constellation pilot (Orion, Ursa Major, Cassiopeia, Taurus, Pisces) is written, verified against Ridpath's *Star Tales*, checked at build time (`content/facts.yaml`, `scripts/facts.ts`), and on the demo's card back. Judged on a phone: the layout stands. All 46 pool constellations are written and verified the same way, and the build requires every one. Design direction is decided (`docs/design-direction.md`). The app UI is built and merged to `main` ([docs/plans/app-ui.md](docs/plans/app-ui.md)): setup by browser location or time-zone city, a night of three cards with facts, location scored to the figure's size, score card with share, progress saved after every answer. Played on a phone and refined (pinned Lock in, 2 × 2 chips, location set once per puzzle day, one label style on the sky, closeness words and the outline sliding to the answer, "Show my guesses", and an answering timer); checked end to end in headless Chrome. Launch 1 is live on GitHub Pages at https://josterga.github.io/astronomy-game/, deployed by GitHub Actions on every push to `main`.

## Next steps
1. Launch 1: check the live site on a phone (https://josterga.github.io/astronomy-game/): location, the share sheet, and a full night.
2. Launch 2: choose the backend (recommended: Cloudflare Workers + D1), then add anonymous puzzle records, success measures, the speed ranking, and the streak.

## Ideas
- **Domain and remote repository**: the public repository is `josterga/astronomy-game` (created 2026-12-14, a neutral name so a rename never moves it; `main` blocks force-pushes and deletion, admins included). A Noctle domain waits for the name decision (noctle.com is taken; .app or .game). Status: repository done; domain deferred until the name is settled
- **Celestial-body guide**: each night starts from the Moon, a planet, or a bright star, with 3 constellations around it and nearby bonus bodies. Status: done, adopted as the core loop (`docs/tonights-sky.md`)
- **Drag to name**: show one constellation at a time with a row of names below (tonight's answers plus decoys from near the guide); drag the image onto its name. Decoys stop the last match being forced; none in week 1, more later. Status: idea
- **Drag onto the sky**: tonight's guide in the middle of a sky view with empty outlines around it; drag each constellation to where it really sits relative to the guide. Teaches position, not just names. Status: idea
- **Staged mechanics**: drag to name early on, drag onto the sky later, both in hard mode. Status: idea
- **Tiered identification** (type → name → location around the guide): Status: done, part of the core loop (`docs/tonights-sky.md`)
- **Three constellations per night, name only** (Variant B): Status: dropped (very challenging in playtest; `docs/playtest-notes.md`)
- **Three constellations per night, three tiers each** (Variant C): Status: done, adopted as the core loop (`docs/tonights-sky.md`)
- **One constellation per night, three tiers** (Variant A): Status: dropped (Variant C preferred in playtest)
- **Constellation facts**: card back with spot it, story, star to know, and tonight, at a grade 5–7 reading level, every written fact sourced and verified. Status: story and spot it done for all 46 (2026-12-14); star to know, more, computed tonight facts, and rotating facts on repeats still planned (`docs/fact-cards.md`, "Order of work" steps 5–6)
- **Linked fact entries**: names in a fact (other constellations, stars, sights like the Pleiades, terms) open their own fact card. Status: planned for launch 2 (`docs/fact-cards.md`)
- **Flip cards and progress row**: each constellation is a card that flips after type and name to show its figure and facts; three slots at the top go locked → current → done. Status: done in the Variant C demo
- **Constellation artwork**: illustrated figures drawn around the stars on the card backs. Best-fit emoji are the placeholder for launch 1. Candidate sources: Stellarium's constellation art, historical atlases (Hevelius, Bode); licenses to check before use. Status: idea, after launch 1
- **Tonight's sky overview**: general detail about tonight's sky in the game (Moon phase, which planets are up or rising, notable sights, what's coming into season). Status: idea
- **Clean sky view and starred drag outline**: a sky view with minimal clutter, and a drag outline that shows its stars as well as its lines, for dot-for-dot alignment. Status: done in the Variant C demo (`docs/playtest-notes.md`)
- **Answering timer**: a clock that runs only while a question is open (paused on the flipped card, after a lock-in, and in the background), shown running in the header, on the score card, and in the share text. Status: done (2026-12-14) in launch 1; launch 2's speed ranking uses it
- **Speed ranking**: score each tier on accuracy; time to answer is pooled across everyone playing the same night's puzzle (same latitude band), and the player sees their placement, e.g. "faster than 72% of players tonight". Needs a small anonymous backend (no accounts). Status: planned for launch 2 (`docs/launch-plan.md`)
- **Final name**: "Tonight's Sky" is used as a feature name by Almagest, Star Hunter, and Skyfarer, and "TonightSky" is a desktop game. Status: done (2026-12-14), brand **Noctle** (Latin *nox, noctis* + -le) with "star hop" as the description, e.g. "a nightly star hop from tonight's guide". Conflicts found 2026-12-14: noctle.com is registered (2026-11-14) to a pre-launch Indian trading platform also called Noctle; an itch.io owl platformer is named Noctle; noctle.app, .io, .net, .game and playnoctle.com have no DNS records (unverified as available). "Star Hopper" as the brand dropped: many games and a Hong Kong Space Museum app ("Star Hoppers") use it.
- **Hard mode** (no line drawings, possibly typed answers): Status: planned for after v1 (`docs/tonights-sky.md`)
- **Southern hemisphere easy tier** (Crux, Scorpius, Carina): Status: planned (`docs/tonights-sky.md`)
- **Schedule length**: the app's schedule runs 1,100 nights from 2026-12-01, to 2029-12-04, and every build regenerates the same run, so a rebuild doesn't extend it. Status: done (2026-12-14); extend it (a longer run from the same start leaves earlier nights unchanged) well before 2029-12-04
- **Polar puzzle start**: above the polar circles, days with no sunrise start the new puzzle at 6am local solar time (engine default). Status: idea, open (`docs/user-journey.md`)
- **"1 hour after dark" for bright high-latitude summers**: Status: planned (`docs/tonights-sky.md`)
- **"Go look" card** (where to face tonight, city light pollution notes): Status: dropped (2026-12-13)
- **Rename to "Constellations"**: the most obvious name, and a sibling to NYT's *Connections*. It fits as a buyer's rename ("NYT Constellations") more than as the indie launch name: hard to find by search, descriptive so hard to trademark, crowded by Constellationdle, Constellate, and Constelly, and easily confused with *Connections*. Meanwhile it works as the descriptor beside a distinctive brand, e.g. "Star Hop: a nightly constellations game". Status: idea
- **North star: picked up by NYT Games**: the long-shot outcome to design toward: a ritual simple enough to share, clean IP, and a name ready for a trademark filing. Status: idea
- **Familiar names for stars with no IAU name**: a short reviewed list for stars players know by other names, e.g. Regor (γ² Velorum, a southern guide on 250 band-nights) and Cassiopeia's brightest (γ Cas, d3's "Navi"; or show Schedar, as many references do). Status: idea, review later (`docs/data-accuracy.md`)
- **Hydra's type**: Creature or Animal. Status: done (2026-12-14), stays Creature; type note corrected to the single-headed water snake
- **Perseus and Hercules both "Hero"**: two name chips can carry the same figure label on one night. Status: dropped (2026-12-14, constellation art will tell them apart)
- **Rank-3 constellations in the pool**: small, recognizable figures outside d3-celestial ranks 1–2 (Lepus, Corvus, Delphinus, Sagitta, Triangulum, Coma Berenices, Corona Australis, Lupus). Status: idea, untested (`docs/constellation-pool.md`)
- **Full star field by default**: every card starts with the full star field and lines on. Status: done, adopted (`docs/tonights-sky.md`), in the Variant C demo
- **Isolate constellation hint** (free hint on the type tier that hides background stars): Status: dropped (2026-12-14 playtest: with lines on, background stars don't get in the way)
- **Drop the "Lines" toggle**: lines always on; hard mode (after v1) is the only way to play without lines. Status: done (2026-12-14), removed from the design and the demo
- **Per-player picks by difficulty** (Starter favored in week 1, Faint from month 2): Status: dropped (2026-12-14, everyone in a band must get the same puzzle)
- **Location score scaled to figure size**: the 12° pass distance is generous for small figures (Aries, about 10° across) and tight for large ones (Hydra); scale it to the figure's size, or score by how many stars line up. Status: done (2026-12-14), decided: correct within half the figure's radius, clamped to 4°–12°; the stars-line-up rule kept as a hard-mode candidate (`docs/design-direction.md`)
- **Moon as the guide**: dropped from the core loop 2026-12-14 (one Moon puzzle can't be true for a whole band); could return as a sight in the sky view. Status: idea
- **Atlas**: dropped for v1 (2026-12-14): v1 is one puzzle a day. Status: idea, after v1
- **Trademark check on Noctle**: search USPTO and EUIPO before the name goes into the package, repository, and domain (noctle.com and an itch.io game already use it). Status: idea, before launch 1
- **Difficulty levels in the shared picks**: use the levels in the one shared puzzle, e.g. at most one Faint per night. Status: idea
- **Rename card steps or difficulty levels**: both were called "tiers" (type → name → location steps on a card, and constellation difficulty). Status: idea
- **Figures in the progress row**: done slots show a small drawing of the constellation's stars and lines instead of the placeholder emoji, plus name and marks. Status: done in the Variant C demo
- **Slimmer score card**: the progress row already shows each constellation with its marks, so the score card's row of three cards repeats it; keep the score, tonight's sky, and the share text. Status: done in the Variant C demo; constellations on the sky link back to their cards
- **Place name for the share text**: the app gets coordinates, not a name. Status: done (2026-12-14), the nearest time-zone city from tzdb `zone.tab`, or the city the player picks
- **Push reminders**: Status: idea, after v1
- **Friends or leaderboards**: Status: idea, after v1
- **Bonus cards** (Moon and planet questions after the three cards, ★ in the share grid): Status: idea, set aside from the core loop 2026-12-14: felt unrelated to the cards and inferable (`docs/bonus-cards.md`)
- **More than 2 bonus types**: Status: idea, after v1
- **Streak**: nights finished in a row. Status: planned for launch 2, with the backend (dropped from launch 1 on 2026-12-14: browser storage loses it when site data is cleared; needs an anonymous player ID or restore code) (`docs/launch-plan.md`)
- **Light backend**: anonymous puzzle records, success measures, speed ranking. Status: planned for launch 2 (`docs/launch-plan.md`)
- **Accounts**: Status: dropped for v1
- **AR or camera features**: Status: dropped for v1
- **Deep-sky objects**: Status: dropped for v1

- **Glowing stars**: draw stars with a soft glow like real stars, then a subtle glimmer or flicker; possibly scale the dots down once they glow. Glow first. Status: glow and glimmer done in the demo (2026-12-14); smaller dots still an idea
- **Branding, colors, and UX direction**: decide the visual identity (palette, type, logo) and UX conventions before the app UI is built. Status: done (2026-12-14): Observatory palette, system font, dark only, ⭐/▫️ share marks; options not chosen kept in `docs/design-direction.md`, mockup in `research/design/direction-options.html`. A logo beyond the "✦ Noctle" wordmark is still open
- **Clearer guide wording**: "Tonight's guide" doesn't say what it means; reshape it to something like "Tonight's constellations are near the star ___" (or planet). Status: done in the demo ("Tonight's constellations are near the star Alhena…")
- **Progress chips update per question**: each slot fills in as its questions are answered (a mark per tier as it happens), and the constellation's figure is drawn in the slot after question 2 rather than after the location. Status: done in the demo
- **Action buttons on the right**: move Next, Lock in, and similar buttons to the right side of the screen, within thumb reach. Status: done in the demo (primary buttons right-aligned)
- **Better-defined facts**: the card back shows three facts: how many stars make up the figure, its story (history or myth), and how to spot it, last as the lead-in to finding it on the sky; star to know and tonight move behind the optional "more" tap. Status: decided (2026-12-14), in `docs/fact-cards.md`; in the demo with unsourced drafts for 7 constellations (`research/playtest/facts-draft.json`)
- **Fact-card color bands**: the style guide's `bv` → color-word bands are our own tuning (Betelgeuse's 1.50 sits below Aldebaran's 1.54, so the top band allows orange or red). Status: done (2026-12-14), kept as the guide's rule (`docs/fact-cards.md`)
- **Latitude-limited facts**: a `lat` range on a fact line so it shows only in bands where it holds (e.g. a hop to Polaris). Status: dropped (2026-12-14): every line must hold in every band where its constellation is played, the simpler rule
- **Orion story rewrite**: "In Greek myth, a scorpion killed the hunter. The two were placed on opposite sides of the sky." Status: done (2026-12-14), sourced to Ridpath
- **Centaurus and Canes Venatici drawn with the fainter star of a double**: d3-celestial's vertices match Toliman (α Cen B, 1.35) instead of Rigil Kentaurus (α Cen A, −0.01), and α¹ CVn (5.6) instead of Cor Caroli (α² CVn, 2.9), so each figure's brightest point is drawn too faint; the brightest-star label is already right (`docs/data-accuracy.md` row 1). Status: idea, open
- **Red night mode**: a switch that tints every screen red to protect night vision. Status: idea (`docs/design-direction.md`)
- **Light mode**: follow the phone's setting for daytime play. Status: idea (`docs/design-direction.md`)
- **Feedback: compare on a wrong name**: after a wrong name, show the picked constellation's small figure beside the right one ("You picked Perseus"). Status: idea (2026-12-14 feedback options)
- **Feedback: motion on answers**: a short star sparkle on right, a gentle shake on wrong; off with reduced motion. Status: idea
- **Feedback: direction from the guide in words**: "Perseus sits up and left of Menkalinan" after a placement. Status: idea
- **Feedback: target ring**: a faint ring of the allowed miss around the true center after lock-in. Status: idea
- **Stronger feedback**: closeness words on a placement, the outline sliding to the answer, and "Show my guesses" on the score card. Status: done (2026-12-14), kept from the `try/feedback` trial
- **Verdict on the card back** ("✓ Yes" / "✗ Not quite: it's" above the name): Status: dropped (2026-12-14, tried and disliked on the card; the name feedback stays as a line under the card)
- **Share modal**: the score screen's Share button opens a modal with the share text, the phone's share sheet (Web Share API) where available, and Copy, so sharing never needs scrolling. Status: decided (2026-12-14), in `docs/tonights-sky.md`; done in the demo

## Done
- 2026-12-14 Launch 1 deploy: GitHub Actions workflow tests, builds, and publishes to GitHub Pages on every push to `main`
- 2026-12-14 Public repository `josterga/astronomy-game` created and `main` pushed; branch protection blocks force-pushes and deletion of `main`
- 2026-12-14 Merged `feat/fact-cards` and `feat/app-ui` into `main` (fast-forward to 1e73f6d)
- 2026-12-14 Answering timer: running clock in the header, final time on the score card and in the share text; pauses while reading and in the background; saved with tonight's progress
- 2026-12-14 Stronger feedback kept from the `try/feedback` trial: closeness words on a placement, the outline sliding to the answer, "Show my guesses" on the score card
- 2026-12-14 Streak taken out of launch 1 (code and docs) and moved to launch 2 with the backend
- 2026-12-14 Phone playtest fixes: Lock in pinned to the bottom of the screen; answer chips in a 2 × 2 grid; question 1 reads "What is this constellation a picture of?"; location set once per puzzle day ("Change" hidden once tonight's puzzle starts); `npm run dev:phone` serves over HTTPS for location and the share sheet on a phone
- 2026-12-14 App UI built on `feat/app-ui` (`docs/plans/app-ui.md`): setup, night, score card, share, streak, resume; time-zone cities from tzdb `zone.tab` for the fallback location and the shared place name
- 2026-12-14 Design direction decided (`docs/design-direction.md`): Observatory palette, dark only, location scored at half the figure's radius within 4°–12°, ⭐/▫️ share marks; comparison mockup in `research/design/direction-options.html`
- 2026-12-14 Fact cards, Core and Faint batches: all 46 pool constellations verified in `content/facts.yaml`; the build now requires every pool constellation
- 2026-12-14 Fact cards, Starter batch: the other 15 Starter constellations verified against Ridpath in `content/facts.yaml` (20 of 46 done); color check fixed for hyphenated color words
- 2026-12-14 Fact-card pilot judged on a phone: layout and line style kept for the other 41
- 2026-12-14 Fact-card pilot: five constellations verified against Ridpath's *Star Tales* in `content/facts.yaml`; build checks in `scripts/facts.ts` (length, sentences, reading grade, color words, source, status, date) with tests; `facts.json` feeds the demo; Pisces cord reason and North Star and Great Square hops removed as untrue in some bands (`docs/fact-cards.md`, "Pilot results")
- 2026-12-14 Fact-card style guide approved: voice, length, story and spot-it rules, color words, words to avoid, sources (`docs/fact-cards.md`)
- 2026-12-14 Schedule generator: `scripts/build-schedule.ts` writes `public/puzzles/<band>.json` for all 37 bands from the TypeScript engine, identical to `schedule.py` on all 14,800 band-nights; `src/data/schedule.ts` fetches a band and finds a night
- 2026-12-14 Engine ported to TypeScript: `puzzles.ts` matches `puzzles.py` on every night of the 400-night schedule for 5 bands; `geometry.ts` matches `build.py` for 5 places; `night.ts` starts a new puzzle at local sunrise; fixtures from `research/engine-spike/fixtures.py`
- 2026-12-14 Data accuracy fixes (`docs/data-accuracy.md`): brightest star from the constellation's own stars, genitive labels, IAU star names (WGSN), Mira added, Toliman out of the guides, guides keyed by HIP, Serpens joined; in `sky.py`, `puzzles.py`, `build.py`, and the data script; schedule regenerated
- 2026-12-14 Sky assets: `scripts/build-data.ts` writes stars to magnitude 5.0 plus figure stars, all 88 stick figures, names, and the 46-constellation pool with types and difficulty; pool lines and star positions match the Python loaders exactly
- 2026-12-14 Decided: latitude rounds to the nearest 5° band, exact half steps away from the equator; `bandFor` in `src/engine/band.ts` (`docs/tonights-sky.md`)
- 2026-12-14 App scaffolded: Vite + TypeScript + Vitest, mobile shell, `src/engine/band.ts` (band labels as in `schedule.py`); README runbook section
- 2026-12-14 Playtest 3 recorded (`docs/playtest-notes.md`); schedule set to start 2026-12-01 and run 400 nights per build (`docs/launch-plan.md`)
- 2026-12-14 Lines toggle dropped; `docs/user-journey.md`, `docs/competitors.md`, and the design doc's MVP and repeats brought up to date (no atlas, no per-player spaced repetition)
- 2026-12-14 Demo follows the decided rules: picks from the band schedule, 9pm local solar time shown in clock time, 4 name chips, tap to place then "Lock in" (`research/playtest/demo-c-2026-12-15.html`)
- 2026-12-14 Reference engine: no Moon guide, FNV-1a tie-breaks, picks in play order with 4 name choices; `schedule.py` writes one schedule per 5° band
- 2026-12-14 Pre-build review decided: one puzzle per band worldwide at 9pm local solar time, no Moon guide, schedule generated at build time with a portable tie-break hash, 4 name chips, tap to place, no atlas in v1 (`docs/tonights-sky.md`, `docs/launch-plan.md`)
- 2026-12-14 Bonus cards moved out of the core loop and the demo into an idea (`docs/bonus-cards.md`)
- 2026-12-14 Variant C demo: progress row as navigation (Score slot, highlights the section on screen), score card, auto-scroll to the next question, card pinned during type and name; Isolate hint dropped
- 2026-12-14 Variant C demo updated (`research/playtest/demo-c-2026-12-14.html`): Noctle name, full star field with lines on, free Isolate constellation hint, magnitude 2.0 guides and 15° floor
- 2026-12-14 Renamed the project to Noctle in the README and docs
- 2026-12-14 Decided: cards start with the full star field and lines on; free Isolate constellation hint on the type tier (`docs/tonights-sky.md`)
- 2026-12-14 Decided: picks are the same for everyone in a band; progression changes only card visuals (`docs/tonights-sky.md`)
- 2026-12-14 Decided: difficulty levels Starter (19), Core (19), Faint (8) (`docs/constellation-pool.md`, `docs/constellation-types.md`)
- 2026-12-14 Decided: guide stars to magnitude 2.0, altitude floor 15° for picks (`docs/constellation-pool.md`)
- 2026-12-14 Constellation pool audit per latitude band: `pool_bands.py`, `GUIDE_MAG` setting, and results (`docs/constellation-pool.md`)
- 2026-12-14 Fact-card plan: grade 5–7 reading level for any audience; linked entries planned for launch 2 (`docs/fact-cards.md`)
- 2026-12-14 Decided: the game is named Noctle, described as a nightly star hop
- 2026-12-14 Type labels reviewed and accepted; emoji placeholder art accepted for launch 1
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
