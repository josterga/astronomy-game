"""Generate one puzzle per night for several years and latitude bands, then measure variety.

Puzzle = guide (bright planet or bright star) + 3 constellations around it + bonus bodies near it.
Guides are identified by ID: the planet's name, or 'HIP <number>' for a star.
Each band's puzzle is computed at 9pm local solar time at longitude 0 (21:00 UT). At 9pm local
solar time the stars and planets stand within about 1 degree of the same place at every longitude,
so the puzzle holds for the whole band. Ties are broken with sky.fnv1a, so other implementations
can reproduce the picks exactly.
Usage: puzzles.py OUT.json
"""
import sys, os, math, json, datetime as dt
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
SCHEDULE_START = dt.date(2026, 12, 1)  # first night of the schedule that build.py and schedule.py replay from

cons = sky.load_constellations()
POOL = sorted(c for c, v in cons.items() if v["rank"] <= 2)
TYPES = sky.load_types()
LINES = sky.load_lines()
FIG = {c: sorted({v for seg in LINES[c] for v in seg}) for c in POOL if c in LINES}
CENTRE = {c: sky.center_of(pts) for c, pts in FIG.items()}
DOUBLE_SEP = 1 / 60  # a guide star this close (1 arcminute) to a brighter one is the same point to the eye
stars, info = sky.load_stars(), sky.load_star_info()
_bright = sorted(((m, h, ra, dec) for h, (ra, dec, m) in stars.items() if m <= STAR_ANCHOR_MAX_MAG))
# Guide stars by ID ('HIP 71683'), dropping the fainter star of a close pair (Toliman beside Rigil Kentaurus).
BRIGHT = [(sky.star_id(h), ra, dec, m) for i, (m, h, ra, dec) in enumerate(_bright)
          if not any(sky.sep_deg(ra, dec, ra2, dec2) <= DOUBLE_SEP for _, _, ra2, dec2 in _bright[:i])]
GUIDE_NAMES = {sky.star_id(h): sky.star_label(h, info, cons) for _, h, _, _ in _bright}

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


def up_tonight(lst, lat):
    """Pool constellations with at least FIGURE_SHARE of their stick-figure points above CONST_MIN_ALT."""
    return [c for c, pts in FIG.items()
            if sum(1 for ra, dec in pts if alt_of(ra, dec, lst, lat) >= CONST_MIN_ALT) >= FIGURE_SHARE * len(pts)]


def name_choices(c, up, tag):
    """The answer plus 3 others of its type: first from tonight's sky, then from the rest of the pool."""
    same = [x for x in POOL if x != c and TYPES[x]["type"] == TYPES[c]["type"]]
    order = lambda x: (x not in up, sky.fnv1a(f"{tag}:{c}:{x}"))
    return sorted([c] + sorted(same, key=order)[:3])


def bodies_up(t, obs, lst, lat):
    """Guide candidates: bright planets and bright stars. The Moon moves too fast along a band to be one."""
    out = []
    for b in PLANETS:
        eq = A.Equator(b, t, obs, True, True)
        alt = A.Horizon(t, obs, eq.ra, eq.dec, A.Refraction.Normal).altitude
        mag = A.Illumination(b, t).mag
        if alt >= ANCHOR_MIN_ALT and mag <= PLANET_MAX_MAG:
            j = A.Equator(b, t, obs, False, True)
            out.append((b.name, j.ra * 15, j.dec, mag, "body"))
    for name, ra, dec, mag in BRIGHT:
        if alt_of(ra, dec, lst, lat) >= STAR_ANCHOR_MIN_ALT:
            out.append((name, ra, dec, mag, "star"))
    return out


def run(lat, start=None, days=None):
    """One puzzle per night for `days` nights from `start` (default: every night of YEARS)."""
    start = start or dt.date(YEARS[0], 1, 1)
    days = days if days is not None else (dt.date(YEARS[-1] + 1, 1, 1) - start).days
    obs = A.Observer(lat, 0.0)
    last_anchor, last_con = {}, {}
    recent = deque(maxlen=EXCLUDE_NIGHTS)
    nights = []
    n = 0
    t0 = A.Time.Make(start.year, start.month, start.day, 21, 0, 0)
    for d in range(days):
        date = (start + dt.timedelta(days=d)).isoformat()
        t = t0.AddDays(d)
        lst = (A.SiderealTime(t) * 15) % 360
        cands = bodies_up(t, obs, lst, lat)
        # least recently used guide first, then the brightest, then by ID
        cands.sort(key=lambda c: (-(n - last_anchor.get(c[0], -10 ** 6)), c[3], c[0]))
        # prefer guides that actually have >= 3 constellations around them
        anchor, pool = None, []
        for c in cands:
            pool = around(c[1], c[2], lst, lat)
            if len(pool) >= PICKS:
                anchor = c
                break
        if anchor is None:
            nights.append({"n": n, "date": date, "anchor": None})
            recent.append([])
            n += 1
            continue
        last_anchor[anchor[0]] = n
        tag = f"{lat}:{date}"
        banned = {c for day in recent for c in day}
        fresh = [c for c in pool if c not in banned]
        if len(fresh) < PICKS:
            fresh = [c for c in pool if c not in (recent[-1] if recent else [])]
        if len(fresh) < PICKS:
            fresh = pool
        fresh.sort(key=lambda c: (last_con.get(c, -10 ** 6), sky.fnv1a(f"{tag}:{c}")))
        # played highest in the sky first
        pick = sorted(fresh[:PICKS], key=lambda c: (-alt_of(*CENTRE[c], lst, lat), c))
        up = set(up_tonight(lst, lat))
        for c in pick:
            last_con[c] = n
        bonus = [c[0] for c in cands if c[4] == "body" and c[0] != anchor[0]
                 and sky.sep_deg(anchor[1], anchor[2], c[1], c[2]) <= RADIUS]
        nights.append({"n": n, "date": date, "anchor": anchor[0], "name": GUIDE_NAMES.get(anchor[0], anchor[0]), "kind": anchor[4],
                       "pool": len(pool), "around": pool, "pick": pick, "bonus": bonus,
                       "choices": {c: name_choices(c, up, tag) for c in pick}})
        recent.append(pick)
        n += 1
    return nights


def night(lat, date):
    """The puzzle for one band and night, replayed from SCHEDULE_START."""
    days = (date - SCHEDULE_START).days + 1
    assert days > 0, f"{date} is before the schedule starts ({SCHEDULE_START})"
    return run(lat, SCHEDULE_START, days)[-1]


def stats(nights):
    ok = [x for x in nights if x["anchor"]]
    total = len(nights)
    puzzles = [(x["anchor"], tuple(sorted(x["pick"]))) for x in ok]
    sets = [tuple(sorted(x["pick"])) for x in ok]
    same_set_7 = same_puzzle_30 = 0
    hist = deque()
    for i, x in enumerate(nights):
        if not x["anchor"]:
            continue
        s = tuple(sorted(x["pick"]))
        p = (x["anchor"], s)
        prev7 = [tuple(sorted(y["pick"])) for y in nights[max(0, i - 7):i] if y["anchor"]]
        prev30 = [(y["anchor"], tuple(sorted(y["pick"]))) for y in nights[max(0, i - 30):i] if y["anchor"]]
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
