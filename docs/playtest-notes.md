# Playtest notes

Findings from playing the mockup in [`research/playtest/`](../research/playtest/). Each entry gives the night and place played.

## 2026-12-13, central California (36.75°N), guide Saturn

Variant A: Pegasus. Variant B: Aries, Pisces, Cetus. No bonus (Moon set; Jupiter and Mars rise after 9pm).

### Tier 3 (location) needs the whole sky, to scale

- **Window too small.** The first build showed a 150° window around the guide.
- **Outline didn't fit.** The drag outline came from the card drawing, which is centered on the constellation. Against the window centered on the guide, Pegasus came out 11–15% too small and rotated 29°. It couldn't be lined up with its real stars.
- **Rule:** tier 3 shows everything visible, the whole sky above the horizon. The drag outline is the constellation exactly as drawn at its real spot in that same view, so its size and rotation fit the real stars in one place only.
- **Built:** a full-sky dome, the sky as seen lying on your back. The zenith is in the middle and the horizon on the rim, with the guide's direction at the bottom. The outline comes from the dome's own drawing of the answer. Scoring converts the drop point back to a position on the sky and measures the true angle to the answer's center (12° counts as correct).

### Variant B is very challenging

- **What happened:** three constellations each started from star dots alone, with 18 name choices and no narrowing step.
- **Likely causes:**
  - Tonight's three are all faint, spread-out patterns. Pisces is among the hardest in the sky.
  - Dots without lines rarely suggest a name to a beginner.
  - Nothing narrows 18 choices before the hint ladder starts.
- **Variant C** was added in response: Variant A's three tiers applied to the same three constellations, with earlier answers left on the sky as landmarks.
- **If B is kept for further testing,** levers to try:
  - lines on from the start;
  - fewer choices;
  - favoring rank-1 constellations;
  - a type step first, which turns it into Variant A three times over.

### Variant C is the favorite so far

- Of the three, Variant C (three constellations, three tiers each) plays best.

### The sky view needs to be very clean

- **A clean sky view.** The location tier works only if the sky is easy to read: minimal clutter, so the real star patterns stand out.
- **Stars on the drag outline.** The outline should carry its own stars, not just its lines, so the player can line it up dot for dot with the real stars.

### Applied in the Variant C demo (`demo-c-2026-12-13.html`)

- **Clean sky.** The location sky shows only stars that belong to a constellation stick figure (every constellation, any brightness), plus the guide and the horizon's N/E/S/W labels. No background field.
- **Starred outline.** The drag outline circles its own stars as well as drawing its lines, and every circled star lands on a real star in the sky.
- **English with every name.** Name chips show the meaning alongside the Latin, e.g. "Pisces (two fish)". The Moon bonus choices do the same.
- **No hints on the name tier.** The hint buttons (star count, zodiac, brightest star) are removed; the name tier is just the chips.
- **Zoomed sky.** The location sky frames everything within 40° of the guide (about 2× closer than the whole dome), widened automatically when a constellation reaches farther. Star dots and labels keep the same size on screen, so zooming spreads the patterns out.
- **Flip cards.** Each constellation is a card. Once type and name are answered, it flips to its back: the figure drawn around its stars, its name and meaning, and facts (brightest star and where it is tonight, star count, zodiac or not). The back uses placeholder art (a large faint emoji) until real constellation art is sourced.
- **Progress row.** The three constellations sit as slots at the top of the page: locked (greyed), current, then done (figure, name, and tier marks).


## 2026-12-14, central California (36.75°N), guide Saturn

Variant C demo (`demo-c-2026-12-14.html`): Aries, Pegasus, Aquarius, with a Moon bonus. First build with the full star field on the card front and the Isolate constellation hint on the type tier.

### With lines on, background stars don't get in the way

- **Finding:** the lines carry the shape, so the full star field adds realism without making the type question harder. The Isolate hint had nothing to fix.
- **Decision:** Isolate constellation dropped; cards show the full field with lines on.
- **Small figures:** the card frame is cropped tightly around the figure, so Aries showed only 13 stars in all; Pegasus and Aquarius showed 81–95.

### Navigation and pacing

- **Progress row as navigation:** the 1-2-3 row should highlight the section on screen and jump to each card when tapped.
- **Score card:** the night needs a final card with the score, tonight's sky with all three constellations, and the three cards.
- **Auto-scroll:** answering a chip should bring the next question into view.
- **Pinned card:** the card should stay on screen while answering type and name; the location tier, a different shape, goes below.
- **Pause on the flipped card:** the card back should be seen before the drag; a "Find it in tonight's sky" button starts the location tier.
- **Built** in `demo-c-2026-12-14.html`, checked at phone width (390×844) in headless Chrome.
- **Open:** whether to keep the "Lines" toggle at all.

### Bonus question

- **Finding:** the Moon bonus felt unrelated to the three cards, and its answer could be inferred. Set aside as an idea (`bonus-cards.md`); the demo goes straight from the third card to the score card.


## 2026-12-14 (second session), central California (36.75°N), guide Alhena

Variant C demo (`demo-c-2026-12-15.html`, night of Dec 15–16): Taurus, Gemini, Canis Minor. First build on the band schedule (9pm local solar time, no Moon guide), with 4 name chips and tap to place. Played on a phone over the local network; layout also checked at 390×844 in headless Chrome.

### Findings and what was built

- **Overall:** "feels much better".
- **Answer chips on one line.** All four type or name chips sit in one row; name chips show the English meaning on a second, smaller line. "Camelopardalis" breaks inside its chip.
- **The page shouldn't scroll.** The header and progress row stay fixed and only the area below them scrolls.
- **One question at a time.** Each answer scrolls the previous question out of view under the pinned card; its feedback opens the next step. After the name, only the flipped card, the feedback, and "Find it in tonight's sky" show.
- **Stars should glow like real stars.** Added a soft halo to every star and a slow glimmer on stars brighter than magnitude 3.5. Smaller dots may follow.
- **"Tonight's guide" didn't explain itself.** Reworded to "Tonight's constellations are near the star Alhena, halfway up in the east at 8:59pm".
- **Progress chips update per answer.** A mark appears with each answer, and the figure and name appear after question 2. The drawings scale to fill the slot, with the name on one line.
- **Buttons on the right.** Next, Lock in, Find it, and Share are right-aligned, within thumb reach.
- **Facts.** The card back shows Stars, Story, and Spot it (spot it last, as the lead-in to finding it on the sky). Story and spot-it text are unsourced drafts for 7 constellations (`facts-draft.json`).
- **Share was off-screen.** Share is a button near the top of the score screen and opens a sheet with the text, the phone's share menu (HTTPS only), and Copy.
- **Empty band under the card front.** The card takes its front's height and grows to fit its back on the flip.

### Still open

- **Location scoring:** a flat 12° from the center counts as correct, which is generous for small figures.
- **Branding, colors, and UX direction:** to decide before the app UI is built.

