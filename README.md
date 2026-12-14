# Tonight's Sky (working title)

A daily browser game that teaches beginners to recognize the constellations above them tonight. Each night starts from tonight's guide, the Moon, a planet, or a bright star in the real 9pm sky at the player's location, with three constellation cards from the sky around it, each identified by type, name, and location, and bonus cards for any Moon or planet nearby. Everything runs on the device: no accounts, no backend.

## Research spike

Python scripts in `research/engine-spike/` test puzzle variety and constellation drawing. Results are in [docs/engine-spike.md](docs/engine-spike.md).

Prerequisites: Python 3.10 or later.

Setup (once):

```sh
python3 -m venv .venv
.venv/bin/pip install astronomy-engine numpy matplotlib
```

The star and constellation data in `research/engine-spike/data/` is copied from [d3-celestial](https://github.com/ofrohn/d3-celestial/tree/master/data), with its BSD license alongside.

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

`pool_bands.py` runs the puzzle generator for every latitude band, prints a markdown table of picks per constellation per band, and writes the counts to JSON. It reads the same environment variables. Results are in [docs/constellation-pool.md](docs/constellation-pool.md).

## Playtest mockup

`research/playtest/build.py` computes one night's puzzle and writes a self-contained HTML file with three variants: A, one constellation in three tiers (type, name, location); B, three constellations guessed by name with a hint ladder; C, three constellations in three tiers each. It uses the spike's data and Python setup above.

```sh
.venv/bin/python research/playtest/build.py
open research/playtest/demo-c-2026-12-13.html
```

`ZOOM_REACH` sets how many degrees around the guide the sky view frames (default `40`).

Each build writes two pages: `demo-c-<date>.html`, the core loop as designed (Variant C), and `playtest-<date>.html`, all three tested variants side by side.

With no arguments it builds central California (36.75°N, 119.77°W) for 9pm PST on 2026-12-13. For another night or place, pass latitude, longitude, date, UTC offset in hours, and a place name:

```sh
.venv/bin/python research/playtest/build.py 51.5 -0.13 2026-12-20 0 London
```

The page is plain HTML, SVG, and JavaScript with the night's data inlined; no server is needed.

## Project docs

- [roadmap.md](roadmap.md): progress, next steps, ideas
- [docs/](docs/): plans, designs, decisions
- [docs/tonights-sky.md](docs/tonights-sky.md): game design

## Credits

- Star patterns and names: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD license)
- Sky positions, Moon, and planets: [astronomy-engine](https://github.com/cosinekitty/astronomy)
