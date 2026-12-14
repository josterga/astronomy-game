# User journey (draft)

Every path a player takes through Noctle, from first visit to month 2. Game rules live in [tonights-sky.md](tonights-sky.md); this doc covers flow between screens and what the player sees at each step.

Each step is marked:
- **(plan)**: already decided in the design doc.
- **(proposed)**: a suggestion in this draft, not yet agreed.
- **Open:** a question to decide.

## Screens

| Screen | Purpose |
|---|---|
| Setup | Share location (first launch, or from settings) |
| Night | Tonight's guide, the progress row, and the three constellation cards, each in three tiers (type, name, location); a card flips to its facts after the name |
| Score card | Tonight's score, tonight's sky with all three constellations in place, the share text |
| Settings | Location, about and credits |

## 1. First launch

1. Player opens the link and sees the title plus one line: "Learn the sky above you tonight, 3 stars at a time." **(proposed)**
2. Setup: the browser asks for location **(plan)**. It is stored on the device, and latitude is rounded to a band for the shared puzzle **(plan)**.
   - If declined, location is estimated from the time zone **(plan)**, shown as "Tonight's sky from New York" with a city picker to correct it **(proposed)**.
   - **(proposed)** Show a small sky preview ("Tonight you can see Orion, Taurus, Gemini…").
3. **(proposed)** No tutorial screen. The first card explains itself: tonight's guide shown on the sky, the constellation with its lines, and a one-line prompt for tier 1 ("What is this constellation a picture of?"). Each tier's answer is shown before the next, with a one-time label explaining the step.
4. Day 1 cards look like every other day's: the full star field with lines on **(plan)**.
5. Ends at the score card (section 3).

## 2. Daily play (returning, not yet played tonight)

1. Player opens the app and goes straight to tonight's guide and the first card **(proposed)**.
2. Tonight's guide → three constellation cards in turn, each: tier 1 type → tier 2 name → card flips to its facts → tier 3 location, tapping the sky to place the outline and locking it in **(plan)**. The progress row at the top shows the three cards and the score as locked, current, or done, and taps scroll to them **(plan)**.
3. After the third card, the score card **(plan)**.

**Open:** if the player closes the app mid-game, do they resume on the same card with the same answers given? (Proposed: yes, progress saved after every answer.)

## 3. Score card and already played tonight

1. The score card shows: tonight's score out of 9, tonight's sky with all three constellations in place (tap one to return to its card), the share button, and one seasonal hook ("Leo arrives in your evening sky in about 3 weeks") **(plan)**.
2. Reopening later the same night lands on the score card, not a new puzzle **(proposed)**, with a countdown to the next puzzle.

A puzzle covers one night, sunset to sunrise, labeled with both dates ("Dec 13–14") **(plan)**. The next puzzle appears at local sunrise **(plan)**.

**Open:** above the polar circles there are weeks with no sunset or no sunrise. Which fixed time replaces sunrise there? The engine uses 6am local solar time on days with no sunrise.

## 4. Missed days and the streak (launch 2)

The streak comes with launch 2's backend: browser storage alone loses it when site data is cleared ([launch-plan.md](launch-plan.md)). Launch 1 has no streak.


1. The streak counts nights on which the puzzle was finished, whatever the score **(plan)**.
2. Missing a night resets the streak **(proposed)**. On return the header shows the reset plainly, with no guilt screen.

**Open:** offer a streak freeze (e.g. one free missed night per week)? Leans against the "no penalty" tone if absent, but adds a mechanic.

## 5. Sharing

1. The score card's Share button opens a modal with the result grid as text, the phone's share sheet where available, and Copy. The text has the location, e.g. `Noctle Dec 14–15 · 📍 California, 35°N` / `🪐 Saturn · ⭐⭐▫️ ⭐▫️▫️ ▫️⭐▫️ · ⏱ 1:42` **(plan)**.
2. **(proposed)** The copied text includes the game's URL.
3. A friend opening that URL goes through First launch (section 1) and plays their own band's puzzle. Everyone in the same latitude band, anywhere in the world, plays the same puzzle **(plan)**.

**Open:** if the friend is in a different latitude band, they get a different puzzle. Is that fine, or should the shared link offer "play the 40°N puzzle"?

## 6. Changing location

1. Location is set once and saved as the default **(plan)**. It can be changed only on a later puzzle day, before that day's puzzle is started: "Change" in the header is hidden on the night the location was set and once tonight's first answer is given **(plan)**. This keeps one puzzle per player per night, so the share text stays honest.
2. **(proposed)** With location permission granted, location is re-read at the start of each new puzzle day, so travel is picked up automatically.

## 7. Progression moments

| When | What changes | Player is told? |
|---|---|---|
| Month 2 | Hard mode unlocks **(plan, after v1)** | Proposed: one-time notice on the score card |
| Hard mode | Lines removed **(plan, after v1)** | |
| New season | About a quarter of the pool changes **(plan)** | Proposed: the score card's hook names arriving constellations |

## 8. Edge paths

- **Bright high-latitude summer evenings:** sky computed for "1 hour after dark" instead of 9pm **(plan)**. **Open:** how is this time shown to the player? ("Tonight's sky at 22:40")
- **Southern hemisphere bands:** own easy tier (Crux, Scorpius, Carina) **(plan)**.
- **Cleared browser storage:** location and tonight's progress are lost, and setup runs again **(plan: no backend in launch 1)**.
