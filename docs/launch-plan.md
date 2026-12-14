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
  - pointer events with `touch-action: none` for dragging;
  - nothing that depends on hover;
  - the progress row stays pinned while scrolling;
  - small data downloads.
- **Sky math:** astronomy-engine's JavaScript package in the browser **(decided).**
- **Star data:** d3-celestial (BSD, attribution in the app) **(decided)**. A build-time script turns it into compact assets: stick-figure stars, lines, names, type labels, and facts. The full `stars.6.json` (about 650 KB) never ships to phones **(proposed)**.
- **Tests:** Vitest for the engine **(proposed)**. For the same night and place, the TypeScript engine must pick the same guide and constellations as the Python spike (`research/engine-spike/`, `research/playtest/build.py`).

### Code layout (proposed)

| Module | Job | Touches the DOM? |
|---|---|---|
| `engine/` | Night date (sunset to sunrise), guide choice, picking three constellations, bonus bodies, sky geometry (altitude/azimuth, sky-view projection, card projection) | No |
| `data/` | Loads the compact star and constellation assets | No |
| `store/` | Atlas, streak, and history behind one interface; browser storage in launch 1, backend sync added in launch 2 | No |
| `ui/` | Progress row, cards and flip, tiers, sky view and drag, bonus, share | Yes |
| `scripts/` | Build-time data conversion from d3-celestial | No |

### Same puzzle for everyone, without a server

Everyone in a latitude band gets the same guide and the same three constellations each night. The selection rules depend on what earlier nights picked (least recently used, and never yesterday's picks). In launch 1 there's no server to remember that history, so the engine replays the selection from a fixed start date up to tonight. The replay must be deterministic: the same inputs give the same picks on every device **(proposed)**. The sky view itself is drawn for the player's exact location.

## Launch 1: demo site on GitHub Pages

**Scope:** the MVP in [tonights-sky.md](tonights-sky.md):
- location setup;
- tonight's guide and three constellation cards;
- bonus cards;
- the post-game sky;
- share text;
- atlas and streak in browser storage.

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
- an anonymous record of each finished puzzle (night, band, tier results, time), which enables the speed ranking ("faster than 72% of players tonight") and the success measures;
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
- How far back the launch 1 replay starts, and whether launch 2 replaces the replay with stored history.
