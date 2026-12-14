"""Write the nightly puzzle schedule for every 5-degree latitude band, one JSON file per band.

Each file lists, per night, the guide and the three constellations in play order with their
4 name chips. Bands are labelled like the share text: 35N, 0N, 30S.
Usage: schedule.py OUT_DIR [START YYYY-MM-DD] [NIGHTS]
Defaults: START is puzzles.SCHEDULE_START, NIGHTS is 400.
"""
import sys, os, json, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import puzzles as P

BANDS = range(-90, 91, 5)


def label(band):
    return f"{abs(band)}{'S' if band < 0 else 'N'}"


def main(out_dir, start, nights):
    os.makedirs(out_dir, exist_ok=True)
    for band in BANDS:
        rows = []
        for x in P.run(band, start, nights):
            if not x["anchor"]:
                rows.append({"date": x["date"], "guide": None})
                continue
            rows.append({"date": x["date"], "guide": x["anchor"], "name": x["name"], "kind": x["kind"],
                         "picks": [{"id": c, "choices": x["choices"][c]} for c in x["pick"]]})
        path = os.path.join(out_dir, f"{label(band)}.json")
        json.dump({"band": label(band), "start": start.isoformat(), "nights": rows},
                  open(path, "w"), separators=(",", ":"))
        empty = sum(1 for r in rows if not r["guide"])
        print(f"{label(band)}: {len(rows)} nights, {empty} without a puzzle", file=sys.stderr)


if __name__ == "__main__":
    args = sys.argv[1:]
    start = dt.date.fromisoformat(args[1]) if len(args) > 1 else P.SCHEDULE_START
    nights = int(args[2]) if len(args) > 2 else 400
    main(args[0], start, nights)
