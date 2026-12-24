"""Purify's square logo, his choice of 2026-12-24 ("2 but bigger zoomed in map"): python logo.py <folder> <land-50m.json>

Purify's Cross over the world, its middle on Jerusalem; no circle, and no red dot. The world runs off the edges, and is drawn no larger than this, for
a larger one leaves America out of the picture. Needs logos.py, logos2.py, variants.py and draw.py beside it.
Land: Natural Earth, public domain (npm world-atlas 2.0.2).
"""
import sys
import draw as D, variants as V
from logos import cross
from logos2 import PAGE, flat
from shapely.ops import unary_union

if __name__ == "__main__":
    out, land = sys.argv[1:3]; c, middle, at = cross(1320); c = c.union(middle.buffer(.5)); w = flat(land, 1650, at, 35.235, loose=7, gap=9, least=420)
    w = unary_union([p for p in V.polygons(w) if p.area > (4000 if p.distance(PAGE.exterior) < 1 else 0)])  # no crumbs at the edge
    for look, ground, earth, ink in (("black", "#0b0b0c", "#3a3a40", D.WHITE), ("white", D.WHITE, "#d6d6db", "#0b0b0c")):
        body = "".join(f'<path fill="{f}" d="{D.d(g.simplify(.02))}"/>' for f, g in ((earth, w), (ink, c)))
        open(f"{out}/purify-square-{look}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1000 -1000 2000 2000" width="2000" height="2000"><rect x="-1000" y="-1000" width="2000" height="2000" fill="{ground}"/><g fill-rule="evenodd">{body}</g></svg>')
