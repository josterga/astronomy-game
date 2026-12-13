# Competitors: astronomy + daily guessing games

Researched 2026-12-13. Each item says what it rests on: **fetched** (page read), **snippet** (search-result text only, not opened), or **not found**.

## Bottom line

- **"Wordle, but for constellations" is taken.** At least four web games already do one mystery constellation a day, with sharing. Two of them give direction-and-distance feedback on a miss, as Tonight's Sky does.
- **No web game found ties the daily puzzle to the player's real sky tonight.** None of the daily games found picks constellations from what is actually up over the player's location. The real-sky products are native mobile apps that use the phone's camera or sensors (AR-style), which is a different kind of product.
- **Closest overall: Almagest (iOS).** It has a daily puzzle, a real-sky view, and spaced repetition. It's paid and very new: earliest version listed is Nov 21, 2026, with 2 ratings.
- **"Tonight's Sky" is a crowded name.** Almagest, Star Hunter, and Skyfarer all use it as a feature name, and there's a desktop game called "TonightSky". This is worth weighing before the working title becomes the real one.

## Daily web guessing games (same genre, no real-sky tie found)

| Game | Mechanics | Real sky? | Source |
|---|---|---|---|
| [Constellationdle](https://constellationdle.andromeda-projects.com/) | 6 guesses, 5 clues. Outlines appear from the 3rd miss, the picture from the 4th. Each miss says "how close you were and which way to look". Bordering constellations count as "In the neighborhood!". Guesses use a type-to-filter list. Every guess flies the view to that constellation and back. Free, no sign-up. | Not stated | **fetched** |
| [Stellardle](https://www.stellardle.com/) | Clues are angular distance, bearing, and proximity. 6 guesses. | Not stated | Landing page **fetched** but rules weren't on it; mechanics from **snippet** only |
| Starsle ([Cloudy Nights thread](https://www.cloudynights.com/forums/topic/975285-starsle-daily-constellation-game/)) | Daily constellation, same one for everyone. Made by an amateur astronomer. | Not stated | **snippet** (forum returned 403) |
| [daily_constellation](https://github.com/lucaspavlicek/daily_constellation) | "Wordle-style constellation puzzle". Vite + Cloudflare Workers, judging from file names. 0 stars. | Not stated | **fetched** (repo page; rules not shown) |
| [Starline](https://tali.kr/en/starline) | Memory game: a constellation flashes up, then you redraw its lines. Daily mode, streak, and a share card that doesn't give away the answer. | No (uses a fake star layout) | **snippet** |
| [Constelly](https://playconstelly.com/) | Daily connect-the-stars to reveal a picture. | No | **snippet** |

Different genre despite the name: [Constellate](https://www.dailydle.org/games/constellate) (word puzzle), [constellationdaily.com](https://constellationdaily.com/) (word association), [thestarwish.com](https://thestarwish.com/) (logic grid).

## Native apps tied to the real sky

| App | Overlap with Tonight's Sky | How it differs | Source |
|---|---|---|---|
| [Almagest: Learn the Night Sky](https://apps.apple.com/us/app/almagest-learn-the-night-sky/id6837603998) (iOS) | Daily puzzle: name a constellation from its stars, with a hint after a miss and a 1-tap share. Spaced repetition for every constellation, star, and planet. Setup opens on a constellation visible tonight. Planet rise and set times, plus a reminder when a planet returns to the evening sky. Location stays on the device. | The daily puzzle is a single constellation with 2 guesses from 6 names. The page doesn't say the puzzle itself is drawn from tonight's sky. The real-sky view is camera-pointing AR. No streaks mentioned. Paid tiers: $4.99/mo, $24.99/yr, $49.99 lifetime; free tier has 5 constellations. | **fetched** |
| [Star Hunter: Night Sky Quest](https://apps.apple.com/ca/app/star-hunter-night-sky-quest/id6779700536) (iOS) | "Three new quests" each evening, "tuned to what is really above the horizon at your stargazing spot tonight". A nightly "Tonight's Sky Riddle". Logging Moon phases. A myth unlocked on each find. | Made for ages 9–11. Played by pointing the phone (AR). Badges and ranks rather than a share grid. Free. | **fetched** |
| [Star Finder: Constellation Map](https://play.google.com/store/apps/details?id=jp.techgym.seiza) (Android) | Game played on the real sky right now, with 15 major constellations. | Sky-map app | **snippet** |
| [Skyfarer](https://play.google.com/store/apps/details?id=com.qulom.skyfarer&hl=en) (Android) | "Tonight's Sky" gives you a new constellation each day. | Calm game where you trace constellations by hand; no guessing | **snippet** |
| [TonightSky](https://store.epicgames.com/p/tonightsky-565acb) (Epic, desktop) | Collecting constellation cards, lessons | Desktop simulation game | **snippet** |
| [Star Walk quiz](https://starwalk.space/en/quiz/guess-the-constellation) | Guess-the-constellation quiz | Not daily; not tied to the real sky | **snippet** |

## Where Tonight's Sky still differs

Compared with the products above, these parts of [tonights-sky.md](tonights-sky.md) don't appear in any one competitor. "Not found" means not seen in this search, not proven absent.

1. **The daily puzzle is drawn from tonight's 9pm sky for the player's latitude band, in a web browser, without AR.** Not found in any web daily game.
2. **Three linked cards (anchor, neighbor, stretch) that teach hopping from one constellation to the next.** Other games have one mystery constellation a day. Constellationdle's "neighborhood" message is the nearest idea.
3. **Moon and planet bonus cards, where an empty slot is itself the lesson ("The Moon rises at 1am").** Not found.
4. **Seasonal atlas ("Leo arrives in about 3 weeks").** Almagest's planet-return reminder comes closest.
5. **Free, beginner-first, choosing from 15–20 chips.** Almagest is paid, and Star Hunter is for kids.

Already done elsewhere, so not a selling point on its own: direction and distance feedback on a miss (Constellationdle, Stellardle), spaced repetition (Almagest), share grids and streaks (Starline and others).

## Not verified

- **Stellardle's rules:** its landing page has no rules, and a search for "how to play" found nothing.
- **Whether Constellationdle, Stellardle, or Starsle use the player's real sky:** none of the pages say either way.
- **Starsle:** the forum page returned 403.
- **Not tried:** Android and iOS stores beyond these results, Reddit, and Product Hunt. A wider search could find more.
