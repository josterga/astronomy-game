# Noctle: game design

## Objective and constraints

**Goal:** a 2–3 minute daily habit that teaches a beginner to recognize the sky above them tonight.

**Must:** be winnable by a beginner, tied to the real 9pm sky for the player's latitude, shareable, and leave something unfinished that brings people back.

**Out of scope for v1:** accounts, AR or camera features, deep-sky objects. The first launch is a static demo site with no backend; a light server and database come in the second launch ([launch-plan.md](launch-plan.md)).

**Platform:** mobile-first web app.

## Core loop: tonight's guide and three constellation cards

Each night's puzzle starts from **tonight's guide**: one bright body the player can find in the real 9pm sky (a planet or a bright star). Three constellations from the sky around the guide follow, one at a time, each as a **card** played through three tiers:

| Tier | Question | How the player answers |
|---|---|---|
| 1. Type | What is this constellation a picture of? | Pick one of 4 chips: Animal, Person, Creature, Object, in a 2 × 2 grid |
| 2. Name | Which constellation is it? | Pick one of 4 name chips of that type, each with its English meaning, e.g. "Pisces (two fish)" |
| 3. Location | Where is it in tonight's sky? | Tap the sky view where it sits; its outline drops there (tap again to move it), then lock in |

- **Progress row:** three card slots and a Score slot stay at the top of the screen: locked (greyed), current, then done (a small drawing of the constellation's stars and lines, its name, and tier marks; the score). The row is the navigation: tapping an unlocked slot scrolls to that card or the score card, and the slot for the section on screen is highlighted as the player scrolls.
- **Card front:** the constellation's stars in the full background star field (to magnitude 5), with its lines drawn.
- **Answering:** the page itself never scrolls: the header and progress row stay fixed and only the area below them scrolls. The card stays pinned at the top of that area while the questions appear beneath it, one at a time: each answer scrolls the previous question out of view, and its feedback ("Not quite: it's an animal.") opens the next step. After the name, the flipped card stays in view with the name feedback ("It's Orion, the hunter.") and a "Find it in tonight's sky" button; the location tier starts below the card at full width when the player taps it, and the card scrolls away.
- **Card flip:** once type and name are answered, right or wrong, the card flips. The back shows the figure drawn around its stars, the name and meaning, and three facts: how many stars make up its figure, its story (history or myth), and how to spot it ([fact-cards.md](fact-cards.md)).
- **Location tier:** the sky view is zoomed to the sky around the guide (everything within 40°, widened if a constellation reaches farther), to scale, with the guide marked. It draws only stars that belong to a constellation stick figure, so it stays clean. A tap drops the constellation's outline centered on that point, drawn exactly as it appears at its real spot in that view (same size and rotation), with its stars circled, so it fits the real stars in one place only. Tapping again moves it; "Lock in" scores it. After lock-in the placed outline slides from where it was dropped to the true position (drawn at once with reduced motion), and the message opens with how close it was: "Spot on!" (within half the allowed miss), "Close enough: that counts." (within it), "Nearly: just outside." (within twice it), or "Not quite." Scoring stays the allowed miss. The player's outline stays as a thin dashed outline, with a dotted line from its center to the constellation's true center, where the true outline is drawn with its stars circled; the miss in degrees sits beside the dotted line when it's long enough to label. Constellations already placed tonight stay on the sky as landmarks at their true positions, lines only, and the score card's sky shows true positions, with a "Show my guesses" toggle that adds the player's dashed outlines and dotted lines.
- **Answering time:** a clock runs while a question is open and pauses while the player reads a flipped card (until "Find it in tonight's sky"), after a lock-in (until "Next constellation"), and while the app is in the background. It shows as a running `⏱ 0:42` in the header, the final time on the score card, and `· ⏱ 1:42` at the end of the share line. Launch 2's speed ranking uses the same measurement (`src/game/clock.ts`).
- **Sky labels:** every label on a sky view (the guide, constellation names, the miss in degrees) has one size and a dark outline, and sits beside what it names, never on it: below, above, right, or left, then the corners and farther out, taking the first spot in view that's clear of the other labels and the guide's marker (`src/ui/sky.ts`, `Labels`).
- **Each tier ends with its answer shown**, so a miss on tier 1 still leads into tier 2 with the right type. No hints.
- **After the third card:** the **score card**: tiers correct, tonight's sky with all three constellations in place (tap one to return to its card), and a Share button. Share opens a modal with the share text, the phone's own share sheet (Web Share API) where the browser has one, and Copy.
- **Type labels** are curated in [constellation-types.md](constellation-types.md).

Share text: the night and the player's location (place name and latitude band), then the guide and one set of tier marks per constellation:

```
Noctle Dec 14–15 · 📍 California, 35°N
🪐 Saturn · ⭐⭐▫️ ⭐▫️▫️ ▫️⭐▫️
```

### Puzzle selection

- **When:** 9pm local solar time, set by the player's longitude rather than the clock. At that moment the stars and planets stand in nearly the same place (within about 1°) for every longitude, so everyone in a latitude band sees the same sky and plays the same puzzle.
- **Choosing the guide:** the least recently used candidate among planets of magnitude 1.5 or brighter (at least 10° up) and stars of magnitude 2.0 or brighter (at least 20° up) that has 3 constellations around it.
- **Around the guide:** at least 60% of a constellation's stick-figure stars lie within 45° of the guide and at least 15° above the horizon.
- **Name chips:** the answer plus 3 other constellations of the same type, taken first from tonight's sky and then from the rest of the pool.
- **Picking the three:** least recently used first, never one of yesterday's when the neighborhood allows. Played highest in the sky first. Repeats across a week are expected and reinforce learning.

Tested in [engine-spike.md](engine-spike.md) and [constellation-pool.md](constellation-pool.md). With these rules (no Moon guide), every night of 2027–2029 has a puzzle in the six test bands, and every night of a 400-night schedule from 2026-12-01 has one in all 37 bands. A bright star is the guide on about 93% of nights. A typical week shows 12–15 different constellations, and the same set of 3 recurs within a week on 9–22% of nights. Background in [moon-anchor.md](moon-anchor.md).

## Tested alternatives

Played in the mockup ([playtest-notes.md](playtest-notes.md)); the core loop above won.

- **Variant A: one constellation per night, three tiers.** Same tiers on a single constellation. Deeper but thinner; a typical week shows 6–7 different constellations.
- **Variant B: three constellations, name only.** Each card started from star dots with about 15–20 name chips, 4 guesses, and a hint ladder (lines and direction feedback, then the brightest star, then a myth or shape hint, then the reveal). Found very challenging.

## How it maps to the design principles

| Principle | Mechanic |
|---|---|
| Goal-oriented | Nightly: three constellation cards, three tiers each. |
| Progress over time and intensification | Cards show the full star field from the start, with lines. Hard mode removes line drawings. |
| Feedback | Every tier ends with its answer shown, and the location tier places the constellation on the real sky around the guide, which teaches the map. The post-game sky shows all three in place. |
| Social | Same puzzle for everyone in a latitude band. Share text with the location and one mark per tier per constellation: `Noctle Dec 14–15 · 📍 California, 35°N` / `🪐 Saturn · ⭐⭐▫️ ⭐▫️▫️ ▫️⭐▫️ · ⏱ 1:42` |
| Loop of incompleteness | Seasonal: "Leo arrives in your evening sky in about 3 weeks". |

## Progression

- **Week 1:** target about 85% wins.
- **Month 2 and on:** hard mode (lines off) unlocks.
- **Same puzzle for everyone:** every player sees the same cards; hard mode is each player's choice, and progression never changes which constellations are picked. Everyone in a band gets the same guide and the same three constellations.
- **Difficulty levels** label each constellation by how bright and distinctive its figure is ([constellation-pool.md](constellation-pool.md)):
  - **Starter** (19): Orion, Ursa Major, Ursa Minor, Cassiopeia, Cygnus, Lyra, Aquila, Leo, Gemini, Taurus, Auriga, Boötes, Pegasus, Canis Major, Scorpius, Sagittarius, Crux, Centaurus, Carina.
  - **Core** (19): Perseus, Andromeda, Aries, Canis Minor, Virgo, Corona Borealis, Hercules, Draco, Cepheus, Ophiuchus, Libra, Capricornus, Aquarius, Cetus, Hydra, Eridanus, Piscis Austrinus, Vela, Triangulum Australe.
  - **Faint** (8): Camelopardalis, Canes Venatici, Monoceros, Cancer, Pisces, Puppis, Phoenix, Pavo.
- **Seasons:** the guide and its neighborhood follow the sky, so about a quarter of the pool changes each season without extra design work.
- **Repeats:** constellations recur across a week by design.

## Data and tech

All open-source.

- **Star patterns:** [d3-celestial](https://github.com/ofrohn/d3-celestial) provides stick-figure lines, star magnitudes, star names, and constellation names. BSD-licensed, so it needs attribution.
- **Sky position, Moon, planets:** [astronomy-engine](https://github.com/cosinekitty/astronomy) handles what's above 15° at 9pm, Moon phase and constellation, planet positions, and rise times. Runs in the browser, about 116 KB.
- **Location:** the browser's location (Geolocation API), asked once on first launch and stored on the device. Latitude is rounded to the nearest 5° band (37.4° → 35N, 37.6° → 40N; an exact .5 rounds away from the equator) so everyone in the band shares one puzzle, and each band's schedule is computed at its center. **(decided)** If the player declines, latitude and longitude are estimated from the time zone, with a city picker to correct it. No server.
- **Content:** curated pool of 46 constellations at 3 difficulty levels (Starter, Core, Faint), starting from d3-celestial's rank 1–2 constellations and checked per latitude band ([constellation-pool.md](constellation-pool.md)), plus facts for each card back.

## Edge cases

- **Bright summer evenings at high latitude:** use "1 hour after dark" instead of a fixed 9pm.
- **Southern hemisphere:** needs its own easy tier (Crux, Scorpius, Carina).
- **No planet up:** a bright star is the guide.

## MVP scope (v1)

- Location setup: browser location, with a time zone fallback.
- Tonight's guide plus three constellation cards, each in three tiers (type, name, location), with a flip to facts and a progress row.
- Clean, zoomed sky view for the location tier, with a to-scale outline placed by tapping.
- Mobile-first layout.
- Post-game sky with all three constellations.
- Share text with a copy button.

Not in v1: the streak (launch 2, with the backend; [launch-plan.md](launch-plan.md)), the atlas, hard mode, push reminders, friends or leaderboards, bonus cards ([bonus-cards.md](bonus-cards.md)).

## Success measures

- Win rate days 1–7: 80% or higher.
- Tiers correct per night in week 3 vs week 1: should rise, showing learning.
- Return after 7 days, and share rate.

## Decisions

| Question | Decision | Why |
|---|---|---|
| What is the guide? | A planet or bright star in tonight's sky, with the puzzle drawn from the sky around it | The guide is always findable in the real sky, and every night has a puzzle (see [engine-spike.md](engine-spike.md)). |
| How many constellations per night? | Three, each through the three tiers, as cards with a progress row | Playtest favorite over one per night (Variant A) and name-only guessing (Variant B, very challenging). |
| How is a constellation identified? | Three tiers: type, then name, then location around the guide | Each tier narrows the next, beginners score on the easy tiers, and location teaches where things are. |
| Lines on the card? | Always on, no toggle | Type is hard to judge from dots alone. Hard mode (after v1) is the way to play without lines. |
| Is it OK for constellations to repeat? | Yes | Seeing the same patterns across a week reinforces learning. |
| Who shares a puzzle? | Everyone in a latitude band, worldwide, with the sky computed at 9pm local solar time | Stars and planets sit within about 1° of the same place at that moment for every longitude, so the largest group shares one puzzle and it stays true to each player's sky. |
| Can the Moon be the guide? | No | It moves about 13° a day and rises and sets at different clock times along a band, so one Moon puzzle can't be true for the whole band. |
| How many name chips? | 4: the answer and 3 of the same type | A fixed count keeps the name tier equally hard every night; tonight's sky alone can offer anywhere from 1 to 8 of a type. |
| How is the location given? | Tap to drop the outline, tap again to move it, then lock in | Tapping is easier than dragging on a phone, and the finger doesn't cover the outline. |
| Is there an atlas in v1? | No; v1 is one puzzle a day | Keeps the first launch to the daily ritual. |
| Pick from chips, or type the name? | Chips | Typing turns spelling ("Cassiopeia") into a second test and works against "winnable by a beginner". Typed answers are a candidate for hard mode. |
| 4 guesses per card, or 6? (Variant B, tested) | 4 | The hint ladder has exactly 4 stages before the reveal; extra guesses would add no new information. |
| Do picks depend on the player's progress? | No. Everyone in a band gets the same puzzle; progression changes only how cards look (star field, lines, hard mode) | The shared puzzle is what makes the share grid and the daily ritual work. |
| Streak per day, or per card? (launch 2) | Per day, counted on finishing the daily set (win or lose) | A missed card doesn't break a beginner's streak, which protects the habit. |
| How is location set? | Browser location, with a time zone estimate if declined | No technical question for the player; latitude decides which stars are visible, and a time zone alone can be 10–20° off in large zones. |
| What do players call the anchor body? | "Tonight's guide" (e.g. "Tonight's guide: Jupiter") | "Anchor" is internal jargon. |
| How are constellation names shown? | Latin name with the English meaning, e.g. "Pisces (two fish)" | Most names are Latin or Greek; the meaning helps beginners connect name and shape. |
| What counts as found in the atlas? | Only a correct guess | A revealed answer is a lesson, not a find; it stays open and comes back sooner. |
| Which stars appear on a card? | The full star field to magnitude 5, lines on | Matches the real sky and keeps one card for everyone. With lines on, background stars don't get in the way, so no hint is needed to clear them (`playtest-notes.md`). |
| When does a new puzzle start? | At local sunrise. A puzzle covers one night, sunset to sunrise, labeled with both dates ("Dec 13–14") | Someone playing at 1am is still under the same night's sky. |
| Hints on the name tier? | None | The type tier already narrows the choices; the facts belong on the card back. |
| Which platform? | Mobile-first web app, built with Vite and TypeScript | Plays in any phone browser with no install; see [launch-plan.md](launch-plan.md). |
| How is the location tier scored? | Correct if the miss is at most half the figure's radius, clamped to 4°–12° | A flat 12° lets a drop miss every star of a small figure; see [design-direction.md](design-direction.md). |
| "Above you" or "tonight"? | Always "tonight's sky" | Players often play in daylight; the puzzle is the evening sky, not the sky overhead right now. |

## Open questions

- Is the guide itself a card ("Which body is this?"), or only the starting point?
- How many tries per tier: one (as in the demo), or more than one?
- On bright-Moon nights, should picks be limited to constellations with bright stars?
