# Card and constellation data accuracy

An audit on 2026-12-14 checked what a player reads: card-back hints (`research/playtest/build.py` `card()`), the draft facts (`research/playtest/facts-draft.json`), type and figure labels (`docs/constellation-types.md`), guide names (`puzzles.py`), and the d3-celestial data under them. Star names were compared with the IAU Catalog of Star Names (WGSN, `IAU-CSN.txt`, 411 names with HIP numbers).

## Findings and what was done

| # | Finding | Evidence | Resolution |
|---|---|---|---|
| 1 | "Brightest star" was wrong on 4 of 46 cards: the figure borrows a neighbour's star (Pegasus showed Alpheratz, Puppis showed Regor), or d3's vertex sits on the fainter star of a double (Centaurus on Toliman, Canes Venatici on α¹ CVn) | verified | Fixed: the brightest catalogued star whose constellation (`c`) is this one, ties to the lower HIP number (Andromeda: Alpheratz, HIP 677, over Mirach, both 2.07). In `build.py` and the data script. |
| 2 | Fallback label used the nominative ("β Monoceros") | verified | Fixed: designation plus d3's `gen` field ("β Monocerotis"), with IAU corrections for Crux (Crucis), Corona Australis (name and genitive), and Serpens (name). One designation, `undefined3`, is υ³ Eridani (Beemim). |
| 3 | 209 of d3's 602 star names aren't IAU names, and 23 names sit on more than one star (Alnair on ζ Cen, Tarazed on η Aql, Menkar on λ Cet, Markab on κ¹ Pup, ...) | verified against WGSN | Fixed: names come only from `IAU-CSN.txt`, keyed by HIP. Stars with no IAU name show designation and genitive. |
| 4 | Toliman (α Cen B) was a guide on 278 band-nights, 15″ from Rigil Kentaurus | verified from the schedule | Fixed: a guide star within 1′ of a brighter one is left out. |
| 5 | Orion draft fact "never up together" with Scorpius is false at 30°S and further south, where both whole figures are up at once | verified, computed | Fixed: rewritten as "In Greek myth, a scorpion killed the hunter. The two were placed on opposite sides of the sky.", sourced to Ridpath's *Star Tales* (`content/facts.yaml`). |
| 6 | Mira (HIP 10826) is missing from `stars.6.json`, leaving a hole in Cetus | verified | Fixed: added at magnitude 3.5 (typical near maximum; it varies from about 2 to 10) with the IAU catalog's position. Cetus counts 14 stars. |
| 7 | Draft facts need sources; several myths have variant tellings (who turned Callisto into a bear; whose beauty Cassiopeia boasted of; Typhon in the Pisces story) | verified against Ridpath's *Star Tales* | Fixed for the five pilot constellations (`docs/fact-cards.md`, "Pilot results"): variant myths open "In one Greek telling"; the Pisces cord reason was unsupported and is gone. All 46 pool constellations now have verified facts in `content/facts.yaml`. |
| 8 | Hydra's type note says "many-headed serpent", but the constellation is the single-headed water snake; Perseus and Hercules share the figure "Hero", so two name chips can read the same | assumed | Hydra stays Creature, with its note corrected. The shared "Hero" label is left as is: constellation art will tell the two apart. |

## Effects on the schedule

Guides are keyed by ID (`HIP <number>` for stars, the name for planets), so a renamed star can't change the picks. The last tie-break became the ID instead of the name. Achernar and Betelgeuse are both 0.45 in d3, so where they tie, Betelgeuse (HIP 27989) now comes before Achernar (HIP 7588), and the change carries forward through least-recently-used order.

Against the earlier 400-night schedule from 2026-12-01: 5,974 of 14,800 band-nights differ, all in the southern bands, the equatorial bands, and a few nights at 10–20°N. Bands from 25N north are unchanged. Every band still has a puzzle every night.

## Left as the data gives it

- **Stars with no IAU name.** γ² Velorum (d3: Regor) is a guide on 250 band-nights, and γ Cassiopeiae (d3: Navi, 2.15) is Cassiopeia's brightest star in the data, though many references give Schedar (α Cas, 2.24) because γ Cas is variable (1.6–3.0). Both now read as designations.
