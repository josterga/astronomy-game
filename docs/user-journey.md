# User journey (draft)

Every path a player takes through Tonight's Sky, from first visit to month 2. Game rules live in [tonights-sky.md](tonights-sky.md); this doc covers flow between screens and what the player sees at each step.

Each step is marked:
- **(plan)**: already decided in the design doc.
- **(proposed)**: a suggestion in this draft, not yet agreed.
- **Open:** a question to decide.

## Screens

| Screen | Purpose |
|---|---|
| Setup | Share location (first launch, or from settings) |
| Card | One of tonight's three constellations in three tiers (type, name, location); flips to its facts after the name. Or a Moon or planet bonus card |
| Reveal | Answer, shown in place on the sky |
| Sky dome | Tonight's answers in place on the sky, after the last card |
| Summary | Result grid, share button, streak, atlas progress, seasonal hook |
| Atlas | Every constellation in the pool: found, not yet found, out of season |
| Settings | Location, about and credits |

## 1. First launch

1. Player opens the link and sees the title plus one line: "Learn the sky above you tonight, 3 stars at a time." **(proposed)**
2. Setup: the browser asks for location **(plan)**. It is stored on the device, and latitude is rounded to a band for the shared puzzle **(plan)**.
   - If declined, location is estimated from the time zone **(plan)**, shown as "Tonight's sky from New York" with a city picker to correct it **(proposed)**.
   - **(proposed)** Show a small sky preview ("Tonight you can see Orion, Taurus, Gemini…").
3. **(proposed)** No tutorial screen. The first card explains itself: tonight's guide shown on the sky, the constellation with its lines, and a one-line prompt for tier 1 ("Is it an animal, a person, a creature, or an object?"). Each tier's answer is shown before the next, with a one-time label explaining the step.
4. Day 1 uses the guided tier: cards show only the constellation's own stars, and picks favor the easiest tier **(plan)**.
5. Ends at Summary (section 3).

**Open:** should the first-ever game be a fixed, hand-picked "lesson" (e.g. always Orion or the Big Dipper, whichever is up), rather than the regular daily puzzle?

## 2. Daily play (returning, not yet played today)

1. Player opens the app and goes straight to tonight's guide and constellation **(proposed)**. Streak and atlas count are visible in the header.
2. Tonight's guide → three constellation cards in turn, each: tier 1 type → tier 2 name → card flips to its facts → tier 3 location **(plan)**. A progress row at the top shows the three cards as locked, current, or done **(plan)**.
3. Bonus cards appear only if another Moon or planet is up near the guide **(plan)**. If not, the slot is shown empty with its reason ("The Moon rises at 1am tonight") **(plan)**.
4. Tonight's sky shows all three constellations in place around the guide **(plan)**, then Summary.

**Open:** if the player closes the app mid-game, do they resume on the same card with the same hints used? (Proposed: yes, progress saved after every guess.)

## 3. Summary and already played today

1. Summary shows: result grid, share button, streak, atlas progress ("17/23 found, 3 still in tonight's sky"), and one seasonal hook ("Leo arrives in your evening sky in about 3 weeks") **(plan)**.
2. Reopening later the same day lands on Summary, not a new puzzle **(proposed)**, with:
   - a countdown to the next puzzle,
   - the sky dome with tonight's answers.

A puzzle covers one night, sunset to sunrise, labeled with both dates ("Dec 13–14") **(plan)**. The next puzzle appears at local sunrise **(plan)**.

**Open:** above the polar circles there are weeks with no sunset or no sunrise. Which fixed time replaces sunrise there?

## 4. Missed days and the streak

1. Streak counts days on which the daily set was finished, win or lose **(plan)**.
2. Missing a day resets the streak **(proposed)**. On return the header shows the reset plainly, with no guilt screen.
3. Missed constellations come back sooner through spaced repetition **(plan)**; skipped days don't count as misses **(proposed)**.

**Open:** offer a streak freeze (e.g. one free missed day per week)? Leans against the "no penalty" tone if absent, but adds a mechanic.

## 5. Atlas

1. Reached from the Summary and from the header at any time **(proposed)**.
2. Each entry is in one of three states **(proposed)**:
   - **Found:** pattern drawn, name, date first found, "Up tonight" tag if it is.
   - **Not yet found, in tonight's sky:** silhouette and "Up tonight" tag. This is the "3 still in tonight's sky" hook **(plan)**.
   - **Out of season:** dimmed, with "Arrives in your evening sky in about N weeks" **(plan)**.
3. Bonus ★ slots for the Moon and planets are tracked here too **(plan)**.

Every card ends with the answer shown, guessed or not **(plan)**.

A constellation counts as found only when guessed correctly **(plan)**. One revealed after 4 misses stays "not yet found" and comes back sooner through spaced repetition **(plan)**.

## 6. Sharing

1. Summary's share button copies the result grid as text, e.g. `✨ 🟩 · 🟨🟩 · 🟥🟥🟩 · 🌔★ 🪐☆ · 40°N` **(plan)**.
2. **(proposed)** The copied text includes the game's URL.
3. A friend opening that URL goes through First launch (section 1) and plays their own band's puzzle.

**Open:** if the friend is in a different latitude band, they get a different puzzle. Is that fine, or should the shared link offer "play the 40°N puzzle"?

## 7. Changing location

1. **(proposed)** With location permission granted, location is re-read on each visit, so travel is picked up automatically. Without it, Settings offers the city picker.
2. **(proposed)** Streak and atlas carry over; a new band applies from the next puzzle, not today's.

**Open:** travelers (e.g. a trip to the southern hemisphere) would see new constellations. Should the atlas track which band each find came from?

## 8. Progression moments

| When | What changes | Player is told? |
|---|---|---|
| Week 1 | Guided: own stars only, easiest tier favored **(plan)** | Proposed: no message, it's the default |
| Weeks 2–4 | Background stars added, hints fade **(plan)** | **Open:** one-line notice ("Cards now show the stars around each pattern") or silent? |
| Month 2 | Harder tier joins the pool **(plan)** | Proposed: one-time notice |
| Hard mode unlock | Lines removed **(plan, after v1)** | Proposed: unlock moment on Summary |
| New season | About a quarter of the pool changes **(plan)** | Proposed: Summary hook names arriving constellations |

## 9. Edge paths

- **No Moon or planet up for weeks:** bonus slot shows "next appearance" **(plan)**.
- **Bright high-latitude summer evenings:** sky computed for "1 hour after dark" instead of 9pm **(plan)**. **Open:** how is this time shown to the player? ("Tonight's sky at 22:40")
- **Southern hemisphere bands:** own easy tier (Crux, Scorpius, Carina) **(plan)**.
- **Cleared browser storage:** streak and atlas are lost, since there are no accounts **(plan: no backend)**. **Open:** offer an export/import code in settings?
