# Design direction

Visual identity and UX decisions for the app UI, decided 2026-12-14 from the side-by-side mockup in [`research/design/direction-options.html`](../research/design/direction-options.html) (open it in a browser; the location-scoring section is interactive). The options not chosen are kept here so they can be revisited.

## Decisions

| Question | Decision |
|---|---|
| Palette | **Observatory**: the Variant C demo's palette, refined |
| Display modes | **Dark only** |
| Location scoring | **Scaled to the figure**: correct if the miss is at most half the figure's radius, clamped to 4°–12° |
| Share marks | **⭐ right, ▫️ wrong** |

## Palette: Observatory

| Token | Value | Use |
|---|---|---|
| `--bg` | `#05070f` | page background, near-black navy |
| `--panel` | `#0d1322` | cards, progress slots |
| `--sky` | `#04060c` | sky views |
| `--text` | `#e8ecf4` | body text |
| `--dim` | `#7f88a0` | secondary text, locked slots |
| `--line` | `#5b8cff` | constellation lines, chip borders |
| `--accent` | `#ffd479` | the guide, the current slot, fact labels, primary buttons |
| `--ok` | `#3fbf7f` | a right answer |
| `--bad` | `#e0605e` | a wrong answer |

Type is the system font stack (`system-ui`, `-apple-system`, `"Segoe UI"`, Roboto, sans-serif): no web-font download. The mockup's wordmark is "✦ Noctle" with the accent-colored star and "a nightly star hop" beside it. A logo beyond that wordmark isn't designed yet.

Wrong chips are struck through as well as red, so right and wrong don't depend on color alone.

### Options considered

- **Red night light:** black and deep red, like an astronomer's red flashlight, which keeps eyes adapted to the dark. Distinctive and useful outdoors, but red on black lowers contrast, and right and wrong have to rely on shape rather than color.
- **Twilight:** an indigo-to-violet dusk gradient with cream text and a coral accent. Friendlier and more "daily puzzle" than star chart, and stands out from astronomy apps.

## Display modes: dark only

One dark theme: the game is played at night, often outside, and one theme halves the design and testing work.

### Options considered

- **Dark + red night mode:** a switch that tints every screen red to protect night vision while looking up between answers.
- **Dark + light:** follow the phone's setting, with light panels for daytime play. The sky views stay dark either way.

## Location scoring: scaled to the figure

A placement is correct if the distance from the drop point to the figure's true center is at most `clamp(radius / 2, 4°, 12°)`, where `radius` is the angle from the figure's center to its farthest stick-figure star.

Pool figure radii run from 2.1° (Canis Minor) to 66.0° (Hydra), median 16.7°, measured from the center the engine uses (the mean direction of the figure's distinct stick-figure points). Under a flat 12°, a drop can miss every star of 15 of the 46 figures and still count. With the scaled rule:

| Figure | Radius | Allowed miss |
|---|---|---|
| Canis Minor | 2.1° | 4° |
| Lyra | 4.4° | 4° |
| Orion | 17.5° | 8.8° |
| Ursa Major | 27.0° | 12° |
| Hydra | 66.0° | 12° |

The 4° floor is about 18 px on a phone sky view 80° across. A fingertip covers about 9° there, but the player sees the outline before locking it in and can tap again to move it.

### Options considered

- **Flat 12°:** simplest and forgiving, and what the Variant C demo uses.
- **Stars line up:** correct if at least half the figure's stars land within about 2° of the real ones. The outline only moves, never rotates or resizes, so this behaves like a fixed 2° allowance for every figure. Most faithful to dot-for-dot placement, but strict; a candidate for hard mode.

## Share marks: ⭐ and ▫️

One mark per tier per constellation:

```
Noctle Dec 14–15 · 📍 California, 35°N
🪐 Saturn · ⭐⭐▫️ ⭐▫️▫️ ▫️⭐▫️
```

On theme, and readable for red-green colorblind players.

### Options considered

- **🟩 and 🟥:** familiar from other daily puzzles, but hard to tell apart for red-green colorblind players.
- **🟦 and 🟧:** the colorblind-safe pair, keeping the square-grid look.
