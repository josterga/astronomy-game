# Constellation pool by latitude band

An audit of how often each pool constellation is picked in each latitude band, run on the puzzle generator from the engine spike (`docs/engine-spike.md`). Date: 2026-12-14.

## Method

`research/engine-spike/pool_bands.py` runs `puzzles.py` for 2027–2029 (1,096 nights) at each band (55°, 45°, 35°, 25°, 0°, −30°) and counts, per constellation, the nights it is near the chosen guide and the nights it is one of the 3 picks. The pool is d3-celestial's 46 constellations of rank 1 or 2. Other rules are the spike's: stick figure at least 60% within 45° of the guide and above the altitude floor at 9pm, least recently used picks, never one of yesterday's 3.

The findings below compare the spike's settings (guide stars to magnitude 1.5, altitude floor 25°) with alternatives. `GUIDE_MAG` and `MIN_ALT` set them; the defaults are the chosen settings (2.0 and 15°).

```sh
MIN_ALT=25 GUIDE_MAG=1.5 .venv/bin/python research/engine-spike/pool_bands.py research/engine-spike/out/pool_bands_base.json
MIN_ALT=25 .venv/bin/python research/engine-spike/pool_bands.py research/engine-spike/out/pool_bands_mag2.json
.venv/bin/python research/engine-spike/pool_bands.py research/engine-spike/out/pool_bands.json
```

## Findings

1. **Ursa Major is starved under the magnitude 1.5 guide rule.** It is picked only 24 times in 3 years at 55°, where it never sets (Cassiopeia: 187). Its figure is compact (27° from centre to its furthest star), but no star of magnitude 1.5 or brighter and no planet comes close enough to make it a neighbour. Andromeda, Pegasus, and Cetus are thinner than their brightness deserves for the same reason.
2. **Guide stars to magnitude 2.0 fix it.** The list grows from 23 to 49 stars (adds 26, among them Polaris, Dubhe, Alioth, Alkaid, Mirfak, Castor, and Alphard). Ursa Major rises to 142 / 118 / 112 / 96 picks at 55° / 45° / 35° / 25°. No band loses a night, and the count of constellations used per band is unchanged.
3. **With magnitude 2.0, Polaris becomes the most-used star guide in the north,** and the faint circumpolar figures ride along: Camelopardalis becomes the most-picked constellation at 55° (233). It has no star brighter than magnitude 4 and fits a harder tier, not the starting one.
4. **Most zeros are geometry, not a rule problem.** A constellation picked 0 times in a band almost always never rises 25° above the horizon there (centre peak altitude = 90° − |latitude − declination|). The guide-and-neighbour rule already filters by band, so the engine needs no hand-kept list per band.
5. **Two famous gaps come from the 25° altitude floor:** Canis Major (Sirius) never appears at 45°, and Scorpius never appears at 35° (peak altitudes about 23° and 21°). Ophiuchus and Libra are rare at 35° (9 and 5 picks).

| Altitude floor (guide mag 2.0) | CMa at 45° | Sco at 35° | Sgr at 35° | Used at 45° / 35° / 0° / −30° |
|---|---|---|---|---|
| 25° | 0 | 0 | 22 | 31 / 36 / 41 / 31 |
| 20° | 0 | 0 | 49 | 32 / 38 / 45 / 35 |
| 15° | 19 | 27 | 54 | 36 / 39 / 45 / 38 |

A 15° floor brings Canis Major and Scorpius into the mid-northern bands, but at 15° a figure is often behind trees or buildings, or lost in horizon haze.

## Picks per band at the chosen settings

Guide stars to magnitude 2.0, altitude floor 15°. Picks in 3 years (1,096 nights, 3,288 slots). ⛔ never picked; ⚠ fewer than 10 picks. Dec is the stick figure's centre.

| Constellation | Rank | Dec | 55° | 45° | 35° | 25° | 0° | −30° |
|---|---|---|---|---|---|---|---|---|
| Ursa Minor (UMi) | 2 | +80 | 166 | 144 | 146 | 114 | 0 ⛔ | 0 ⛔ |
| Draco (Dra) | 2 | +66 | 154 | 141 | 125 | 105 | 24 | 0 ⛔ |
| Camelopardalis (Cam) | 2 | +66 | 168 | 150 | 114 | 89 | 33 | 0 ⛔ |
| Cepheus (Cep) | 2 | +64 | 106 | 112 | 87 | 60 | 21 | 0 ⛔ |
| Cassiopeia (Cas) | 1 | +60 | 118 | 149 | 80 | 70 | 38 | 0 ⛔ |
| Ursa Major (UMa) | 1 | +53 | 165 | 118 | 98 | 91 | 28 | 0 ⛔ |
| Perseus (Per) | 1 | +45 | 155 | 130 | 112 | 100 | 74 | 0 ⛔ |
| Auriga (Aur) | 1 | +41 | 192 | 160 | 143 | 120 | 89 | 24 |
| Cygnus (Cyg) | 1 | +41 | 85 | 74 | 69 | 53 | 39 | 0 ⛔ |
| Canes Venatici (CVn) | 2 | +40 | 133 | 108 | 104 | 81 | 40 | 9 ⚠ |
| Andromeda (And) | 1 | +39 | 94 | 86 | 78 | 77 | 65 | 10 |
| Lyra (Lyr) | 2 | +36 | 85 | 78 | 69 | 53 | 38 | 8 ⚠ |
| Hercules (Her) | 2 | +33 | 97 | 73 | 79 | 56 | 29 | 7 ⚠ |
| Boötes (Boo) | 1 | +32 | 93 | 80 | 84 | 61 | 32 | 9 ⚠ |
| Corona Borealis (CrB) | 2 | +28 | 110 | 86 | 82 | 63 | 30 | 10 |
| Gemini (Gem) | 1 | +23 | 164 | 166 | 143 | 130 | 107 | 81 |
| Aries (Ari) | 1 | +23 | 89 | 95 | 88 | 85 | 74 | 69 |
| Pegasus (Peg) | 1 | +21 | 77 | 81 | 72 | 74 | 70 | 40 |
| Leo (Leo) | 1 | +19 | 117 | 119 | 123 | 129 | 92 | 73 |
| Cancer (Cnc) | 2 | +18 | 148 | 142 | 130 | 139 | 110 | 83 |
| Taurus (Tau) | 1 | +15 | 137 | 125 | 125 | 120 | 103 | 103 |
| Pisces (Psc) | 2 | +10 | 53 | 54 | 57 | 57 | 48 | 54 |
| Orion (Ori) | 1 | +7 | 117 | 122 | 125 | 127 | 121 | 121 |
| Canis Minor (CMi) | 2 | +7 | 125 | 129 | 131 | 129 | 115 | 111 |
| Aquila (Aql) | 1 | +5 | 55 | 97 | 80 | 92 | 85 | 73 |
| Monoceros (Mon) | 2 | −0 | 89 | 98 | 113 | 119 | 114 | 106 |
| Virgo (Vir) | 1 | −0 | 50 | 58 | 58 | 57 | 76 | 69 |
| Cetus (Cet) | 1 | −2 | 36 | 45 | 50 | 52 | 54 | 57 |
| Aquarius (Aqr) | 2 | −8 | 50 | 76 | 87 | 89 | 105 | 104 |
| Ophiuchus (Oph) | 2 | −9 | 0 ⛔ | 14 | 45 | 93 | 107 | 117 |
| Hydra (Hya) | 2 | −11 | 40 | 63 | 89 | 91 | 86 | 76 |
| Capricornus (Cap) | 2 | −19 | 20 | 55 | 78 | 89 | 117 | 141 |
| Libra (Lib) | 2 | −21 | 0 ⛔ | 8 ⚠ | 28 | 65 | 126 | 139 |
| Canis Major (CMa) | 1 | −22 | 0 ⛔ | 19 | 38 | 52 | 78 | 99 |
| Eridanus (Eri) | 1 | −26 | 0 ⛔ | 0 ⛔ | 11 | 20 | 32 | 37 |
| Sagittarius (Sgr) | 1 | −28 | 0 ⛔ | 26 | 54 | 101 | 130 | 158 |
| Piscis Austrinus (PsA) | 2 | −32 | 0 ⛔ | 0 ⛔ | 38 | 56 | 108 | 135 |
| Puppis (Pup) | 2 | −32 | 0 ⛔ | 7 ⚠ | 28 | 38 | 69 | 103 |
| Scorpius (Sco) | 1 | −34 | 0 ⛔ | 0 ⛔ | 27 | 87 | 121 | 154 |
| Phoenix (Phe) | 2 | −47 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 4 ⚠ | 39 | 63 |
| Vela (Vel) | 2 | −49 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 0 ⛔ | 62 | 118 |
| Centaurus (Cen) | 1 | −50 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 0 ⛔ | 115 | 147 |
| Crux (Cru) | 2 | −60 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 0 ⛔ | 59 | 115 |
| Carina (Car) | 1 | −61 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 0 ⛔ | 45 | 120 |
| Pavo (Pav) | 2 | −66 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 0 ⛔ | 53 | 169 |
| Triangulum Australe (TrA) | 2 | −67 | 0 ⛔ | 0 ⛔ | 0 ⛔ | 0 ⛔ | 87 | 176 |

Constellations used per band: 31 / 36 / 39 / 40 / 45 / 38 of 46 at 55° / 45° / 35° / 25° / 0° / −30°. Every night in every band still has a puzzle. A typical week shows 10–14 different constellations, and the same set of 3 recurs within 7 nights on 9–18% of nights.

## Decisions (2026-12-14)

- **Guide star limit: magnitude 2.0.** It is the only change tested that gives Ursa Major a fair share.
- **Altitude floor for picks: 15°.** It brings Canis Major in at 45° and Scorpius at 35°. The cost is figures low in the sky, sometimes behind trees, buildings, or haze.
- **Difficulty tiers:** accepted as proposed below, named Starter, Core, and Faint.
- **Picks are the same for every player.** Tiers label constellations; they do not change which constellations a player gets, because everyone in a band shares one puzzle. The per-player plan (favor tier 1 in week 1, hold tier 3 until month 2) is dropped.
- **Rank-3 additions:** small, recognizable figures outside the pool (Lepus, Corvus, Delphinus, Sagitta, Triangulum, Coma Berenices, Corona Australis, Lupus) are untested here.

## Difficulty tiers

Three tiers. As first proposed, week 1 favored tier 1 and tier 3 joined from month 2; that per-player plan is dropped (see Decisions). Placement is by how bright the figure's stars are and how distinctive its shape is.

| Tier | First proposed for | Constellations |
|---|---|---|
| 1, starter (19) | Favored in week 1 | Orion, Ursa Major, Ursa Minor, Cassiopeia, Cygnus, Lyra, Aquila, Leo, Gemini, Taurus, Auriga, Boötes, Pegasus, Canis Major, Scorpius, Sagittarius, Crux, Centaurus, Carina |
| 2, core (19) | From week 1, after tier 1 | Perseus, Andromeda, Aries, Canis Minor, Virgo, Corona Borealis, Hercules, Draco, Cepheus, Ophiuchus, Libra, Capricornus, Aquarius, Cetus, Hydra, Eridanus, Piscis Austrinus, Vela, Triangulum Australe |
| 3, faint (8) | From month 2 | Camelopardalis, Canes Venatici, Monoceros, Cancer, Pisces, Puppis, Phoenix, Pavo |

Tier 3 holds the figures with no star of magnitude 3 or brighter (Camelopardalis, Canes Venatici apart from Cor Caroli, Monoceros, Cancer, Pisces) and three faint or sprawling southern ones.

Checked against the nightly neighbourhoods at the chosen settings, with the guide chosen as today (not tier-aware):

| Band | Nights with ≥1 tier-1 near the guide | Nights with ≥3 tier-1 | Nights with ≥3 from tiers 1–2 | Picks that are tier 3 with no tier rule |
|---|---|---|---|---|
| 55° | 99% | 56% | 92% | 18% |
| 45° | 98% | 53% | 93% | 17% |
| 35° | 96% | 46% | 92% | 17% |
| 25° | 96% | 43% | 91% | 16% |
| 0° | 95% | 38% | 92% | 15% |
| −30° | 91% | 32% | 89% | 18% |

Kept as the record of the per-player plan: "favor tier 1" would have worked as a preference, not a filter: almost every night has at least one tier-1 card, and about half have three. Holding tier 3 back until month 2 leaves 8–11% of nights short of three cards unless the guide choice prefers guides with enough tier 1–2 neighbours.
