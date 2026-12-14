"""Render constellation cards in three star styles, with and without lines, as contact sheets.

Styles:
  own    - only the stars on the stick figure
  mixed  - stick-figure stars plus background stars down to MIXED_MAG
  field  - every star down to FIELD_MAG in the frame
Usage: render.py OUTDIR [CON ...]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import sky

MIXED_MAG, FIELD_MAG = 4.0, 5.0
DEFAULT = ["Ori", "UMa", "Cas", "Sco", "Cyg", "Leo", "Gem", "Tau", "Cru", "Peg", "Lyr", "Boo"]

stars, info, lines, cons = sky.load_stars(), sky.load_star_info(), sky.load_lines(), sky.load_constellations()


def size(mag):
    return max(1.0, (6.5 - mag) ** 2.2)


def figure_stars(cid):
    verts = [v for seg in lines[cid] for v in seg]
    hips = set()
    for ra, dec in verts:
        for hip, (sra, sdec, m) in stars.items():
            if abs(sdec - dec) < 0.06 and sky.sep_deg(ra, dec, sra, sdec) < 0.05:
                hips.add(hip)
                break
    return verts, hips


def draw(ax, cid, style, with_lines):
    verts, own = figure_stars(cid)
    ra0, dec0 = sky.center_of(verts)
    pts = [sky.stereo(ra, dec, ra0, dec0) for ra, dec in verts]
    xs, ys = zip(*pts)
    half = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 * 1.25 + 2
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    radius = half * 1.5 + 5
    for hip, (ra, dec, mag) in stars.items():
        if sky.sep_deg(ra, dec, ra0, dec0) > radius:
            continue
        is_own = hip in own
        if style == "own" and not is_own:
            continue
        if style == "mixed" and not is_own and mag > MIXED_MAG:
            continue
        if style == "field" and mag > FIELD_MAG:
            continue
        x, y = sky.stereo(ra, dec, ra0, dec0)
        ax.scatter(x, y, s=size(mag), c="white", linewidths=0, zorder=3)
    if with_lines:
        for seg in lines[cid]:
            p = [sky.stereo(ra, dec, ra0, dec0) for ra, dec in seg]
            ax.plot(*zip(*p), color="#5b8cff", lw=0.9, alpha=0.8, zorder=2)
    ax.set_xlim(cx - half, cx + half)
    ax.set_ylim(cy - half, cy + half)
    ax.set_aspect("equal")
    ax.set_facecolor("#05070f")
    ax.set_xticks([]); ax.set_yticks([])
    ax.set_title(f"{cons[cid]['name']} · {style}{' + lines' if with_lines else ''}", color="white", fontsize=8)


def sheet(out, cids):
    combos = [("own", False), ("mixed", False), ("field", False), ("mixed", True)]
    fig, axes = plt.subplots(len(cids), len(combos), figsize=(3 * len(combos), 3 * len(cids)), squeeze=False)
    fig.patch.set_facecolor("#05070f")
    for r, cid in enumerate(cids):
        for c, (style, wl) in enumerate(combos):
            draw(axes[r][c], cid, style, wl)
    fig.tight_layout()
    fig.savefig(out, dpi=90, facecolor=fig.get_facecolor())
    plt.close(fig)


if __name__ == "__main__":
    outdir = sys.argv[1]
    os.makedirs(outdir, exist_ok=True)
    cids = sys.argv[2:] or DEFAULT
    for i in range(0, len(cids), 4):
        path = os.path.join(outdir, f"cards_{i // 4 + 1}.png")
        sheet(path, cids[i:i + 4])
        print(path)
