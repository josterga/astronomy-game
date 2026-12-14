"""Generate one puzzle per night for several years and latitude bands, then measure variety.

Puzzle = anchor (Moon, bright planet, or bright star) + 3 constellations around it + bonus bodies near it.
Usage: puzzles.py OUT.json
"""
import sys, os, math, json, random
from collections import Counter, defaultdict, deque
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import astronomy as A
import sky

YEARS = [2027, 2028, 2029]
BANDS = [55, 45, 35, 25, 0, -30]
RADIUS = 45.0
CONST_MIN_ALT = float(os.environ.get("MIN_ALT", "15"))
ANCHOR_MIN_ALT, STAR_ANCHOR_MIN_ALT = 10.0, 20.0
MIN_AREA = 20.0
EXCLUDE_NIGHTS = int(os.environ.get("EXCLUDE_NIGHTS", "1"))
FIGURE_MODE = os.environ.get("FIGURE_MODE", "1") == "1"
PICKS = int(os.environ.get("PICKS", "3"))
FIGURE_SHARE = 0.6  # share of stick-figure points within RADIUS and above CONST_MIN_ALT
PLANET_MAX_MAG = 1.5
STAR_ANCHOR_MAX_MAG = float(os.environ.get("GUIDE_MAG", "2.0"))
PLANETS = [A.Body.Venus, A.Body.Mars, A.Body.Jupiter, A.Body.Saturn]

cons = sky.load_constellations()
POOL = {c for c, v in cons.items() if v["rank"] <= 2}
LINES = sky.load_lines()
FIG = {c: list({v for seg in LINES[c] for v in seg}) for c in POOL if c in LINES}
stars, info = sky.load_stars(), sky.load_star_info()
BRIGHT = [(info.get(h, {}).get("name") or str(h), ra, dec, m)
          for h, (ra, dec, m) in stars.items() if m <= STAR_ANCHOR_MAX_MAG]

# 2-degree grid labelled with IAU constellation boundaries
step = 2.0
dd, rr = np.meshgrid(np.radians(np.arange(-89, 90, step)), np.radians(np.arange(0, 360, step)))
G_ra, G_dec = rr.ravel(), dd.ravel()
G_area = step ** 2 * np.cos(G_dec)
G_con = np.array([A.Constellation(math.degrees(r) / 15, math.degrees(d)).symbol for r, d in zip(G_ra, G_dec)])
G_pool = np.isin(G_con, list(POOL))


def alt_of(ra_deg, dec_deg, lst_deg, lat):
    H = math.radians(lst_deg - ra_deg)
    p, d = math.radians(lat), math.radians(dec_deg)
    return math.degrees(math.asin(math.sin(p) * math.sin(d) + math.cos(p) * math.cos(d) * math.cos(H)))


def around(ra, dec, lst, lat):
    if FIGURE_MODE:
        out = []
        for c, pts in FIG.items():
            ok = sum(1 for pra, pdec in pts if sky.sep_deg(ra, dec, pra, pdec) <= RADIUS and alt_of(pra, pdec, lst, lat) >= CONST_MIN_ALT)
            if ok >= FIGURE_SHARE * len(pts):
                out.append(c)
        return sorted(out)
    ra0, dec0 = math.radians(ra), math.radians(dec)
    sep = np.degrees(np.arccos(np.clip(np.sin(G_dec) * math.sin(dec0) + np.cos(G_dec) * math.cos(dec0) * np.cos(G_ra - ra0), -1, 1)))
    H = math.radians(lst) - G_ra
    p = math.radians(lat)
    alt = np.degrees(np.arcsin(np.sin(p) * np.sin(G_dec) + np.cos(p) * np.cos(G_dec) * np.cos(H)))
    m = (sep <= RADIUS) & (alt >= CONST_MIN_ALT) & G_pool
    area = defaultdict(float)
    for c, a in zip(G_con[m], G_area[m]):
        area[c] += a
    return sorted(c for c, a in area.items() if a >= MIN_AREA)


def bodies_up(t, obs, lst, lat):
    out = []
    for b in [A.Body.Moon] + PLANETS:
        eq = A.Equator(b, t, obs, True, True)
        alt = A.Horizon(t, obs, eq.ra, eq.dec, A.Refraction.Normal).altitude
        mag = -12.7 if b == A.Body.Moon else A.Illumination(b, t).mag
        if alt >= ANCHOR_MIN_ALT and mag <= PLANET_MAX_MAG:
            j = A.Equator(b, t, obs, False, True)
            out.append((b.name, j.ra * 15, j.dec, mag, "body"))
    for name, ra, dec, mag in BRIGHT:
        if alt_of(ra, dec, lst, lat) >= STAR_ANCHOR_MIN_ALT:
            out.append((name, ra, dec, mag, "star"))
    return out


def run(lat):
    obs = A.Observer(lat, 0.0)
    last_anchor, last_con = {}, {}
    recent = deque(maxlen=EXCLUDE_NIGHTS)
    nights = []
    n = 0
    for year in YEARS:
        t0 = A.Time.Make(year, 1, 1, 21, 0, 0)
        days = 366 if year % 4 == 0 else 365
        for d in range(days):
            t = t0.AddDays(d)
            lst = (A.SiderealTime(t) * 15) % 360
            cands = bodies_up(t, obs, lst, lat)
            # Moon always eligible (it moves); others: least recently used anchor wins, then brightness
            def key(c):
                if c[0] == "Moon":
                    return (0, 0)
                return (1, -(n - last_anchor.get(c[0], -10 ** 6)), c[3])
            # prefer anchors that actually have >= 3 constellations around them
            cands.sort(key=key)
            anchor, pool = None, []
            for c in cands:
                pool = around(c[1], c[2], lst, lat)
                if len(pool) >= PICKS:
                    anchor = c
                    break
            if anchor is None:
                nights.append({"n": n, "date": f"{year}-{d}", "anchor": None})
                recent.append([])
                n += 1
                continue
            last_anchor[anchor[0]] = n
            rng = random.Random(f"{lat}:{year}:{d}")
            banned = {c for day in recent for c in day}
            fresh = [c for c in pool if c not in banned]
            if len(fresh) < PICKS:
                fresh = [c for c in pool if c not in (recent[-1] if recent else [])]
            if len(fresh) < PICKS:
                fresh = pool
            fresh.sort(key=lambda c: (last_con.get(c, -10 ** 6), rng.random()))
            pick = sorted(fresh[:PICKS])
            for c in pick:
                last_con[c] = n
            bonus = [c[0] for c in cands if c[4] == "body" and c[0] != anchor[0]
                     and sky.sep_deg(anchor[1], anchor[2], c[1], c[2]) <= RADIUS]
            nights.append({"n": n, "date": f"{year}-{d}", "anchor": anchor[0], "kind": anchor[4],
                           "pool": len(pool), "around": pool, "pick": pick, "bonus": bonus})
            recent.append(pick)
            n += 1
    return nights


def stats(nights):
    ok = [x for x in nights if x["anchor"]]
    total = len(nights)
    puzzles = [(x["anchor"], tuple(x["pick"])) for x in ok]
    sets = [tuple(x["pick"]) for x in ok]
    same_set_7 = same_puzzle_30 = 0
    hist = deque()
    for i, x in enumerate(nights):
        if not x["anchor"]:
            continue
        s, p = tuple(x["pick"]), (x["anchor"], tuple(x["pick"]))
        prev7 = [tuple(y["pick"]) for y in nights[max(0, i - 7):i] if y["anchor"]]
        prev30 = [(y["anchor"], tuple(y["pick"])) for y in nights[max(0, i - 30):i] if y["anchor"]]
        same_set_7 += s in prev7
        same_puzzle_30 += p in prev30
    overlap_y = [len(set(a["pick"]) & set(b["pick"])) for a, b in zip(nights, nights[1:]) if a["anchor"] and b["anchor"]]
    freq = Counter(c for x in ok for c in x["pick"])
    windows = [len({c for x in nights[i:i + 7] if x["anchor"] for c in x["pick"]}) for i in range(0, total - 7)]
    return {
        "nights": total,
        "no_puzzle": total - len(ok),
        "anchor_kind": dict(Counter(x["kind"] for x in ok)),
        "top_anchors": Counter(x["anchor"] for x in ok).most_common(8),
        "distinct_puzzles": len(set(puzzles)),
        "distinct_sets": len(set(sets)),
        "same_set_as_one_of_last_7": same_set_7,
        "same_puzzle_as_one_of_last_30": same_puzzle_30,
        "share_with_yesterday": dict(Counter(overlap_y)),
        "constellations_used": len(freq),
        "pool_size": len(POOL),
        "most_used": freq.most_common(5),
        "least_used": freq.most_common()[-5:],
        "min_distinct_in_7_nights": min(windows),
        "median_distinct_in_7_nights": float(np.median(windows)),
        "median_pool_around_anchor": float(np.median([x["pool"] for x in ok])),
        "nights_with_bonus": sum(1 for x in ok if x["bonus"]),
    }


if __name__ == "__main__":
    result = {}
    for lat in BANDS:
        nights = run(lat)
        s = stats(nights)
        result[lat] = {"stats": s, "sample": nights[:14]}
        print(f"\n=== {lat}°")
        for k, v in s.items():
            print(f"  {k}: {v}")
    json.dump(result, open(sys.argv[1], "w"), indent=1, default=str)
