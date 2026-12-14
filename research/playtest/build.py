"""Build a one-file HTML playtest of both puzzle variants for one night and place.

Usage: build.py [LAT LON YYYY-MM-DD UTC_OFFSET_HOURS PLACE]
Defaults: central California (Fresno), tonight, PST.
The guide and the three constellations come from the band's schedule (engine-spike/puzzles.py); the sky
is drawn for the exact place at 9pm local solar time, shown in the place's clock time.
Writes playtest-<date>.html (variants A, B, C) and demo-c-<date>.html (Variant C only) next to this script.
With DATA_ONLY=1 it prints the page data as JSON instead.
"""
import sys, os, math, json, random, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "engine-spike"))
import astronomy as A
import sky
import puzzles as P

args = sys.argv[1:]
LAT = float(args[0]) if args else 36.75
LON = float(args[1]) if args else -119.77
DATE = args[2] if len(args) > 2 else "2026-12-13"
UTC_OFF = float(args[3]) if len(args) > 3 else -8.0
PLACE = args[4] if len(args) > 4 else "California"

RADIUS, CONST_MIN_ALT, UP_MIN_ALT = 45.0, 15.0, 15.0
FIGURE_SHARE = 0.6
DOME = math.degrees(2.0)  # horizon radius of the dome (r = 2·tan(zenith angle / 2)), in degree units

y, m, d = map(int, DATE.split("-"))
BAND = int(round(LAT / 5) * 5)
local9 = dt.datetime(y, m, d, 21, 0) - dt.timedelta(hours=LON / 15)  # 9pm local solar time, in UT
CLOCK = (local9 + dt.timedelta(hours=UTC_OFF)).strftime("%-I:%M%p").lower()
T = A.Time.Make(local9.year, local9.month, local9.day, local9.hour, local9.minute, 0)
OBS = A.Observer(LAT, LON)
LST = (A.SiderealTime(T) * 15 + LON) % 360

stars, info, lines, cons = sky.load_stars(), sky.load_star_info(), sky.load_lines(), sky.load_constellations()

TYPES = sky.load_types()
FACTS = json.load(open(os.path.join(HERE, "facts-draft.json")))["facts"]
# Verified facts from content/facts.yaml (built by `npm run data`) take the place of the drafts.
VERIFIED = os.path.join(HERE, "..", "..", "src", "data", "generated", "facts.json")
if os.path.exists(VERIFIED):
    for c, slots in json.load(open(VERIFIED)).items():
        FACTS[c] = {slot: lines[0] for slot, lines in slots.items()}
POOL = [c for c, v in cons.items() if v["rank"] <= 2 and c in TYPES]
ZODIAC = {"Ari", "Tau", "Gem", "Cnc", "Leo", "Vir", "Lib", "Sco", "Sgr", "Cap", "Aqr", "Psc"}


def altaz(ra, dec):
    H, p, dd = map(math.radians, (LST - ra, LAT, dec))
    alt = math.asin(math.sin(p) * math.sin(dd) + math.cos(p) * math.cos(dd) * math.cos(H))
    az = math.atan2(-math.cos(dd) * math.sin(H), math.sin(dd) * math.cos(p) - math.cos(dd) * math.sin(p) * math.cos(H))
    return math.degrees(alt), math.degrees(az) % 360


def proj(alt, az, alt0, az0):
    """Stereographic, centred on (alt0, az0), zenith up; larger azimuth to the right."""
    a, z, a0, z0 = map(math.radians, (alt, az, alt0, az0))
    cosc = math.sin(a0) * math.sin(a) + math.cos(a0) * math.cos(a) * math.cos(z - z0)
    k = 2 / (1 + cosc)
    x = k * math.cos(a) * math.sin(z - z0)
    yy = k * (math.cos(a0) * math.sin(a) - math.sin(a0) * math.cos(a) * math.cos(z - z0))
    return round(math.degrees(x), 3), round(-math.degrees(yy), 3)  # SVG y points down


def dome(alt, az):
    """Whole sky as seen lying on your back: zenith in the centre, horizon on the rim,
    the guide's direction at the bottom and, facing it, its right-hand side on the right."""
    r = math.degrees(2 * math.tan(math.radians(90 - alt) / 2))
    t = math.radians(az - g_az)
    return round(r * math.sin(t), 3), round(r * math.cos(t), 3)


def sep(alt1, az1, alt2, az2):
    return sky.sep_deg(az1, alt1, az2, alt2)


COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"]


def where(alt, az):
    height = "high in the" if alt >= 55 else "halfway up in the" if alt >= 30 else "low in the"
    return f"{height} {COMPASS[int((az + 22.5) // 45) % 8]}"


def local_time(t):
    """Local clock time; 'tomorrow' once it is past 6am the next day."""
    u = t.Utc() + dt.timedelta(hours=UTC_OFF)
    text = u.strftime("%-I:%M%p").lower()
    if u.date() > dt.date(y, m, d) and u.hour >= 6:
        text += " tomorrow"
    return text


# --- figure stars per constellation ---
grid = {}
for hip, (ra, dec, mag) in stars.items():
    grid.setdefault((int(ra), int(dec + 90)), []).append(hip)


def star_at(ra, dec):
    """The nearest catalogued star within 0.05 degrees, or None."""
    best, best_sep = None, 0.05
    for dra in (-1, 0, 1):
        for ddec in (-1, 0, 1):
            for hip in grid.get(((int(ra) + dra) % 360, int(dec + 90) + ddec), []):
                s = stars[hip]
                d = sky.sep_deg(ra, dec, s[0], s[1])
                if d < best_sep:
                    best, best_sep = hip, d
    return best


FIG = {}
for c in POOL:
    pts = list({v for seg in lines[c] for v in seg})
    hips = {h for h in (star_at(ra, dec) for ra, dec in pts) if h}
    aa = [altaz(ra, dec) for ra, dec in pts]
    FIG[c] = {"pts": pts, "hips": hips, "altaz": aa}


def share_above(c, min_alt):
    aa = FIG[c]["altaz"]
    return sum(1 for a, _ in aa if a >= min_alt) / len(aa)


def centroid_altaz(c):
    ra, dec = sky.center_of(FIG[c]["pts"])
    return altaz(ra, dec)


UP = [c for c in POOL if share_above(c, UP_MIN_ALT) >= FIGURE_SHARE]

# Brightest catalogued star of each constellation (not only of its figure, which can borrow a
# neighbour's star); ties go to the lower HIP number.
BRIGHTEST = {}
for hip, (ra, dec, mag) in stars.items():
    c = info.get(hip, {}).get("c")
    if c in FIG and (c not in BRIGHTEST or (mag, hip) < (stars[BRIGHTEST[c]][2], BRIGHTEST[c])):
        BRIGHTEST[c] = hip

# --- bodies ---
PLANETS = [A.Body.Venus, A.Body.Mars, A.Body.Jupiter, A.Body.Saturn]
bodies, absent = [], []
for b in [A.Body.Moon] + PLANETS:
    j = A.Equator(b, T, OBS, False, True)
    ra, dec = j.ra * 15, j.dec
    alt, az = altaz(ra, dec)
    mag = -12.7 if b == A.Body.Moon else A.Illumination(b, T).mag
    con = A.Constellation(j.ra, j.dec)
    if alt >= 10 and mag <= 1.5:
        bodies.append({"name": b.name, "ra": ra, "dec": dec, "alt": alt, "az": az, "mag": mag, "con": con.symbol, "conName": con.name, "kind": "body"})
    else:
        if alt > 0:
            absent.append({"name": b.name, "low": where(alt, az)})
        else:
            r = A.SearchRiseSet(b, OBS, A.Direction.Rise, T, 2)
            absent.append({"name": b.name, "rises": local_time(r) if r else None})

TONIGHT = P.night(BAND, dt.date(y, m, d))
assert TONIGHT["anchor"], f"no puzzle for band {BAND} on {DATE}"
if TONIGHT["kind"] == "body":
    body = A.Body[TONIGHT["anchor"]]
    j = A.Equator(body, T, OBS, False, True)
    alt, az = altaz(j.ra * 15, j.dec)
    guide = {"name": body.name, "ra": j.ra * 15, "dec": j.dec, "alt": alt, "az": az, "mag": A.Illumination(body, T).mag, "kind": "body"}
else:
    hip = int(TONIGHT["anchor"].removeprefix("HIP "))
    ra, dec, mag = stars[hip]
    alt, az = altaz(ra, dec)
    guide = {"name": TONIGHT["name"], "ra": ra, "dec": dec, "alt": alt, "az": az, "mag": mag, "kind": "star"}
near = TONIGHT["around"]

rng = random.Random(DATE + PLACE)
easy = [c for c in near if cons[c]["rank"] == 1] or near
pick_a = rng.choice(easy)
pick_b = TONIGHT["pick"]

bonus = []
for b in bodies:
    if b["name"] == guide["name"] or sky.sep_deg(guide["ra"], guide["dec"], b["ra"], b["dec"]) > RADIUS:
        continue
    if b["name"] == "Moon":
        zod = ["Psc", "Ari", "Tau", "Gem", "Cnc", "Leo", "Vir", "Lib", "Sco", "Sgr", "Cap", "Aqr"]
        i = zod.index(b["con"]) if b["con"] in zod else 0
        choices = sorted({b["con"], zod[(i - 1) % 12], zod[(i + 1) % 12]})
        label = lambda c: f"{cons[c]['name']} ({TYPES[c]['figure'].lower()})" if c in TYPES else cons[c]["name"]
        bonus.append({"kind": "moon", "question": "Which constellation is the Moon in?", "choices": [label(c) for c in choices], "answer": label(b["con"])})
    else:
        others = [p.name for p in PLANETS if p.name != b["name"]]
        choices = sorted([b["name"]] + rng.sample(others, 2))
        bonus.append({"kind": "planet", "question": f"A bright 'star' in {b['conName']} that isn't on star charts. Which planet?", "choices": choices, "answer": b["name"]})

# --- geometry for the client ---
g_alt, g_az = guide["alt"], guide["az"]


def card(c):
    """Card drawing in tonight's orientation (zenith up), centred on the figure."""
    calt, caz = centroid_altaz(c)
    segs = [[proj(*altaz(ra, dec), calt, caz) for ra, dec in seg] for seg in lines[c]]
    xs = [p[0] for s in segs for p in s]; ys = [p[1] for s in segs for p in s]
    half = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 * 1.3 + 2
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    pts = []
    ra0, dec0 = sky.center_of(FIG[c]["pts"])
    for hip, (ra, dec, mag) in stars.items():
        if mag > 5.0 or sky.sep_deg(ra, dec, ra0, dec0) > half * 1.6 + 3:
            continue
        x, yy = proj(*altaz(ra, dec), calt, caz)
        if abs(x - cx) <= half and abs(yy - cy) <= half:
            pts.append([x, yy, mag, 1 if hip in FIG[c]["hips"] else 0])
    brightest = BRIGHTEST[c]
    bname = sky.star_label(brightest, info, cons)
    balt, baz = altaz(stars[brightest][0], stars[brightest][1])
    return {
        "id": c, "name": cons[c]["name"], "type": TYPES[c]["type"], "figure": TYPES[c]["figure"],
        "box": [round(cx - half, 2), round(cy - half, 2), round(2 * half, 2)],
        "lines": segs, "stars": pts,
        "skyLines": [[dome(*altaz(ra, dec)) for ra, dec in seg] for seg in lines[c]],
        "skyCenter": dome(calt, caz),
        "skyOwn": [[*dome(*altaz(stars[h][0], stars[h][1])), stars[h][2]] for h in FIG[c]["hips"]],
        "alt": round(calt, 2), "az": round(caz, 2), "where": where(calt, caz),
        "story": FACTS.get(c, {}).get("story"), "spot": FACTS.get(c, {}).get("spot"),
        "choices": [{"name": cons[x]["name"], "figure": TYPES[x]["figure"]} for x in TONIGHT["choices"].get(c, [])],
        "hints": {
            "brightest": f"Its brightest star is {bname}, {where(balt, baz)} tonight.",
            "count": f"{len(FIG[c]['hips'])} stars make up its figure.",
            "zodiac": "It's one of the 12 zodiac constellations." if c in ZODIAC else "It's not a zodiac constellation.",
            "shape": f"It's {'an' if TYPES[c]['type'] in ('Animal', 'Object') else 'a'} {TYPES[c]['type'].lower()}: the {TYPES[c]['figure'].lower()}.",
        },
    }


sky_stars = []
for hip, (ra, dec, mag) in stars.items():
    if mag > 4.5:
        continue
    alt, az = altaz(ra, dec)
    if alt >= 0:
        sky_stars.append([*dome(alt, az), mag])
figure_hips = {h for c, segs in lines.items() for seg in segs for h in [star_at(ra, dec) for ra, dec in seg] if h}
figure_stars = []
for h in figure_hips:
    alt, az = altaz(stars[h][0], stars[h][1])
    if alt >= 0:
        figure_stars.append([*dome(alt, az), stars[h][2]])
def zoom_box(reach=40.0, pad=0.06, include=()):
    """Square dome-coordinate box covering everything within `reach` degrees of the guide,
    widened if needed so every point in `include` fits."""
    pts = [dome(g_alt, g_az)] + list(include)
    a1 = math.radians(g_alt)
    dd = math.radians(reach)
    for bearing in range(0, 360, 5):
        b = math.radians(bearing)
        a2 = math.asin(math.sin(a1) * math.cos(dd) + math.cos(a1) * math.sin(dd) * math.cos(b))
        z2 = g_az + math.degrees(math.atan2(math.sin(b) * math.sin(dd) * math.cos(a1), math.cos(dd) - math.sin(a1) * math.sin(a2)))
        pts.append(dome(max(math.degrees(a2), 0.0), z2))
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    side = max(max(xs) - min(xs), max(ys) - min(ys)) * (1 + 2 * pad)
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    return [round(cx - side / 2, 2), round(cy - side / 2, 2), round(side, 2)]


cardinals = [[n, *dome(0, az)] for n, az in [("N", 0), ("NE", 45), ("E", 90), ("SE", 135), ("S", 180), ("SW", 225), ("W", 270), ("NW", 315)]]

data = {
    "place": PLACE, "lat": LAT, "lon": LON, "time": CLOCK,
    "night": f"{dt.date(y, m, d).strftime('%b %-d')}–{(dt.date(y, m, d) + dt.timedelta(days=1)).strftime('%-d')}",
    "band": f"{abs(BAND)}°{'N' if BAND >= 0 else 'S'}",
    "guide": {"name": guide["name"], "kind": guide["kind"], "where": where(g_alt, g_az), "mag": round(guide["mag"], 1),
              "alt": round(g_alt, 2), "az": round(g_az, 2), "xy": dome(g_alt, g_az)},
    "dome": round(DOME, 3), "skyStars": sky_stars, "figureStars": figure_stars, "zoom": zoom_box(float(os.environ.get("ZOOM_REACH", "40")), include=[p for c in pick_b for seg in lines[c] for p in (dome(*altaz(ra, dec)) for ra, dec in seg)]), "cardinals": cardinals,
    "A": card(pick_a),
    "B": [card(c) for c in pick_b],
    "up": [{"id": c, "name": cons[c]["name"], "type": TYPES[c]["type"], "figure": TYPES[c]["figure"], "alt": round(centroid_altaz(c)[0], 1), "az": round(centroid_altaz(c)[1], 1)} for c in sorted(UP, key=lambda c: cons[c]["name"])],
    "bonus": bonus, "absent": absent,
}
payload = json.dumps(data, separators=(",", ":"))
if os.environ.get("DATA_ONLY") == "1":
    print(payload)
    sys.exit()
for template, name in [("template.html", "playtest"), ("template-c.html", "demo-c")]:
    tpl = open(os.path.join(HERE, template)).read()
    out = os.path.join(HERE, f"{name}-{DATE}.html")
    open(out, "w").write(tpl.replace("/*DATA*/null", payload))
    print(out)
print(f"guide: {guide['name']} ({where(g_alt, g_az)}); near: {near}")
print(f"A: {pick_a}  B: {pick_b}  up tonight: {len(UP)}  bonus: {[b['kind'] for b in bonus]}  absent: {absent}")
