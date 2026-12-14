"""Write reference fixtures for the TypeScript engine port (src/engine/fixtures/).

picks.json: the guide star list and, for a few bands, every night's guide, picks, and name choices
over the schedule's 400 nights, from run() exactly as schedule.py uses it.
Usage: fixtures.py OUT_DIR
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import puzzles as P

BANDS = [60, 35, 0, -30, -55]
NIGHTS = 400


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


if __name__ == "__main__":
    main(sys.argv[1])
