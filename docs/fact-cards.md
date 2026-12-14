# Fact cards

How the facts on each constellation card's back are designed, written, checked, and built.

## Current state

The card back in the Variant C demo shows three facts, all generated from the data:

1. **Brightest star and where it is tonight.** The brightest catalogued star belonging to the constellation (not only the figure's stars, which can borrow a neighbour's), named from the IAU Catalog of Star Names; a star with no IAU name shows its designation and the Latin genitive ("β Monocerotis"). From the build-time sky assets and the engine.
2. **Number of stick-figure stars.** From the line data.
3. **Zodiac or not.** A fixed list of 12.

These are accurate but thin and generic. No hand-written facts exist yet.

## What the card back is for

A player sees the back right after naming a constellation, and before dragging it onto the sky. That's 5–10 seconds of reading on a phone. Its job, in order:

1. **Help them recognize it next time.** A shape cue, and a hop from a brighter neighbor.
2. **Make it memorable.** One line of story.
3. **Connect it to tonight.** Where it is relative to the guide, and whether it's rising or setting.

Anything else is optional and can wait behind a "more" tap.

## Audience and reading level

- **Audience: anyone.** Adults new to the sky and kids alike.
- **Reading level: late grade school to middle school** (about US grades 5–7):
  - short sentences and everyday words;
  - one idea per line;
  - any astronomy term explained the first time it appears.
- **Checked automatically:** every fact must score at Flesch-Kincaid grade 7 or below, enforced by the build script.

## Card layout

| Slot | Kind | Example (Taurus) |
|---|---|---|
| Name and figure | Data | Taurus, the bull · Animal |
| **Stars** | Data | 12 stars make up its figure. |
| **Story** | Written | In Greek myth, Zeus became a white bull to carry off Europa. |
| **Spot it** | Written | A V of stars makes the bull's face, with orange Aldebaran as its eye. |
| More (tap) | Optional | **Star to know** (data plus written): Aldebaran, "the follower" in Arabic: it follows the Pleiades across the sky. Glows orange. **Tonight** (computed): high in the east, upper left of Saturn; climbing, best around midnight. **Sight** (written): the Pleiades star cluster, on the bull's shoulder. |

The three facts on the card back are its stars, its story (history or myth), and how to spot it. Spot it comes last because it leads straight into finding the constellation on the sky. Each line is at most about 120 characters, and three short lines fit a phone screen without scrolling.

## Computed vs written

**Computed at play time (no writing, always true for tonight):**
- Where it is: height and direction (exists).
- Where it is relative to the guide: "upper left of Saturn". New, using the sky-view geometry the engine already has.
- Rising or setting, and its best hour tonight. astronomy-engine can work this out.
- Best season: the month it sits highest at 9pm for the player's latitude.
- Star color from the color index. `stars.6.json` has a `bv` field for every star; Aldebaran's is 1.538, i.e. orange-red.
- Zodiac or not; star count (exist).

**Not in our data:** star distances. `starnames.json` has names, Bayer letters, and catalog IDs, but no distances. Facts like "65 light-years away" would need another catalog, such as the HYG database, whose license hasn't been checked yet. It may be a share-alike license, which would carry conditions.

**Written by hand, per constellation:** spot it, story, star-name meaning, and optional "more". For the 46 constellations that's about 150–200 short lines. That's manageable, and it's where the care has to go.

## Keeping repeats fresh

Constellations come back several times a week by design, so the same three lines would get stale fast. Instead:
- Write a small **pool of facts per constellation**: 2–3 spot-it lines, 2–3 stories or story angles, and facts about 1–2 stars.
- Each time a card comes back, show facts the player hasn't seen yet, tracked on the device alongside the atlas.
- "Spot it" can get harder over time. Early on: "the W". Later: a star-hop, "follow the Big Dipper's handle to Arcturus".

This turns repetition into new learning instead of rereading.

## Accuracy and sourcing

This is the part that needs care.

**Rules:**
- **Every written fact carries its source** in the content file.
- **No copied text.** Every line is written in our own words. Wikipedia and most astronomy books are copyrighted or share-alike, so we use them only as references.
- **Myths are attributed** ("In one Greek telling…") because versions differ. Facts from other sky traditions (Arabic, Chinese, Polynesian, Indigenous) are a good later addition, carefully sourced.
- **No claims about what the player will see** that fail under city light ("easy to see" becomes "bright", for example).
- **Plain words** at the reading level above. Jargon is explained or avoided; "magnitude" never appears on a card.

**Reference sources (to confirm when writing):**
- IAU: official constellation names and abbreviations, and the Working Group on Star Names list of official star names.
- Ian Ridpath's *Star Tales*: constellation history and myths. Reference only; it's copyrighted.
- NASA and ESA pages for star facts.
- The d3-celestial data we already ship, for names and positions.

**Workflow:**
1. **Draft.** Drafts, including AI-assisted ones, start as unverified. Myths and star-name meanings are where confident-sounding errors creep in.
2. **Verify.** Check each line against a cited source, then mark it verified.
3. **Review.** An editor approves the tone and choices.
4. **Ship only verified lines.** The build script refuses anything unverified.

## How it's stored and built

One content file in the repo, e.g. `content/facts.yaml`, keyed by constellation ID:

```yaml
Tau:
  spot:
    - text: "A V of stars makes the bull's face, with orange Aldebaran as its eye."
      level: 1
      source: "IAU; Ridpath, Star Tales (Taurus)"
      status: verified
  story:
    - text: "In Greek myth, Zeus became a white bull to carry off Europa."
      source: "Ridpath, Star Tales (Taurus)"
      status: draft
  stars:
    Aldebaran:
      - text: "Its name is Arabic for 'the follower': it follows the Pleiades across the sky."
        source: "IAU WGSN; Ridpath"
        status: draft
  more:
    - text: "Binocular sight: the Pleiades star cluster, on the bull's shoulder."
      source: "..."
      status: draft
```

The build-time data script (roadmap step 3) checks the file and fails the build if:
- a constellation in the pool is missing required slots;
- a line is too long;
- a fact has no source;
- a fact isn't verified;
- a fact scores above Flesch-Kincaid grade 7.

It then merges the written facts with the computed ones into the compact assets the app loads.

## Order of work

1. **Agree on the card layout and slots** (above).
2. **Write a style guide:** voice, length limits, attribution, words to avoid.
3. **Pilot five constellations** across types and difficulty (Orion, Ursa Major, Cassiopeia, Taurus, Pisces). Draft, verify, and put them on the demo's card back to judge on a phone.
4. **Adjust the layout** from the pilot, then write and verify the rest of the 46.
5. **Add the new computed facts:** relation to the guide, rising or setting, best season, star color.
6. **Rotate facts on repeats**, tracking which facts the player has seen.

## Linked entries (launch 2)

Names that appear in a fact can be tapped to open their own fact card, so a player never has to guess what "the Pleiades" or "Arcturus" is.

- **What can be linked:**
  - other constellations (they already have cards);
  - named stars;
  - other sights (the Pleiades, the Milky Way);
  - terms ("zodiac", "star cluster").
- **Content model:** each linkable thing is an entry with an ID, a type (constellation, star, sight, term), a name, and its own small set of facts following the same rules: sourced, verified, grade 7 or below.
- **Markup:** facts mark links inline, e.g. `the [[Pleiades]] star cluster`. The build script checks that every link points to an existing entry. Until an entry exists, a link renders as plain text, so cards can be written before their linked entries are.
- **UI:** a tapped link opens the linked card on top of the current one, as a sheet sliding up from the bottom, with a back control. The puzzle state doesn't change.
- **Timing:** planned for launch 2. Nothing here needs the server, only content, so it can move earlier if the entries are ready.

## Open questions

- **Greek myths only at first,** or other sky traditions from the start?
- **Distances:** worth adding a second star catalog (license to check), or skip them?
- **Binocular sights ("more"):** these are deep-sky objects, which are out of scope for the puzzle. Are they fine as facts?
- **Does the guide get a fact card too?** E.g. Saturn's rings, or the Moon's phase.
