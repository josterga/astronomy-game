"""Shared loaders and projection for the engine spike. Data: d3-celestial (BSD), in ./data."""
import json, math, os, re

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")


def _load(name):
    with open(os.path.join(DATA, name)) as f:
        return json.load(f)


def ra_deg(lon):
    """d3-celestial stores RA as longitude in -180..180 degrees."""
    return lon % 360


def load_stars():
    """{hip: (ra_deg, dec_deg, mag)} for every star down to mag 6."""
    out = {}
    for f in _load("stars.6.json")["features"]:
        lon, lat = f["geometry"]["coordinates"]
        out[int(f["id"])] = (ra_deg(lon), lat, f["properties"]["mag"])
    return out


def load_star_info():
    """{hip: {'name', 'c' (constellation), 'desig'}}."""
    return {int(k): v for k, v in _load("starnames.json").items()}


def load_lines():
    """{constellation id: [[(ra, dec), ...], ...]} stick figures."""
    out = {}
    for f in _load("constellations.lines.json")["features"]:
        out[f["id"]] = [[(ra_deg(lon), lat) for lon, lat in seg] for seg in f["geometry"]["coordinates"]]
    return out


def load_constellations():
    """{id: {'name', 'rank' (1 easy .. 3 obscure)}}."""
    out = {}
    for f in _load("constellations.json")["features"]:
        p = f["properties"]
        out.setdefault(f["id"], {"name": p["name"], "rank": int(p["rank"])})
    return out


def load_types():
    """{id: {'figure', 'type'}} from the curated labels in docs/constellation-types.md."""
    md = open(os.path.join(DATA, "..", "..", "..", "docs", "constellation-types.md")).read()
    rows = re.findall(r"^\| (\w{3}) \| ([^|]+) \| ([^|]+) \| (Animal|Person|Creature|Object) \|", md, re.M)
    return {r[0]: {"figure": r[2].strip(), "type": r[3]} for r in rows}


def fnv1a(text):
    """32-bit FNV-1a hash of a UTF-8 string: a tie-break that any language reproduces exactly."""
    h = 0x811C9DC5
    for b in text.encode("utf-8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return h


def sep_deg(ra1, dec1, ra2, dec2):
    r1, d1, r2, d2 = map(math.radians, (ra1, dec1, ra2, dec2))
    c = math.sin(d1) * math.sin(d2) + math.cos(d1) * math.cos(d2) * math.cos(r1 - r2)
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))


def center_of(points):
    """Mean direction of (ra, dec) points, as (ra, dec)."""
    x = y = z = 0.0
    for ra, dec in points:
        r, d = math.radians(ra), math.radians(dec)
        x += math.cos(d) * math.cos(r); y += math.cos(d) * math.sin(r); z += math.sin(d)
    return math.degrees(math.atan2(y, x)) % 360, math.degrees(math.atan2(z, math.hypot(x, y)))


def stereo(ra, dec, ra0, dec0):
    """Stereographic projection centred on (ra0, dec0); north up, east to the LEFT (sky view)."""
    r, d, r0, d0 = map(math.radians, (ra, dec, ra0, dec0))
    cosc = math.sin(d0) * math.sin(d) + math.cos(d0) * math.cos(d) * math.cos(r - r0)
    k = 2 / (1 + cosc)
    x = k * math.cos(d) * math.sin(r - r0)
    y = k * (math.cos(d0) * math.sin(d) - math.sin(d0) * math.cos(d) * math.cos(r - r0))
    return -math.degrees(x), math.degrees(y)
