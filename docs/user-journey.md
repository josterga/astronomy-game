# User journey (draft)

Every path a player takes through Tonight's Sky, from first visit to month 2. Game rules live in [tonights-sky.md](tonights-sky.md); this doc covers flow between screens and what the player sees at each step.

Each step is marked:
- **(plan)**: already decided in the design doc.
- **(proposed)**: a suggestion in this draft, not yet agreed.
- **Open:** a question to decide.

## Screens

| Screen | Purpose |
|---|---|
| Setup | Choose latitude band (first launch, or from settings) |
| Card | One constellation, Moon, or planet card with guess chips and hints |
| Reveal | Answer, plus "Go look" for that card |
| Sky dome | Tonight's answers in place on the sky, after the last card |
| Summary | Result grid, share button, streak, atlas progress, seasonal hook |
| Atlas | Every constellation in the pool: found, not yet found, out of season |
| Settings | Latitude band, about and credits |

## 1. First launch

1. Player opens the link and sees the title plus one line: "Learn the sky above you tonight, 3 stars at a time." **(proposed)**
2. Setup: choose a latitude band **(plan)**. The band is stored on the device, and longitude is estimated from the time zone **(plan)**.
   - **(proposed)** Preselect a best guess from the time zone, so most players confirm with one tap.
   - **(proposed)** Show a small sky preview for the chosen band ("Tonight from 40°N you can see Orion, Taurus, Gemini…").
3. **(proposed)** No tutorial screen. Card 1 explains itself: a one-line prompt "Which constellation is this?" and the chips. The first miss shows the direction-feedback hint with a short label explaining it, once only.
4. Day 1 uses the guided tier: anchor from the easiest tier, Neighbor clue names the anchor **(plan)**.
5. Ends at Summary (section 3).

**Open:** should the first-ever game be a fixed, hand-picked "lesson" (e.g. always Orion or the Big Dipper, whichever is up), rather than the regular daily puzzle?

## 2. Daily play (returning, not yet played today)

1. Player opens the app and goes straight to Card 1 **(proposed)**. Streak and atlas count are visible in the header.
2. Card 1 Anchor → Reveal → Card 2 Neighbor → Reveal → Card 3 Stretch → Reveal **(plan)**.
3. Bonus cards appear only if the Moon or a planet is up at 9pm **(plan)**. If not, the slot is shown empty with its reason ("The Moon rises at 1am tonight") **(plan)**.
4. Sky dome shows all answers in place **(plan)**, then Summary.

**Open:** if the player closes the app mid-game, do they resume on the same card with the same hints used? (Proposed: yes, progress saved after every guess.)

## 3. Summary and already played today

1. Summary shows: result grid, share button, streak, atlas progress ("17/23 found, 3 still in tonight's sky"), and one seasonal hook ("Leo arrives in your evening sky in about 3 weeks") **(plan)**.
2. Reopening later the same day lands on Summary, not a new puzzle **(proposed)**, with:
   - a countdown to the next puzzle,
   - "Go look" buttons for tonight's answers, so the player can check the real sky after dark.

**Open:** when does "today" roll over? Local midnight splits the night in two: someone playing at 00:30 is still under the same sky. Options: local midnight, local noon, or a fixed early-morning hour.

## 4. Missed days and the streak

1. Streak counts days on which the daily set was finished, win or lose **(plan)**.
2. Missing a day resets the streak **(proposed)**. On return the header shows the reset plainly, with no guilt screen.
3. Missed constellations come back sooner through spaced repetition **(plan)**; skipped days don't count as misses **(proposed)**.

**Open:** offer a streak freeze (e.g. one free missed day per week)? Leans against the "no penalty" tone if absent, but adds a mechanic.

## 5. Atlas

1. Reached from the Summary and from the header at any time **(proposed)**.
2. Each entry is in one of three states **(proposed)**:
   - **Found:** pattern drawn, name, date first found, "Go look" if it's up tonight.
   - **Not yet found, in tonight's sky:** silhouette and "Up tonight" tag. This is the "3 still in tonight's sky" hook **(plan)**.
   - **Out of season:** dimmed, with "Arrives in your evening sky in about N weeks" **(plan)**.
3. Bonus ★ slots for the Moon and planets are tracked here too **(plan)**.

**Open:** does "found" mean guessed correctly, or also revealed after 4 misses?

## 6. "Go look"

1. Offered on every Reveal and from the Atlas **(plan)**.
2. Shows where to face at 9pm (compass direction and height above the horizon) **(plan)**, plus a note when the pattern doesn't survive city skies **(plan)**.
3. **(proposed)** A small horizon diagram: compass direction and height as "about 2 fists above the horizon".

**Open:** v1 has no GPS or compass access, so "Go look" is a static diagram. Confirm that's enough for v1.

## 7. Sharing

1. Summary's share button copies the result grid as text, e.g. `✨ 🟩 · 🟨🟩 · 🟥🟥🟩 · 🌔★ 🪐☆ · 40°N` **(plan)**.
2. **(proposed)** The copied text includes the game's URL.
3. A friend opening that URL goes through First launch (section 1) and plays their own band's puzzle.

**Open:** if the friend is in a different latitude band, they get a different puzzle. Is that fine, or should the shared link offer "play the 40°N puzzle"?

## 8. Changing location

1. Settings lets the player change latitude band at any time **(proposed)**.
2. **(proposed)** Streak and atlas carry over; the new band applies from the next puzzle, not today's.

**Open:** travelers (e.g. a trip to the southern hemisphere) would see new constellations. Should the atlas track which band each find came from?

## 9. Progression moments

| When | What changes | Player is told? |
|---|---|---|
| Week 1 | Guided: easiest anchors, Neighbor names the anchor **(plan)** | Proposed: no message, it's the default |
| Weeks 2–4 | Hints fade **(plan)** | **Open:** one-line notice ("Neighbor cards no longer highlight the anchor") or silent? |
| Month 2 | Stretch cards from harder tier **(plan)** | Proposed: one-time notice |
| Hard mode unlock | Lines removed **(plan, after v1)** | Proposed: unlock moment on Summary |
| New season | About a quarter of the pool changes **(plan)** | Proposed: Summary hook names arriving constellations |

## 10. Edge paths

- **No Moon or planet up for weeks:** bonus slot shows "next appearance" **(plan)**.
- **Bright high-latitude summer evenings:** sky computed for "1 hour after dark" instead of 9pm **(plan)**. **Open:** how is this time shown to the player? ("Tonight's sky at 22:40")
- **Southern hemisphere bands:** own easy tier (Crux, Scorpius, Carina) **(plan)**.
- **Cleared browser storage:** streak and atlas are lost, since there are no accounts **(plan: no backend)**. **Open:** offer an export/import code in settings?
