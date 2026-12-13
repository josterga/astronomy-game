# Tonight's Sky (working title): game design

## Objective and constraints

**Goal:** a 2–3 minute daily habit that teaches a beginner to recognize the sky above them tonight.

**Must:** be winnable by a beginner, tied to the real 9pm sky for the player's latitude, shareable, and leave something unfinished that brings people back.

**Out of scope for v1:** accounts, a backend, AR or camera features, deep-sky objects.

## Core loop: 3 main cards, then 2 bonus cards

| # | Card | Difficulty | Clue style | Guesses |
|---|---|---|---|---|
| 1 | Anchor | Easy (Orion, Big Dipper, Cassiopeia) | Star dots, then lines | 4 |
| 2 | Neighbor | Medium | "Next to Card 1": hop from the anchor | 4 |
| 3 | Stretch | Hard | Fainter pattern revealed step by step | 4 |
| ★ | Moon | Bonus | "Which constellation is the Moon in?" (3 choices) | 1 |
| ★ | Planet | Bonus | "A bright 'star' in Taurus that isn't on charts. Which planet?" | 1 |

- Bonus cards only appear when the Moon or a planet is up at 9pm. Their absence is the lesson ("The Moon rises at 1am tonight").
- Bonus cards can't be failed. A miss leaves the ★ empty, so there's no penalty for not knowing.

### Hints for each guess (main cards)

1. **Start:** star dots only, sized by brightness.
2. **Miss 1:** lines drawn, plus direction feedback ("Your guess, Leo, is 60° west ↙ of the answer").
3. **Miss 2:** the brightest star's name, plus where it sits tonight ("high in the southeast").
4. **Miss 3:** a one-line myth or shape hint ("a hunter's belt of 3 stars").
5. **Reveal:** answer plus a "Go look" card showing where to face at 9pm.

**Choices:** only the well-known constellations up tonight, about 15–20 chips, so beginners never face all 88.

## How it maps to the design principles

| Principle | Mechanic |
|---|---|
| Goal-oriented | Daily: 3 cards plus bonuses. Seasonal: fill your sky atlas. |
| Progress over time and intensification | Card difficulty steps up each day. Hints fade over the first 2 weeks: the Neighbor card starts with the anchor highlighted, later it doesn't. Hard mode removes line drawings. |
| Feedback | Every miss gets a direction and distance on the sky, not just a ❌, which teaches the map. The post-game sky dome shows all 3 answers in place. |
| Social | Same puzzle for everyone in a latitude band. Share grid: `✨ 🟩 · 🟨🟩 · 🟥🟥🟩 · 🌔★ 🪐☆ · 40°N` |
| Loop of incompleteness | (a) Atlas: "17/23 found, 3 still in tonight's sky". (b) Seasonal: "Leo arrives in your evening sky in about 3 weeks". (c) Bonus ★ slots stay empty until the Moon or a planet comes back. |

## Progression

- **Week 1 (guided):** anchors only from the easiest tier. Neighbor clues name the anchor. Target about 85% wins.
- **Weeks 2–4:** normal mode, hints fade.
- **Month 2 and on:** stretch cards pull from the harder tier, and hard mode unlocks.
- **Seasons:** about a quarter of the pool changes each season, which adds content without extra design work.
- **Selection rule:** no constellation repeats within 6 days. Missed ones come back sooner (spaced repetition).

## Data and tech

All open-source.

- **Star patterns:** [d3-celestial](https://github.com/ofrohn/d3-celestial) provides stick-figure lines, star magnitudes, star names, and constellation names. BSD-licensed, so it needs attribution.
- **Sky position, Moon, planets:** [astronomy-engine](https://github.com/cosinekitty/astronomy) handles what's above 25° at 9pm, Moon phase and constellation, planet positions, and rise times. Runs in the browser, about 116 KB.
- **Location:** a latitude band chosen once and stored on the device. Longitude is estimated from the time zone. No GPS, no server.
- **Content:** curated pool of about 45 constellations in 3 difficulty tiers (expanded for the southern sky), plus one-line hints for each.

## Edge cases

- **Bright summer evenings at high latitude:** use "1 hour after dark" instead of a fixed 9pm.
- **Southern hemisphere:** needs its own easy tier (Crux, Scorpius, Carina).
- **No planet up for weeks:** the bonus slot shows "next appearance" instead.
- **City light pollution:** the "Go look" card notes which patterns survive city skies.

## MVP scope (v1)

- Latitude band setup.
- 3 cards with hints and direction feedback.
- Moon and planet bonus cards.
- Post-game sky dome plus "Go look" card.
- Share text with a copy button.
- Atlas and streak, stored on the device.

Not in v1: hard mode, push reminders, friends or leaderboards, more than 2 bonus types.

## Success measures

- Win rate days 1–7: 80% or higher.
- Average guesses per card in week 3 vs week 1: should drop, showing learning.
- Return after 7 days, and share rate.
- "Go look" taps, as a sign people are looking at the real sky.

## Decisions

| Question | Decision | Why |
|---|---|---|
| Pick from chips, or type the name? | Chips | Typing turns spelling ("Cassiopeia") into a second test and works against "winnable by a beginner". Typed answers are a candidate for hard mode. |
| 4 guesses per card, or 6? | 4 | The hint ladder has exactly 4 stages before the reveal; extra guesses would add no new information. |
| Streak per day, or per card? | Per day, counted on finishing the daily set (win or lose) | A missed Stretch card doesn't break a beginner's streak, which protects the habit. |
