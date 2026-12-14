"""Write reference fixtures for the TypeScript engine port (src/engine/fixtures/).

picks.json: the guide star list and, for a few bands, every night's guide, picks, and name choices
over the schedule's 400 nights, from run() exactly as schedule.py uses it.
geometry.json: research/playtest/build.py's sky data (DATA_ONLY=1) for a few places and nights.
Usage: fixtures.py OUT_DIR
"""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import puzzles as P

BANDS = [60, 35, 0, -30, -55]
NIGHTS = 400
# latitude, longitude, date, UTC offset, place
PLACES = [
    (36.75, -119.77, "2026-12-15", -8, "Fresno"),
    (51.5, -0.13, "2026-12-20", 0, "London"),
    (-33.87, 151.21, "2027-01-15", 11, "Sydney"),
    (-0.18, -78.47, "2027-03-01", -5, "Quito"),
    (69.65, 18.96, "2027-02-10", 1, "Tromso"),
]
BUILD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "playtest", "build.py")


def main(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    bands = {}
    for band in BANDS:
        rows = []
        for x in P.run(band, P.SCHEDULE_START, NIGHTS):
            if not x["anchor"]:
                rows.append([x["date"], None])
                continue
            rows.append([x["date"], x["anchor"], x["around"], [[c, x["choices"][c]] for c in x["pick"]]])
        bands[str(band)] = rows
        print(f"{band}: {len(rows)} nights", file=sys.stderr)
    out = {
        "start": P.SCHEDULE_START.isoformat(),
        "nights": NIGHTS,
        "guideStars": [b[0] for b in P.BRIGHT],
        "bands": bands,
    }
    with open(os.path.join(out_dir, "picks.json"), "w") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)

    places = []
    for lat, lon, date, off, name in PLACES:
        run = subprocess.run([sys.executable, BUILD, str(lat), str(lon), date, str(off), name],
                             env={**os.environ, "DATA_ONLY": "1"}, capture_output=True, text=True, check=True)
        d = json.loads(run.stdout)
        tonight = P.night(int(round(lat / 5) * 5), P.dt.date.fromisoformat(date))
        places.append({
            "lat": lat, "lon": lon, "date": date, "guideId": tonight["anchor"], "picks": tonight["pick"],
            "guide": {k: d["guide"][k] for k in ("alt", "az", "where", "xy")},
            "cards": [{k: c[k] for k in ("id", "box", "lines", "stars", "skyLines", "skyCenter", "skyOwn", "alt", "az", "where")}
                      for c in d["B"]],
            "dome": d["dome"], "zoom": d["zoom"], "cardinals": d["cardinals"],
            "skyStars": d["skyStars"], "figureStars": d["figureStars"],
        })
        print(f"{name}: guide {tonight['name']}, picks {tonight['pick']}", file=sys.stderr)
    with open(os.path.join(out_dir, "geometry.json"), "w") as f:
        json.dump({"places": places}, f, separators=(",", ":"), ensure_ascii=False)


if __name__ == "__main__":
    main(sys.argv[1])
