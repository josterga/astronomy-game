# Engine spike: puzzle variety and constellation drawing

Run 2026-12-13. Code in [`research/engine-spike/`](../research/engine-spike/); how to rerun it is in the [README](../README.md#research-spike). Tests the celestial-body anchor model from [moon-anchor.md](moon-anchor.md) against two questions:

1. Is there enough sky data to build a different puzzle most nights?
2. Can the constellations be drawn accurately from open data?

**Answer: yes to both**, with the tuning notes below.

## 1. Drawing accuracy

### Line data matches the star catalog

`accuracy.py` checks every stick-figure vertex in d3-celestial `constellations.lines.json` against `stars.6.json` (5,044 stars to magnitude 6):

- 88 constellations have stick figures.
- **758 of 759 vertices (99.9%)** sit within 0.05° of a catalogued star.
- The one miss is in Cetus at RA 34.84°, Dec −2.98°, the position of Mira, a variable star that falls outside the magnitude-6 catalog.
- 12 vertices sit on a star officially assigned to a neighboring constellation. All are the usual shared or borrowed stars: Alpheratz (Pegasus/Andromeda), Elnath (Auriga/Taurus), Ophiuchus stars used by Serpens, and Vela/Puppis stars used by Carina.

`starnames.json` is keyed by Hipparcos (HIP) number, the same ID as `stars.6.json`, and gives each star's name, Bayer letter, and constellation. That covers the "brightest star's name" hint.

### Rendered cards

`render.py` draws each constellation with a stereographic projection centered on its stick figure: north up, east to the left, as seen in the sky. Stars are sized by magnitude. Three star styles:

| Style | Stars shown |
|---|---|
| own | Only the stick-figure stars |
| mixed | Stick-figure stars plus background stars to magnitude 4.0 |
| field | Every star to magnitude 5.0 |

![Orion, Ursa Major, Cassiopeia, Scorpius](img/engine-spike-cards-1.png)
![Cygnus, Leo, Gemini, Taurus](img/engine-spike-cards-2.png)
![Crux, Pegasus, Lyra, Boötes](img/engine-spike-cards-3.png)

All 12 shapes match their standard charts. Observations:

- **own:** small patterns (Crux, Lyra, Cassiopeia) are recognizable instantly. Fine for week 1, too easy after.
- **mixed:** the pattern still stands out but has to be found. A good default.
- **field:** busy for large patterns (Orion, Taurus, Pegasus). Suits hard mode.
- **Star size:** the current scale doesn't separate bright from faint stars strongly enough (Vega and Arcturus should dominate). It needs tuning.

## 2. Puzzle variety

`puzzles.py` builds one puzzle per night for 2027–2029 (1,096 nights) in six latitude bands.

### Rules tested

- **Time:** 21:00 local mean time.
- **Anchor candidates:**
  - the Moon, or a planet of magnitude 1.5 or brighter, at least 10° up;
  - a star of magnitude 1.5 or brighter, at least 20° up.
- **Anchor choice:** the Moon whenever it is up. Otherwise, the least recently used candidate that has at least 3 constellations around it.
- **Pool:** the 46 constellations ranked 1 or 2 in d3-celestial `constellations.json`, standing in for the curated list.
- **Around the anchor:** at least 60% of the constellation's stick-figure stars within 45° of the anchor and at least 25° above the horizon.
- **Picking 3:** least recently used first, never one of yesterday's 3 when the pool allows.
- **Bonus:** any other Moon or planet within 45° of the anchor.

### Results

| Band | Nights with no puzzle | Anchor: Moon or planet / bright star | Median constellations around anchor | Typical different constellations per week (of 21 slots) | Same set of 3 as within last 7 nights | Pool constellations used in 3 years | Nights with a bonus body |
|---|---|---|---|---|---|---|---|
| 55°N | 0 | 31% / 69% | 5 | 12 | 45% | 29 of 46 | 31% |
| 45°N | 0 | 33% / 67% | 5 | 11 | 39% | 31 | 32% |
| 35°N | 0 | 35% / 65% | 5 | 11 | 33% | 36 | 33% |
| 25°N | 0 | 38% / 62% | 5 | 12 | 32% | 39 | 32% |
| 0° | 0 | 40% / 60% | 4 | 11 | 33% | 41 | 29% |
| 30°S | 0 | 34% / 66% | 4 | 10 | 34% | 31 | 22% |

Sample week at 45°N, January 2027:

| Night | Guide | Constellations | Bonus |
|---|---|---|---|
| 1 | Capella | Auriga, Gemini, Taurus | |
| 2 | Rigel | Canis Minor, Monoceros, Orion | |
| 3 | Procyon | Canis Minor, Gemini, Monoceros | |
| 4 | Betelgeuse | Auriga, Orion, Taurus | |
| 5 | Saturn | Andromeda, Aries, Pisces | |
| 6 | Aldebaran | Gemini, Monoceros, Perseus | |
| 7 | Pollux | Auriga, Canis Minor, Cancer | Jupiter |

### One constellation per night

Same rules with one pick per night (`PICKS=1`):

| Band | Typical different constellations per week | Fewest in any week | Same constellation as within last 7 nights | Same as yesterday |
|---|---|---|---|---|
| 55°N | 7 | 2 | 23% | 5% |
| 45°N | 7 | 2 | 26% | 6% |
| 35°N | 7 | 2 | 28% | 5% |
| 25°N | 7 | 2 | 27% | 4% |
| 0° | 7 | 4 | 28% | 2% |
| 30°S | 6 | 3 | 29% | 3% |

A typical week has no repeats; occasional weeks circle a small neighborhood and show only 2–4 constellations.

### Findings

- **Every night has a puzzle.** With bright stars as guides, no night in any band lacks an anchor with 3 constellations around it.
- **Bright stars carry most nights.** The Moon or a planet guides 31–40% of nights; bright stars guide the rest.
- **Coherence and variety trade off.** An earlier run counted a constellation as "around" if 20 square degrees of its area lay within 45°. That gave more variety (15–16 different constellations per week, 7–10% of sets repeated within a week) but produced puzzles like "Capella → Draco", where only the tip of a huge constellation is near the guide. The stick-figure rule above gives coherent neighborhoods at the cost of more repeats.
- **Repeats are welcome.** Seeing the same constellations across a week reinforces learning, so the stick-figure rule is the better fit.
- **Identical puzzles recur.** The same guide plus the same 3 recurs within 30 nights on 40–54% of nights. Changing which card is hard, the hint order, or the star style can keep a repeat from feeling identical.
- **Some pool constellations rarely or never appear** at a given band: 29–41 of 46 are used over 3 years. Ones far from any bright star, or always low, drop out. The curated pool should be checked per band.
- **Leaving out yesterday's picks is enough.** In the area-rule run, excluding the last 3 nights instead of 1 made almost no difference, because least-recently-used picking already spreads choices.

## Caveats

- **Time:** local mean time at longitude 0°, with no time zones or daylight saving time.
- **Pool:** d3-celestial's rank 1–2 list stands in for the curated pool.
- **Bright-star list:** magnitude 1.5 or brighter. It includes both stars of α Centauri as separate guides.
- **Positions:** taken from astronomy-engine and not checked independently against another source in this spike.
