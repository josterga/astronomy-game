"""Check that every stick-figure vertex sits on a catalogued star, and on a star of that constellation."""
import sys
from collections import defaultdict
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import sky

TOL = 0.05  # degrees

stars, info, lines, cons = sky.load_stars(), sky.load_star_info(), sky.load_lines(), sky.load_constellations()

# coarse spatial index: 1-degree cells
grid = defaultdict(list)
for hip, (ra, dec, mag) in stars.items():
    grid[(int(ra), int(dec + 90))].append(hip)


def nearest(ra, dec):
    best, bd = None, 99
    for dra in (-1, 0, 1):
        for ddec in (-1, 0, 1):
            for hip in grid.get(((int(ra) + dra) % 360, int(dec + 90) + ddec), []):
                s = stars[hip]
                d = sky.sep_deg(ra, dec, s[0], s[1])
                if d < bd:
                    best, bd = hip, d
    return best, bd


tot = matched = foreign = 0
unmatched, foreign_list = [], defaultdict(list)
per_con = {}
for cid, segs in lines.items():
    verts = {v for seg in segs for v in seg}
    hips = set()
    for ra, dec in verts:
        tot += 1
        hip, d = nearest(ra, dec)
        if d <= TOL:
            matched += 1
            hips.add(hip)
            c = info.get(hip, {}).get("c")
            if c and c != cid:
                foreign += 1
                foreign_list[cid].append(f"{info[hip].get('name') or info[hip].get('desig')}({c})")
        else:
            unmatched.append((cid, round(ra, 3), round(dec, 3), round(d, 3)))
    per_con[cid] = len(hips)

print(f"constellations with lines: {len(lines)}  (metadata entries: {len(cons)})")
print(f"line vertices: {tot}; on a catalogued star within {TOL}°: {matched} ({matched * 100 / tot:.1f}%)")
print(f"unmatched vertices: {len(unmatched)}", unmatched[:20])
print(f"vertices on a star assigned to a different constellation: {foreign}")
for cid, l in sorted(foreign_list.items()):
    print(f"  {cid}: {', '.join(l)}")
print("stars per stick figure (rank 1):", {c: per_con[c] for c in sorted(per_con) if cons.get(c, {}).get('rank') == 1})
