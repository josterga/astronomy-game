# Launch plan

Two launches:

1. **Demo site on GitHub Pages.** Static, mobile-first, everything computed and stored on the player's device.
2. **Light backend.** A small server and database behind the same frontend, for features that need data shared between players.

Game design is in [tonights-sky.md](tonights-sky.md). Each item below is marked **decided** or **proposed**.

## Stack (both launches)

- **Vite + TypeScript** **(decided)**.
- **No UI framework, at first** **(proposed).** Plain TypeScript modules rendering DOM and SVG, as in the playtest mockup (`research/playtest/template-c.html`). A small framework (Preact, Svelte) can be added if screen state gets complicated.
- **Mobile-first** **(decided):**
  - designed at 360px width first;
  - tap targets at least 44px;
  - tap to place on the sky view, no dragging;
  - nothing that depends on hover;
  - the progress row stays pinned while scrolling;
  - small data downloads.
- **Sky math:** astronomy-engine's JavaScript package in the browser **(decided).**
- **Star data:** d3-celestial (BSD, attribution in the app) **(decided)**. A build-time script turns it into compact assets: stick-figure stars, lines, names, type labels, and facts. The full `stars.6.json` (about 650 KB) never ships to phones **(proposed)**.
- **Tests:** Vitest for the engine **(proposed)**. The schedule generator must pick the same guide and constellations as `research/engine-spike/puzzles.py` for the same band and night, and the sky geometry must match `research/playtest/build.py` for the same night and place.

### Code layout (proposed)

| Module | Job | Touches the DOM? |
|---|---|---|
| `engine/` | Night date (sunset to sunrise), guide choice and picking three constellations (used by the schedule generator), sky geometry (altitude/azimuth, sky-view projection, card projection) | No |
| `data/` | Loads the compact star and constellation assets | No |
| `store/` | Location and tonight's progress in browser storage in launch 1; streak and history with the backend in launch 2 | No |
| `ui/` | Progress row, cards and flip, tiers, sky view and tap to place, share | Yes |
| `scripts/` | Build-time data conversion from d3-celestial, and the puzzle schedule per band | No |

### Same puzzle for everyone, without a server

Everyone in a latitude band gets the same guide and the same three constellations each night **(decided)**. The selection rules depend on what earlier nights picked (least recently used, and never yesterday's picks), so the schedule is generated at build time: `scripts/` runs the engine over every night from the start date, 2026-12-01, for 1,100 nights (to 2029-12-04) and writes one small file per band, `puzzles/<band>.json`, listing each night's guide ID and three constellation IDs in play order, each with its 4 name chips. The device reads tonight's entry and draws the sky geometry for the player's exact location. Ties in the picks are broken by a portable hash of band and night (not a language's random-number generator), so the Python reference and the TypeScript generator agree. A rule or pool change starts a new schedule from a chosen date and leaves earlier nights as they were.

The reference rules are `research/engine-spike/puzzles.py` (`run()`, `name_choices()`), and the TypeScript generator must match them exactly:

- **Time and place:** band latitude (a multiple of 5), longitude 0, 21:00 UT on each date.
- **Hash:** 32-bit FNV-1a over UTF-8 (`sky.fnv1a`). The night's tag is `<band>:<YYYY-MM-DD>`, e.g. `35:2026-12-15` or `-30:2026-12-15`.
- **Guide:** candidates are Venus, Mars, Jupiter, and Saturn (magnitude 1.5 or brighter, at least 10° up) and stars of magnitude 2.0 or brighter at least 20° up. A star within 1′ of a brighter candidate star is left out (Toliman, beside Rigil Kentaurus). Each guide has an ID: the planet's name, or `HIP <number>` for a star. Candidates are sorted by least recently used, then magnitude, then ID (plain string order). The first with at least 3 constellations around it is the guide. Its display name is the IAU name, or the designation and Latin genitive when it has none.
- **Picks:** among the constellations around the guide, yesterday's are excluded when enough remain. The rest are sorted by the night each was last picked, then by `fnv1a("<tag>:<id>")`, and the first 3 are taken. Play order is the stick-figure centre's altitude, highest first, then ID.
- **Name chips:** the other pool constellations of the same type are sorted with those up tonight first, then by `fnv1a("<tag>:<answer>:<other>")`. The first 3 join the answer, and the 4 are sorted by ID.

## Launch 1: demo site on GitHub Pages

**Scope:** the MVP in [tonights-sky.md](tonights-sky.md):
- location setup;
- tonight's guide and three constellation cards;
- the post-game sky;
- share text;
- the answering time: a clock that runs only while a question is open, shown while playing and in the share text.

No accounts, no server, no analytics.

| Phase | Steps |
|---|---|
| **Phase 1: manual** | Create the GitHub repository. Set Vite's `base` to the repository path (`/<repo>/`). Run `npm run build`. Publish `dist/` to GitHub Pages. Pages serves HTTPS, which the browser's location permission requires. |
| **Phase 2: automated** | A GitHub Actions workflow runs the tests, builds, and deploys to Pages on every push to `main`. |

**Limits of launch 1:**
- The success measures (win rate, return rate, share rate) can't be collected.
- Progress lives in one browser on one device.
- The speed ranking isn't possible.

## Launch 2: light backend

**Adds:**
- linked fact entries: names in a fact (constellations, stars, sights such as the Pleiades, terms) open their own fact card ([fact-cards.md](fact-cards.md));
- an anonymous record of each finished puzzle (night, band, tier results, and the answering time launch 1 already measures), which enables the speed ranking ("faster than 72% of players tonight") and the success measures;
- the streak (nights finished in a row), kept with the backend so it survives cleared browser storage and a new device. It needs a way to recognize a returning player without an account, such as an anonymous player ID or a restore code;
- optional backup or sync of progress later.

The frontend stays static and keeps working if the backend is unreachable.

Options for the backend. Prices and limits are from memory, not checked; verify each provider's current pricing pages before choosing.

| Option | Cost | Effort | Tradeoffs |
|---|---|---|---|
| **Cloudflare Workers + D1 (SQLite)** | Free tier covers a small game | Low | Serverless, close to players; frontend can stay on GitHub Pages or move to Cloudflare Pages; Cloudflare-specific APIs |
| **Supabase (Postgres + edge functions)** | Free tier; idle free projects get paused | Low to medium | Real Postgres, built-in auth if accounts ever come; pausing needs a keep-alive or a paid plan |
| **Small VM (Fly.io, Railway) + SQLite or Postgres** | About $5/month | Medium | Full control and no vendor-specific APIs; we run and patch the server |

**Recommendation:** Cloudflare Workers + D1. It's the lightest step up from a static site, and the frontend can move to Cloudflare Pages later without changes.

| Phase | Steps |
|---|---|
| **Phase 1: manual** | Create the database and Worker, deploy with the provider's CLI, and point the frontend's API base URL at it. |
| **Phase 2: automated** | Database migrations and Worker deploys run from GitHub Actions on push to `main`, alongside the frontend deploy. |

**Service rules for launch 2:**
- Check the origin and rate-limit every request.
- Log request metadata (route, status, latency), never request bodies.
- Keep secrets in `.env` (gitignored) or the provider's secret store.
- Every environment variable goes into `.env.example` and the README in the same change.

## Open questions

- GitHub repository name and visibility (public is required for free GitHub Pages on a personal account).
- Custom domain, for either launch.
- Backend choice for launch 2 (recommendation above).
