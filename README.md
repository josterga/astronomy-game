# Tonight's Sky (working title)

A daily browser game that teaches beginners to recognize the constellations above them tonight. Each night starts from tonight's guide, the Moon, a planet, or a bright star in the real 9pm sky at the player's location, with one constellation from the sky around it to identify by type, name, and location, and bonus cards for any Moon or planet nearby. Everything runs on the device: no accounts, no backend.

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
```

`render.py` takes optional constellation IDs after the output folder (e.g. `Ori UMa Cas`). `puzzles.py` reads three environment variables:

- `EXCLUDE_NIGHTS`: how many previous nights' picks to avoid (default `1`).
- `PICKS`: constellations per night (default `3`).
- `FIGURE_MODE`: `1` counts a constellation as near the guide by its stick figure, `0` by its area (default `1`).

## Project docs

- [roadmap.md](roadmap.md): progress, next steps, ideas
- [docs/](docs/): plans, designs, decisions
- [docs/tonights-sky.md](docs/tonights-sky.md): game design

## Credits

- Star patterns and names: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD license)
- Sky positions, Moon, and planets: [astronomy-engine](https://github.com/cosinekitty/astronomy)
