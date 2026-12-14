"""Per-band audit of the constellation pool: how often each pool constellation is near a guide and picked.

Runs the puzzle generator from puzzles.py for every latitude band and counts, per constellation:
  peak    highest altitude its stick-figure centre ever reaches at that latitude (90 - |lat - dec|)
  near    nights it is a candidate around the chosen guide
  picked  nights it is one of the 3 picks
Usage: pool_bands.py OUT.json   (also prints a markdown table)
"""
import sys, os, json
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import puzzles as P
import sky

RARE = 10  # picks in 3 years below which a constellation counts as rare


def main(out_path):
    centre = {c: sky.center_of(pts) for c, pts in P.FIG.items()}
    rows = {}
    for lat in P.BANDS:
        nights = [x for x in P.run(lat) if x["anchor"]]
        near = Counter(c for x in nights for c in x["around"])
        picked = Counter(c for x in nights for c in x["pick"])
        for c in P.POOL:
            peak = 90 - abs(lat - centre[c][1]) if c in centre else None
            rows.setdefault(c, {"name": P.cons[c]["name"], "rank": P.cons[c]["rank"],
                                "dec": round(centre[c][1], 1) if c in centre else None, "bands": {}})
            rows[c]["bands"][lat] = {"peak": round(peak, 1) if peak is not None else None,
                                     "near": near[c], "picked": picked[c]}
        print(f"band {lat}: {len(nights)} nights with a puzzle", file=sys.stderr)

    json.dump({"rare_threshold": RARE, "years": P.YEARS, "constellations": rows},
              open(out_path, "w"), indent=1)

    head = "| Constellation | Rank | Dec | " + " | ".join(f"{b}°" for b in P.BANDS) + " |"
    print(head)
    print("|" + "---|" * (3 + len(P.BANDS)))
    for c, r in sorted(rows.items(), key=lambda kv: -kv[1]["dec"]):
        cells = []
        for b in P.BANDS:
            n = r["bands"][b]["picked"]
            mark = " ⛔" if n == 0 else (" ⚠" if n < RARE else "")
            cells.append(f"{n}{mark}")
        print(f"| {r['name']} ({c}) | {r['rank']} | {r['dec']:+.0f} | " + " | ".join(cells) + " |")
    print()
    for b in P.BANDS:
        used = sum(1 for r in rows.values() if r["bands"][b]["picked"] > 0)
        rare = sum(1 for r in rows.values() if 0 < r["bands"][b]["picked"] < RARE)
        print(f"{b}°: {used} of {len(rows)} used, {rare} rare (<{RARE} picks)")


if __name__ == "__main__":
    main(sys.argv[1])
