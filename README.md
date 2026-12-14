# Noctle

A nightly star hop: a daily browser game that teaches beginners to recognize the constellations above them tonight. Each night starts from tonight's guide, a planet or a bright star in the real evening sky at the player's location, with three constellation cards from the sky around it, each identified by type, name, and location. Everything runs on the device: no accounts, no backend.

## App

The game is a Vite + TypeScript web app, mobile-first, in `src/`:

- `src/engine/`: night date, guide, picks, and sky geometry; no DOM.
- `src/data/`: loads the compact sky assets, facts, and time-zone cities; no DOM.
- `src/game/`: tonight's puzzle for a place, location scoring, share text, and what's saved on the device; no DOM.
- `src/ui/`: everything drawn on screen.
- `scripts/`: build-time data conversion, run by Node.

Prerequisites: Node.js 22.18 or later (it runs the TypeScript in `scripts/` directly), npm.

```sh
npm install        # once
npm run data       # rebuild the sky assets and the schedule (dev, test, typecheck, and build run it first)
npm run dev        # local dev server with hot reload
npm run dev:phone  # the same over HTTPS on your network, to play on a phone (see below)
npm test           # unit tests (Vitest)
npm run typecheck  # TypeScript check
npm run build      # type check, then a static build in dist/
npm run preview    # serve dist/ locally
```

The build uses relative asset paths, so `dist/` works from any folder on a static host.

To try the app on a phone, run `npm run dev:phone` and open the **Network** URL it prints (`https://<your computer's address>:5173/`) on a phone on the same Wi-Fi. The certificate is self-signed, so the browser shows a warning first: on iOS Safari tap "Show Details", then "visit this website". HTTPS matters because browsers allow location and the share sheet only on secure pages; over plain `http://` on the network, "Use my location" can't work and Share falls back to Copy.

### Deploy

The live site is GitHub Pages at https://josterga.github.io/astronomy-game/. Every push to `main` runs `.github/workflows/deploy.yml`: install, `npm test`, `npm run build`, then publish `dist/` to Pages. A failing test stops the run, so nothing broken is published. To redeploy without a push: Actions → "Test and deploy" → "Run workflow". The repository's Pages source is set to "GitHub Actions" (Settings → Pages).

`main` is protected: force-pushes and deleting it are blocked, admins included.

### How the app plays

1. **Setup** (first visit): the browser's location, or the nearest time-zone city picked from a list, preset from the browser's time zone. The location is saved as the default and can be changed ("Change" in the header) only on a later puzzle day, before that day's puzzle is started. The puzzle uses the latitude rounded to a 5° band; the place name shown and shared is the nearest time-zone city.
2. **Night:** tonight's guide, a progress row, and three cards. Each card asks the type, then the name, flips to its facts, then asks the player to tap where the constellation sits on the sky around the guide. A placement counts if it's within half the figure's radius of its center, kept between 4° and 12° (`src/engine/figure.ts`).
3. **Score card:** the score out of 9 and the answering time (a clock that runs only while a question is open, shown in the header while playing), the time until the next puzzle (local sunrise), Share (text, the phone's share menu, Copy), and tonight's sky with all three constellations; tapping one scrolls back to its card.

The design direction (palette, dark only, scoring, share marks) is in `docs/design-direction.md`.

### Saved on the device

`localStorage`, nothing sent anywhere:

| Key | Holds |
|---|---|
| `noctle.location` | latitude, longitude, source (`gps` or `zone`), the place name, and the puzzle night it was set on |
| `noctle.progress` | tonight's date, band, the answers given on each card, and the answering time so far, saved after every answer and whenever the clock pauses; reopening resumes there, and a finished night reopens on its score card |

Clearing site data resets both.

### Sky assets

`scripts/build-data.ts` reads the d3-celestial copy and `IAU-CSN.txt` in `research/engine-spike/data/` and the type table in `docs/constellation-types.md`, and writes `src/data/generated/sky.json` (gitignored, about 116 KB, 50 KB gzipped):

- every star of magnitude 5.0 or brighter, plus every stick-figure star and Mira, with IAU names and Bayer or Flamsteed designations;
- all 88 stick figures, with vertices exactly as in d3-celestial so the engine matches the Python reference;
- each constellation's Latin genitive, for labels like "β Monocerotis";
- the pool (d3-celestial ranks 1 and 2, 46 constellations) with each one's type, figure, difficulty, and brightest star.

The script stops with an error if a pool constellation has no row in the type table, or a row names a constellation outside the pool. It lists stick-figure vertices with no catalogue star within 0.05°.

It also writes `src/data/generated/places.json`: the 418 time-zone cities in tzdb's `zone.tab` (public domain, copied from `/usr/share/zoneinfo/zone.tab` into `research/engine-spike/data/`), each with its zone ID, city name, country, and coordinates.

The same script checks the written card-back facts in `content/facts.yaml` against the style guide in `docs/fact-cards.md` (length, reading grade, color words, a source, verified status, and a checked date on every line) and writes `src/data/generated/facts.json`. It stops with every problem listed if a line breaks a rule. `research/playtest/build.py` uses these facts in place of the drafts when the file exists, so run `npm run data` before building a demo.

### Puzzle schedule

`scripts/build-schedule.ts` runs the engine for all 37 latitude bands and writes `public/puzzles/<band>.json` (gitignored, about 250 KB per band, 20 KB gzipped), which the build copies to `dist/puzzles/`. Each file has the same shape as `research/engine-spike/schedule.py`'s output: each night's guide (ID and display name) and its three constellations in play order, each with its 4 name choices. Optional arguments set the start date and the number of nights (defaults: 2026-12-01, 1100, which runs to 2029-12-04). A longer run from the same start date leaves the earlier nights unchanged:

```sh
node scripts/build-schedule.ts 2026-12-01 1100
```

The app fetches only the player's band (`src/data/schedule.ts`).

### Engine

- `puzzles.ts`: the nightly rules (guide, constellations around it, three picks in play order, name chips) for a latitude band.
- `night.ts`: which evening's puzzle is being played. A new puzzle starts at local sunrise; where the sun doesn't rise or set that day, at 6am local solar time.
- `geometry.ts`: the sky at 9pm local solar time for an exact place: guide position, card drawings, and the whole-sky dome.
- `schedule.ts`: one band's schedule, as the build writes it.
- `band.ts`: latitude bands and their labels.

The tests compare the engine with the Python reference using fixtures in `src/engine/fixtures/`: every night of the 400-night schedule for five bands (`picks.json`), and `build.py`'s sky data for five places (`geometry.json`). After a rule change in the Python, regenerate them:

```sh
.venv/bin/python research/engine-spike/fixtures.py src/engine/fixtures
```

## Research spike

Python scripts in `research/engine-spike/` test puzzle variety and constellation drawing. Results are in [docs/engine-spike.md](docs/engine-spike.md).

Prerequisites: Python 3.10 or later.

Setup (once):

```sh
python3 -m venv .venv
.venv/bin/pip install astronomy-engine numpy matplotlib
```

The star and constellation data in `research/engine-spike/data/` is copied from [d3-celestial](https://github.com/ofrohn/d3-celestial/tree/master/data), with its BSD license alongside. Star names come from `IAU-CSN.txt`, the IAU Catalog of Star Names ([WGSN](https://www.pas.rochester.edu/~emamajek/WGSN/IAU-CSN.txt), last updated 2022-04-04), not from d3-celestial. `sky.py` adds Mira (missing from `stars.6.json`) at magnitude 3.5 and applies the IAU names of Corona Australis, Crux's genitive, and Serpens.

Run:

```sh
.venv/bin/python research/engine-spike/accuracy.py
.venv/bin/python research/engine-spike/render.py research/engine-spike/out
.venv/bin/python research/engine-spike/puzzles.py research/engine-spike/out/puzzles.json
.venv/bin/python research/engine-spike/pool_bands.py research/engine-spike/out/pool_bands.json
```

`render.py` takes optional constellation IDs after the output folder (e.g. `Ori UMa Cas`). `puzzles.py` reads three environment variables:

- `EXCLUDE_NIGHTS`: how many previous nights' picks to avoid (default `1`).
- `PICKS`: constellations per night (default `3`).
- `FIGURE_MODE`: `1` counts a constellation as near the guide by its stick figure, `0` by its area (default `1`).
- `GUIDE_MAG`: faintest star magnitude that can be a guide (default `2.0`).
- `MIN_ALT`: lowest altitude, in degrees, at which a constellation's stick-figure stars count toward being near the guide (default `15`).

`schedule.py` writes the nightly puzzle schedule for every 5° latitude band (90S to 90N), one JSON file per band named like the share text (`35N.json`): each night's guide (ID such as `HIP 32349` or `Jupiter`, and display name) and its three constellations in play order, each with its 4 name choices. Optional arguments after the output folder are the start date and the number of nights (defaults: 2026-12-01, 400). Puzzles are computed at 9pm local solar time, which puts the stars and planets within about 1° of the same place at every longitude, so one schedule serves a whole band. Ties are broken with a 32-bit FNV-1a hash of the band and date, which any language can reproduce.

```sh
.venv/bin/python research/engine-spike/schedule.py research/engine-spike/out/schedule
```

`pool_bands.py` runs the puzzle generator for every latitude band, prints a markdown table of picks per constellation per band, and writes the counts to JSON. It reads the same environment variables. Results are in [docs/constellation-pool.md](docs/constellation-pool.md).

## Playtest mockup

`research/playtest/build.py` takes one night's puzzle from the band's schedule (the same rules as `schedule.py`, replayed from 2026-12-01) and writes a self-contained HTML file with three variants: A, one constellation in three tiers (type, name, location); B, three constellations guessed by name with a hint ladder; C, three constellations in three tiers each. It uses the spike's data and Python setup above.

```sh
.venv/bin/python research/playtest/build.py
open research/playtest/demo-c-2026-12-13.html
```

`ZOOM_REACH` sets how many degrees around the guide the sky view frames (default `40`).

Each build writes two pages: `demo-c-<date>.html`, the core loop as designed (Variant C), and `playtest-<date>.html`, all three tested variants side by side.

With no arguments it builds central California (36.75°N, 119.77°W) for the night of 2026-12-13 (UTC offset −8). For another night or place, pass latitude, longitude, date, UTC offset in hours, and a place name:

```sh
.venv/bin/python research/playtest/build.py 51.5 -0.13 2026-12-20 0 London
```

Card backs show a constellation's star count, story, and how to spot it. The story and spot-it lines come from `research/playtest/facts-draft.json`, unsourced drafts for a few constellations; others show their brightest star and zodiac membership instead.

The sky is drawn for the exact place at 9pm local solar time, shown in the place's clock time from the UTC offset. A build overwrites any earlier pages for the same date.

The page is plain HTML, SVG, and JavaScript with the night's data inlined; no server is needed.

## Project docs

- [roadmap.md](roadmap.md): progress, next steps, ideas
- [docs/](docs/): plans, designs, decisions
- [docs/tonights-sky.md](docs/tonights-sky.md): game design

## Credits

- Star patterns: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD license)
- Star names: [IAU Catalog of Star Names](https://www.iau.org/public/themes/naming_stars/), IAU Working Group on Star Names (CC BY)
- Sky positions, Moon, and planets: [astronomy-engine](https://github.com/cosinekitty/astronomy)
- Time-zone cities: [tzdb](https://www.iana.org/time-zones) `zone.tab` (public domain)
- Constellation facts: written in our own words and checked against Ian Ridpath's [Star Tales](http://www.ianridpath.com/startales/contents.html)
