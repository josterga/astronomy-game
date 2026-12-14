# Proposal: celestial-body anchor

Status: adopted as the core loop in [tonights-sky.md](tonights-sky.md) on 2026-12-13, after the anchor study below and the [engine spike](engine-spike.md). It replaced an earlier anchor/neighbor/stretch loop (an easy constellation, one hop away, then a harder one).

## Idea

Each day's puzzle is built around one **anchor body** in tonight's 9pm sky: the Moon or a bright planet. Around it:

- **3 constellations**, picked at random from the recognizable constellations surrounding the anchor.
- **Bonus bodies**: any other Moon or planet up near the anchor.

The anchor is the one thing a beginner can always find, so every answer is a short hop from something they already know.

## Why it fits

- **Easiest real-world anchor.** Anyone can find the Moon, even from a bright city.
- **Built-in daily variety.** The Moon moves about 13° east against the stars each day, so Moon nights walk through the sky by themselves and repeat on a roughly monthly cycle.
- **Differentiator.** No daily guessing game in [competitors.md](competitors.md) is anchored on the Moon or planets.
- **Teaches the ecliptic.** Players learn that the Moon and planets always travel through the same band of constellations.

## Anchor study (2027)

Every night of 2027 at 9pm, for six latitude bands. Method and caveats are at the end.

### How often is there an anchor?

| Band | Moon | Jupiter | Saturn | Mars | None | Longest run with no anchor |
|---|---|---|---|---|---|---|
| 55°N | 33% | 33% | 18% | 2% | 11% | 25 nights |
| 45°N | 39% | 30% | 18% | 3% | 8% | 18 nights |
| 35°N | 40% | 28% | 18% | 4% | 6% | 17 nights |
| 25°N | 41% | 27% | 19% | 6% | 5% | 16 nights |
| 0° | 41% | 24% | 21% | 8% | 4% | 16 nights |
| 30°S | 41% | 23% | 21% | 8% | 3% | 14 nights |

- **An anchor exists on 89–97% of nights.** The gaps come in blocks of 2–3.5 weeks, not scattered single nights.
- **Venus never anchors at 9pm in 2027.** It never gets 10° above the horizon at that hour; its highest point at 9pm is −12.8° at 45°N and 3.3° at 30°S.
- **The Moon is the anchor on only about 4 nights in 10.** For most of the year a planet anchors.

### Are there enough constellations around the anchor?

Counted as recognizable constellations at least 25° above the horizon, with at least 20 square degrees inside the radius:

| Radius around anchor | Median count | Minimum | Nights with 3 or more |
|---|---|---|---|
| 30° | 3–4 | 1 | 72–93% |
| 45° | 5–7 | 2–3 | 99–100% |

A 45° radius always gives a choice of 3; 30° often doesn't.

### Bonus bodies

A second body (Moon or planet) sits within 45° of the anchor on **40–57%** of anchor nights. The share is highest at 55°N and lowest at 30°S.

### Problems the study found

1. **Planet anchors barely move.** On 86–88% of planet-anchor nights, the set of surrounding constellations is identical to the night before. With a planet anchor, the "random 3" are drawn from the same 5–7 constellations for weeks.
2. **The base design's "no repeat within 6 days" rule can't hold.** At a 45° radius it fails on 264–300 nights a year: a neighborhood of 5–7 can't supply 21 different constellations a week. Even "not the same as yesterday" fails on 47–97 nights.
3. **Bright Moon.** The Moon is 80% or more lit on 55–58% of Moon-anchor nights, because the evening Moon is the waxing-to-full Moon. Faint constellations near it won't be visible in the real sky.
4. **The Moon often sits in a faint constellation.** Its constellation counts as recognizable on only 60–68% of Moon nights. The most common Moon constellations are Pisces, Taurus, Virgo, Leo, Aries, and Gemini; Pisces, Aries, Cancer, and Capricornus are faint.
5. **High-latitude summer.** At 55°N the Sun is less than 6° below the horizon at 9pm on 73 nights, which are also the longest no-anchor stretches.

### What this suggests

- **Use a 45° radius** for "surrounding".
- **Add bright stars as anchors** (for example Sirius, Vega, Arcturus, Capella) for the 3–11% of nights with no Moon or planet, keeping the "celestial body" idea.
- **Rotate the anchor** among every body that's up (Moon, Jupiter, Saturn, a bright star) instead of always taking the brightest. This breaks up the weeks when a planet would anchor every night.
- **Replace "no repeat within 6 days"** with a softer rule, such as "not one of yesterday's 3", and let spaced repetition decide which repeats are welcome.
- **On bright-Moon nights**, pick from constellations with bright stars only.

### Method and caveats

- **Library:** astronomy-engine (Python package), 2027-01-01 to 2027-12-31.
- **Time:** 21:00 local mean time (longitude 0°, 21:00 UT). No time zones or daylight saving time.
- **Anchor rules:** at least 10° above the horizon. Planets need magnitude 1.5 or brighter (Venus, Jupiter, Mars, Saturn). The Moon takes priority, then the brightest planet.
- **Recognizable constellation:** 3 or more stars of magnitude 3.5 or brighter, using d3-celestial `stars.6.json`. That gives 40 constellations: And Aql Aqr Ara Aur Boo CMa Car Cas Cen Cep Cet Cru Crv Cyg Dra Eri Gem Gru Her Hya Hyi Leo Lep Lib Lup Oph Ori Peg Per Phe Pup Sco Sgr Tau TrA UMa UMi Vel Vir. This is a proxy for the curated pool.
- **Surrounding:** counted on a 2° sky grid using astronomy-engine's `Constellation()` boundaries. A constellation counts if at least 20 square degrees of it are within the radius and at least 25° above the horizon.
- **Repeat test:** 3 picked at random each night (seed 1), excluding recent picks.
- **Single year only.** Planet results change year to year: Jupiter moves about 30° a year and Saturn about 12°. The Moon results hold every year.

## Open questions

- Is the anchor itself a card ("Which body is this?"), or a given clue?
- How are the 3 constellations ordered: by distance from the anchor, by difficulty, or random?
- Do bonus bodies have to be near the anchor, or anywhere in tonight's sky?
