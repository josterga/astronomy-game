"""Shared loaders and projection for the engine spike. Data: d3-celestial (BSD), in ./data."""
import json, math, os, re

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")


def _load(name):
    with open(os.path.join(DATA, name)) as f:
        return json.load(f)


def ra_deg(lon):
    """d3-celestial stores RA as longitude in -180..180 degrees."""
    return lon % 360


# Mira (omicron Ceti) is missing from stars.6.json. It is variable (about 2 to 10); 3.5 is a typical
# brightness near maximum, and its position is the IAU catalog's.
MIRA_HIP, MIRA = 10826, (34.836617, -2.977640, 3.5)

# d3-celestial labels that differ from the IAU's.
CONSTELLATION_FIXES = {
    "CrA": {"name": "Corona Australis", "gen": "Coronae Australis"},
    "Cru": {"gen": "Crucis"},
    "Ser": {"name": "Serpens"},
}


def load_stars():
    """{hip: (ra_deg, dec_deg, mag)} for every star down to mag 6, plus Mira."""
    out = {}
    for f in _load("stars.6.json")["features"]:
        lon, lat = f["geometry"]["coordinates"]
        out[int(f["id"])] = (ra_deg(lon), lat, f["properties"]["mag"])
    out.setdefault(MIRA_HIP, MIRA)
    return out


def load_iau_names():
    """{hip: name} from the IAU Catalog of Star Names (WGSN), IAU-CSN.txt."""
    out = {}
    with open(os.path.join(DATA, "IAU-CSN.txt"), encoding="utf-8") as f:
        for line in f:
            if not line.strip() or line[0] in "#$":
                continue
            hip = line.replace("*", " ").split()[-5]
            if hip != "_":
                out[int(hip)] = line[18:36].strip()
    return out


def load_star_info():
    """{hip: {'name' (IAU name or ''), 'c' (constellation), 'desig' (Bayer or Flamsteed)}}."""
    iau = load_iau_names()
    out = {}
    for k, v in _load("starnames.json").items():
        hip = int(k)
        out[hip] = {**v, "name": iau.get(hip, ""), "desig": v.get("desig", "").replace("undefined", "υ")}
    return out


def star_label(hip, info, cons):
    """IAU name, else designation plus the constellation's genitive (e.g. 'β Monocerotis')."""
    i = info.get(hip, {})
    if i.get("name"):
        return i["name"]
    gen = cons.get(i.get("c"), {}).get("gen")
    return f"{i['desig']} {gen}" if i.get("desig") and gen else f"HIP {hip}"


def star_id(hip):
    """Portable ID of a star guide: 'HIP 32349'."""
    return f"HIP {hip}"


def load_lines():
    """{constellation id: [[(ra, dec), ...], ...]} stick figures. Serpens's two halves are joined."""
    out = {}
    for f in _load("constellations.lines.json")["features"]:
        out.setdefault(f["id"], []).extend([[(ra_deg(lon), lat) for lon, lat in seg] for seg in f["geometry"]["coordinates"]])
    return out


def load_constellations():
    """{id: {'name', 'gen' (Latin genitive), 'rank' (1 easy .. 3 obscure)}}."""
    out = {}
    for f in _load("constellations.json")["features"]:
        p = f["properties"]
        out.setdefault(f["id"], {"name": p["name"], "gen": p["gen"], "rank": int(p["rank"]),
                                 **CONSTELLATION_FIXES.get(f["id"], {})})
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
