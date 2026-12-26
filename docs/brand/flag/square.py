"""The globe flag as a square, for a profile picture: python square.py <folder> <land-110m.json>  (needs variants.py and draw.py beside it)

An app cuts a profile picture to a circle and shows it as small as 40 pixels. So the Name comes in from the corners and stands
round the shield, as on the seal of the altar bread; the Cross is larger, the lines thicker, the lands quieter; the stars, which
would be specks, are left to the flag.
"""
import sys
import draw as D, variants as V
from shapely import affinity as A
from shapely.geometry import Point
from shapely.ops import unary_union


def mark(land, R=868, k=1.93):
    """The world's own circle, unmoved: with the shield at its middle, the coal lies on Jerusalem by itself."""
    jy = V.round_map(0, V.JERUSALEM[1], R)[1]; b = V.HOLD.bounds; cy = D.COAL.centroid.y; lift = -jy - k * ((b[1] + b[3]) / 2 - cy)  # what is left between the two
    disc = lambda r: Point(0, 0).buffer(r, 256); put = lambda g: A.translate(A.scale(g, k, k, origin=(0, cy)), 0, jy - cy + lift)
    earth = A.translate(V.lands(land, R), 0, lift).intersection(disc(R - 3)); hold, rim, cross, coal = put(V.HOLD), put(V.RIM), put(D.CROSS), put(D.COAL); inner = hold.buffer(-20 * k, join_style=2); edge = hold.buffer(16, join_style=1); glass = inner.buffer(-16, join_style=2)
    far = unary_union([p for p in V.polygons(earth.difference(edge)) if p.area > (6000 if p.distance(edge) < 1 else 60)])
    crumbs = [p for p in V.polygons(far.difference(far.buffer(-7).buffer(7.5))) if p.distance(edge) < 1 and p.area < 600]; far = far.difference(unary_union(crumbs).buffer(.4))
    near = unary_union([p for p in V.polygons(earth.intersection(glass).difference(cross.buffer(.5))) if p.area > (420 if min(p.distance(cross), p.distance(glass.exterior)) < 2 else 90)])
    white = [rim, disc(R + 44).difference(disc(R + 18))]
    for pair, side, y in (("IC", -1, -236), ("XC", 1, -236), ("NI", -1, 236), ("KA", 1, 236)):  # each column holds one outer edge
        g = A.scale(D.name(pair, 0, 0), 1.26, 1.26, origin=(0, 0)); c = g.bounds; white.append(A.translate(g, -704 - c[0] if side < 0 else 752 - c[2], y - (c[1] + c[3]) / 2))
    return dict(sea=disc(R), far=far, inner=inner, glass=glass, near=near, white=unary_union(white), cross=cross.difference(coal), coal=coal)


def save(path, g, look):
    ground, sea, far, shield, near, ink = V.GLOBES[look]; far, near = {"black": ("#414147", "#2b2b30"), "white": ("#cfcfd4", "#36363b")}[look]
    layers = [(sea, g["sea"]), (far, g["far"]), (D.WHITE if ground == D.WHITE else shield, g["inner"]), (shield, g["glass"]), (near, g["near"]), (ink, g["white"]), (D.WHITE, g["cross"]), (D.RED, g["coal"])]
    body = "".join(f'<path fill="{c}" d="{D.d(s.simplify(.02))}"/>' for c, s in layers)
    open(path, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1000 -1000 2000 2000" width="2000" height="2000"><rect x="-1000" y="-1000" width="2000" height="2000" fill="{ground}"/><g fill-rule="evenodd">{body}</g></svg>')


if __name__ == "__main__":
    out, land = sys.argv[1:3]
    g = mark(land)
    for look in ("black", "white"): save(f"{out}/square-{look}.svg", g, look)
