# Tonight's Sky (working title): game design

## Objective and constraints

**Goal:** a 2–3 minute daily habit that teaches a beginner to recognize the sky above them tonight.

**Must:** be winnable by a beginner, tied to the real 9pm sky for the player's latitude, shareable, and leave something unfinished that brings people back.

**Out of scope for v1:** accounts, a backend, AR or camera features, deep-sky objects.

## Core loop: tonight's guide, 3 constellations, bonus bodies

Each night's puzzle starts from **tonight's guide**: one bright body the player can find in the real 9pm sky. Three constellation cards come from the sky around it, plus bonus cards for any other Moon or planet nearby.

| # | Card | Clue style | Guesses |
|---|---|---|---|
| Guide | "Tonight's guide: the Moon" (or Jupiter, Vega, …) | Shown in place on the sky as the starting point | — |
| 1–3 | Constellations around the guide | Star dots, then the hint ladder below | 4 each |
| ★ | Moon (when it isn't the guide) | "Which constellation is the Moon in?" (3 choices) | 1 |
| ★ | Planet | "A bright 'star' in Taurus that isn't on charts. Which planet?" | 1 |

- **Choosing the guide:** the Moon whenever it is at least 10° up. Otherwise the least recently used candidate among planets of magnitude 1.5 or brighter (at least 10° up) and stars of magnitude 1.5 or brighter (at least 20° up) that has at least 3 constellations around it.
- **Around the guide:** at least 60% of a constellation's stick-figure stars lie within 45° of the guide and at least 25° above the horizon.
- **Picking the 3:** least recently used first; never one of yesterday's 3 when the neighborhood allows. Repeats across a week are expected and reinforce learning.
- **Bonus cards** appear only when another Moon or planet is up within 45° of the guide. Their absence is the lesson ("The Moon rises at 1am tonight").
- Bonus cards can't be failed. A miss leaves the ★ empty, so there's no penalty for not knowing.

These rules are tested in [engine-spike.md](engine-spike.md): every night of 2027–2029 has a puzzle in every latitude band, the Moon or a planet guides 31–40% of nights, and bright stars guide the rest. Background in [moon-anchor.md](moon-anchor.md).

### Hints for each guess (main cards)

1. **Start:** star dots only, sized by brightness.
2. **Miss 1:** lines drawn, plus direction feedback ("Your guess, Leo, is 60° west ↙ of the answer").
3. **Miss 2:** the brightest star's name, plus where it sits tonight ("high in the southeast").
4. **Miss 3:** a one-line myth or shape hint ("a hunter's belt of 3 stars").
5. **Reveal:** the answer, shown in place on the sky. Every card ends with the answer shown, whether the player guessed it or used all 4 guesses.

**Choices:** only the well-known constellations up tonight, about 15–20 chips, so beginners never face all 88.

## How it maps to the design principles

| Principle | Mechanic |
|---|---|
| Goal-oriented | Daily: 3 cards plus bonuses. Seasonal: fill your sky atlas. |
| Progress over time and intensification | Cards start with only the constellation's own stars; background stars are added as hints fade. Harder constellations join the pool over time. Hard mode shows the full star field and removes line drawings. |
| Feedback | Every miss gets a direction and distance on the sky, not just a ❌, which teaches the map. The post-game sky dome shows all 3 answers in place. |
| Social | Same puzzle for everyone in a latitude band. Share grid: `✨ 🟩 · 🟨🟩 · 🟥🟥🟩 · 🌔★ 🪐☆ · 40°N` |
| Loop of incompleteness | (a) Atlas: "17/23 found, 3 still in tonight's sky". (b) Seasonal: "Leo arrives in your evening sky in about 3 weeks". (c) Bonus ★ slots stay empty until the Moon or a planet comes back. |

## Progression

- **Week 1 (guided):** cards show only the constellation's own stars, and picks favor the easiest tier. Target about 85% wins.
- **Weeks 2–4:** background stars to magnitude 4 are added ("mixed"); hints fade.
- **Month 2 and on:** the harder tier joins the pool, and hard mode (full star field to magnitude 5, no lines) unlocks.
- **Seasons:** the guide and its neighborhood follow the sky, so about a quarter of the pool changes each season without extra design work.
- **Repeats:** constellations recur across a week by design. Ones revealed after 4 misses come back sooner (spaced repetition).

## Data and tech

All open-source.

- **Star patterns:** [d3-celestial](https://github.com/ofrohn/d3-celestial) provides stick-figure lines, star magnitudes, star names, and constellation names. BSD-licensed, so it needs attribution.
- **Sky position, Moon, planets:** [astronomy-engine](https://github.com/cosinekitty/astronomy) handles what's above 25° at 9pm, Moon phase and constellation, planet positions, and rise times. Runs in the browser, about 116 KB.
- **Location:** the browser's location (Geolocation API), asked once on first launch and stored on the device. Latitude is rounded to a band so everyone in the band shares one puzzle. If the player declines, latitude and longitude are estimated from the time zone, with a city picker to correct it. No server.
- **Content:** curated pool of about 45 constellations in 3 difficulty tiers, starting from d3-celestial's rank 1–2 constellations and checked per latitude band, plus one-line hints for each.

## Edge cases

- **Bright summer evenings at high latitude:** use "1 hour after dark" instead of a fixed 9pm.
- **Southern hemisphere:** needs its own easy tier (Crux, Scorpius, Carina).
- **No Moon or planet up:** a bright star is the guide.
- **No planet up for weeks:** the bonus slot shows "next appearance" instead.

## MVP scope (v1)

- Location setup: browser location, with a time zone fallback.
- Tonight's guide plus 3 constellation cards with hints and direction feedback.
- Moon and planet bonus cards.
- Post-game sky dome.
- Share text with a copy button.
- Atlas and streak, stored on the device.

Not in v1: hard mode, push reminders, friends or leaderboards, more than 2 bonus types.

## Success measures

- Win rate days 1–7: 80% or higher.
- Average guesses per card in week 3 vs week 1: should drop, showing learning.
- Return after 7 days, and share rate.

## Decisions

| Question | Decision | Why |
|---|---|---|
| What is the core loop? | Tonight's guide (Moon, planet, or bright star) plus 3 constellations around it, plus nearby bonus bodies | The guide is always findable in the real sky, and every night has a puzzle (see [engine-spike.md](engine-spike.md)). |
| Is it OK for constellations to repeat? | Yes | Seeing the same patterns across a week reinforces learning. |
| Pick from chips, or type the name? | Chips | Typing turns spelling ("Cassiopeia") into a second test and works against "winnable by a beginner". Typed answers are a candidate for hard mode. |
| 4 guesses per card, or 6? | 4 | The hint ladder has exactly 4 stages before the reveal; extra guesses would add no new information. |
| Streak per day, or per card? | Per day, counted on finishing the daily set (win or lose) | A missed card doesn't break a beginner's streak, which protects the habit. |
| How is location set? | Browser location, with a time zone estimate if declined | No technical question for the player; latitude decides which stars are visible, and a time zone alone can be 10–20° off in large zones. |
| What do players call the anchor body? | "Tonight's guide" (e.g. "Tonight's guide: Jupiter") | "Anchor" is internal jargon. |
| What counts as found in the atlas? | Only a correct guess | A revealed answer is a lesson, not a find; it stays open and comes back sooner. |
| Which stars appear on a card? | A mix: the constellation's own stars early on, with background stars added as hints fade | Own-stars-only nearly gives the shape away; a full star field is too hard for week 1. |
| When does a new puzzle start? | At local sunrise. A puzzle covers one night, sunset to sunrise, labeled with both dates ("Dec 13–14") | Someone playing at 1am is still under the same night's sky. |
| "Above you" or "tonight"? | Always "tonight's sky" | Players often play in daylight; the puzzle is the evening sky, not the sky overhead right now. |

## Open questions

- Is the guide itself a card ("Which body is this?"), or only the starting point?
- How are the 3 constellations ordered: by distance from the guide, by difficulty, or at random?
- On bright-Moon nights, should picks be limited to constellations with bright stars?
- Does every guide's neighborhood offer enough easiest-tier constellations for week 1?
