# Fact cards

How the facts on each constellation card's back are designed, written, checked, and built.

## Current state

The card back in the Variant C demo (`research/playtest/demo-c-2026-12-15.html`) shows three facts in the layout below: stars, story, and spot it. Story and spot it are written and verified for all 46 pool constellations in `content/facts.yaml`, checked against Ridpath's *Star Tales* and the stick figures (see "Pilot results", "Starter batch", and "Core and Faint batches"). The build fails if any pool constellation is missing.

`research/playtest/facts-draft.json` holds the earlier unsourced drafts for 7 constellations; the demo build uses the verified facts in their place. For a constellation with no written facts, the demo falls back to three facts generated from the data:

1. **Number of stick-figure stars.** From the line data.
2. **Brightest star and where it is tonight.** The brightest catalogued star belonging to the constellation (not only the figure's stars, which can borrow a neighbor's), named from the IAU Catalog of Star Names; a star with no IAU name shows its designation and the Latin genitive ("β Monocerotis"). From the build-time sky assets and the engine.
3. **Zodiac or not.** A fixed list of 12.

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

## Style guide

Approved 2026-12-14. Rules for every written line. The build script checks the ones marked **(checked)**; the editor checks the rest at review.

### Voice

- **Plain and warm, like a friend pointing at the sky.** Curious, never gushing: no "amazing", "stunning", "famous", or exclamation marks.
- **Present tense for the sky, past tense for the story.** "Two bright stars mark the twins' heads." "Zeus placed her among the stars."
- **Talk about the sky, not the player.** No "you" in story lines. Use "you" sparingly in spot-it lines, and only when it helps ("Follow the handle…").
- **Don't repeat the constellation's name.** The card already shows it with its figure ("Taurus, the bull"). Say "the bull", "its", or "the twins".
- **One picture per line.** Each line should leave one image in the head: a V of stars, a bear's tail, a queen on her throne.

### Length and shape

- **At most 120 characters per line (checked)**, and at most two sentences.
- **Flesch-Kincaid grade 7 or below (checked).**
- **Numbers as digits** ("7 stars", not "seven stars"), so they stand out at a glance.
- **No em dashes or semicolons.** Use a period, a comma, or a colon.
- **US spelling** ("color", "neighbor").

### Story

- **Name the culture first.** "In Greek myth, …". When tellings differ, say so: "In one Greek telling, …". Never "the ancients" or "legend says".
- **One character and one action**, two characters at most. Fit the myth's turn into a single sentence where possible.
- **Family-friendly.** State what happened without graphic violence or adult content. "Carried Europa across the sea", not the darker versions.
- **Gods and myths are told as stories, not facts.** The attribution at the start carries this; don't add "it is said" as well.
- **History lines are welcome** where they're the better story: who named it, or what it was used for. They need a dated source like any other fact.

### Spot it

- **Shape first, then a hop.** Lead with the figure's most recognizable shape ("a W", "a V", "a long, faint V"). Then, if room allows, link it to a brighter neighbor ("…across the North Star from the Big Dipper").
- **True everywhere it's played.** A constellation appears in every band where it clears the 15° altitude floor ([constellation-pool.md](constellation-pool.md)), so a line must hold in all of them:
  - no compass directions or heights ("low in the south"); the computed Tonight line gives those;
  - no "above", "below", "left of", or "right of" between separate figures, because the sky turns and the view flips between hemispheres. Within a figure, use the figure's own parts ("on the bull's shoulder");
  - a hop target has to be up whenever the constellation is, in every band where it's played. Polaris is below the horizon south of the equator, so a hop to it fails for any constellation played in southern bands.
  - A line that only holds for some latitudes is rewritten until it holds for all of them. Every line is shown in every band.
- **No "always" or "never" about what's up.** These fail at some latitude (the Orion and Scorpius line, [data-accuracy.md](data-accuracy.md) row 5). Say how things sit relative to each other instead: "on opposite sides of the sky".
- **No claims that fail in city light.** "Bright", not "easy to see". "Faint", not "hard to see".

### Stars and color

- **Star names as the IAU spells them** (WGSN list), so a name on a card matches the name in the data.
- **A name's meaning gives the language and is sourced (checked: source present).** "From the Arabic for 'the follower'." Star-name meanings are where confident errors happen, so each one needs a named source.
- **Color words match the star's color index** (`bv` in the star data). This is our own banding, set so the familiar stars come out as usually described:

  | `bv` | Word | Examples (`bv`) |
  |---|---|---|
  | below 0.0 | blue-white | Rigel (−0.03), Vega (0.00) |
  | 0.0 to 0.3 | white | Sirius (0.01) |
  | 0.3 to 0.6 | yellow-white | Procyon (0.43) |
  | 0.6 to 0.95 | yellow | Capella (0.80) |
  | 0.95 to 1.4 | orange | Pollux (0.99), Arcturus (1.24) |
  | 1.4 and up | orange or red | Betelgeuse (1.50), Aldebaran (1.54), Antares (1.87) |

  Betelgeuse varies, so its index in the data sits below Aldebaran's even though it's usually called red. The top band allows either word for that reason.

### Words to avoid or explain

| Avoid | Use instead |
|---|---|
| magnitude, apparent magnitude | bright, faint, brightest |
| light-year, distances | leave out (no distances in our data) |
| asterism | star pattern ("the Big Dipper, a star pattern in the bear") |
| naked eye, visible, easy to see | bright, or say nothing |
| ecliptic | the Sun's path across the sky |
| zodiac | fine to use; the first mention on a card adds "one of the 12 star groups the Sun passes through" |
| star cluster | fine to use; first mention adds "a group of stars born together" |

### Sources

- **Every line has a `source` (checked)** naming the work and the section, e.g. `Ridpath, Star Tales (Taurus)`, `IAU WGSN list (Aldebaran)`, or a URL for a web page.
- **Myths need a myth source**, not just a general reference. Ridpath's *Star Tales* is the default.
- **Verifying a line sets `status: verified` and `checked: <YYYY-MM-DD>`** in the content file.

### Before and after

The Orion draft in the demo makes an "always or never" claim: "never up together" fails at 30°S and further south. It also opens with a fragment instead of naming the culture first.

- Draft: "A great hunter in Greek myth. The scorpion that killed him sits on the far side of the sky, so the two are never up together."
- Following the guide: "In Greek myth, a scorpion killed the hunter. The two were placed on opposite sides of the sky." (still a draft until sourced)

## How it's stored and built

Written facts live in one content file, `content/facts.yaml`, keyed by constellation ID. Each slot holds a list of lines, so a constellation can carry several facts per slot for repeats:

```yaml
Tau:
  story:
    - text: "In one Greek telling, Zeus became a snow-white bull. He carried the princess Europa across the sea."
      source: "Ridpath, Star Tales (Taurus: Europa)"
      status: verified
      checked: 2026-12-14
  spot:
    - text: "A V of stars makes the bull's face, with orange Aldebaran as its eye."
      source: "Ridpath, Star Tales (Taurus: the Hyades); color from the star data's color index"
      status: verified
      checked: 2026-12-14
```

The slots are `story` and `spot`, and every pool constellation needs both. Later slots in the same shape: `stars` (lines per named star, for "star to know"), `more`, and a `level` per spot-it line for harder hops over time.

`scripts/build-data.ts` checks the file with `scripts/facts.ts` and fails the build, listing every problem, if:
- a pool constellation has no entry, or an entry isn't a pool constellation;
- an entry has an unknown slot or an empty required slot;
- a line is over 120 characters or two sentences, or has an em dash or semicolon;
- a line scores above Flesch-Kincaid grade 7;
- a color word before a star name ("orange Aldebaran") doesn't match the star's color index under the style guide's bands;
- a line has no source, isn't `verified`, or has no `checked` date.

It writes the text of each slot to `src/data/generated/facts.json`. The playtest demo build (`research/playtest/build.py`) shows the first line of each slot from that file in place of the drafts in `facts-draft.json`.

## Pilot results

Pilot of five constellations, written and verified 2026-12-14 against Ridpath's *Star Tales* (ianridpath.com/startales):

- **Orion:** the scorpion story holds across the Greek sources (Aratus, Eratosthenes, and Hyginus agree a scorpion was involved; they differ on who sent it), and Ridpath gives the opposite-sides placement.
- **Ursa Major:** sources differ on who changed Callisto into a bear (Hera, Artemis, or Zeus), so the line opens "In one Greek telling" and doesn't name who. The spot-it line drops the hop to the North Star (below the horizon in southern bands). Ridpath: the Dipper's 7 stars are the bear's rump and tail.
- **Cassiopeia:** the boast was the queen's own beauty against the sea nymphs (Nereids) in Ridpath's main telling. The spot-it line drops the hop to the North Star and the Big Dipper; the W-to-M flip comes from her circling the pole, upright and upside down.
- **Taurus:** Ridpath calls Zeus as the bull the usual reading, with Io as a heifer as an alternative, so "one Greek telling". The Pleiades moved out of the spot-it line (a star cluster needs explaining, and the line ran long); it fits the later `more` slot.
- **Pisces:** the draft's reason for the cord ("so they wouldn't be lost") isn't supported: Ridpath says the Greeks gave no explanation and the cord came from the Babylonians. In another telling, two fish carried Aphrodite and Eros to safety. The spot-it line drops the hop to the Great Square of Pegasus: on some Pisces nights in southern bands a corner of the Square is below the horizon (down to −6.7° at 35°S), computed over every Pisces night in the 1,100-night schedule.
- **Reading level:** the first Taurus and Pisces story lines scored grade 8.4 and 7.6 as single sentences; split into two sentences they score 5.1 and 4.3.

To judge on a phone: `research/playtest/demo-c-2026-12-15.html` (Taurus), `-2026-12-16` (Cassiopeia), `-2026-12-17` (Orion), `-2026-12-20` (Pisces), and `-2027-01-09` (Ursa Major), all for central California.

Judged on a phone 2026-12-14: the layout (stars, story, spot it) and line style stand as piloted, with no changes before writing the rest.

## Starter batch

The other 15 Starter constellations (Aquila, Auriga, Boötes, Carina, Centaurus, Canis Major, Crux, Cygnus, Gemini, Leo, Lyra, Pegasus, Scorpius, Sagittarius, Ursa Minor), written and verified 2026-12-14 against Ridpath's *Star Tales*. Shapes in spot-it lines were checked against the stick figures the player sees (d3-celestial), and no spot-it line hops to another constellation.

- **Gemini:** the draft's hop ("two lines of stars run toward Orion") is gone; the story follows Ridpath's version (Pollux asks Zeus to share his immortality with Castor).
- **Myths told around:** Boötes as Arcas (a cannibal feast in the myth) and Cygnus's affairs don't meet the family-friendly rule; Boötes uses his other Greek name, the Bear Watcher, and Cygnus says only that tellings differ on whom Zeus was going to see.
- **History instead of myth:** Crux (Greek stars of the centaur, named the Cross by sailors in the 1500s), Carina (split from the Argo in 1756), and Sagittarius (a Sumerian winged archer).
- **Centaurus:** d3-celestial's vertex for α Centauri sits on Toliman (α Cen B, 1.35), not Rigil Kentaurus (α Cen A, −0.01), so the spot-it line describes the pair without naming them.
- **Checks:** the color check matched "white Vega" inside "blue-white Vega"; it now matches whole color words only. Three lines over grade 7 were split into two sentences.

## Core and Faint batches

The 19 Core constellations and the 7 Faint ones left after Pisces, written and verified 2026-12-14 against Ridpath's *Star Tales* and the stick figures, completing all 46.

- **Canis Minor:** Ridpath says Procyon ("before the dog") rises before Sirius, which holds at Greek latitudes but not in the south, where Sirius rises first. The line says "Seen from Greece". The draft's triangle with Betelgeuse and Sirius is gone (a hop to other constellations).
- **Hydra:** the story is Apollo's lying crow (Corvus and Crater on the snake's back); the many-headed Hydra that Heracles fought is a different creature from the single-headed water snake in the sky.
- **Mira** (Cetus): Ridpath gives no cycle length, so the line says only that it grows brighter and fainter.
- **Myths told around:** Aquarius's abduction of Ganymede, Andromeda's and Perseus's violence, and Cancer's crushing are left out or told plainly.
- **History instead of myth:** Camelopardalis, Monoceros, Canes Venatici, and Triangulum Australe were added by Dutch and Polish mapmakers and navigators, 1590s to 1687.
- **Canes Venatici:** d3-celestial's vertex for α Canum Venaticorum is α¹ (5.6), not Cor Caroli (α², 2.9), so the spot-it line doesn't name the star (the same problem as Centaurus).
- **Puppis:** its figure borrows γ² Velorum (1.8), brighter than Naos; the line names Naos as the constellation's brightest star, which Ridpath supports.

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
