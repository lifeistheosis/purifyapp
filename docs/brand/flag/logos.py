"""Four simpler square logos: python logos.py <folder> <land-110m.json>"""
import sys
import draw as D, variants as V
from shapely import affinity as A
from shapely.geometry import Point
from shapely.ops import unary_union
CY = D.COAL.centroid.y; disc = lambda r: Point(0, 0).buffer(r, 256); ring = lambda r, w: disc(r).difference(disc(r - w)); BLACK, SEA, LAND = "#0b0b0c", "#1d1d20", "#4a4a50"


def save(path, layers):
    body = "".join(f'<path fill="{c}" d="{D.d(g.simplify(.02))}"/>' for c, g in layers)
    open(path, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1000 -1000 2000 2000" width="2000" height="2000"><rect x="-1000" y="-1000" width="2000" height="2000" fill="{BLACK}"/><g fill-rule="evenodd">{body}</g></svg>')


def cross(height, mid=0):
    """The Cross and its coal at this height, its middle at y = mid."""
    b = D.CROSS.bounds; k = height / (b[3] - b[1]); put = lambda g: A.translate(A.scale(g, k, k, origin=(0, 0)), 0, mid - k * (b[1] + b[3]) / 2); c = put(D.COAL)
    return put(D.CROSS).difference(c), c, c.centroid.y


if __name__ == "__main__":
    out, land = sys.argv[1:3]
    # A. the flag's own middle: the world, the stars over it, the shield
    g = V.world(land); fit = lambda s: A.scale(s.intersection(Point(0, 0).buffer(1085, 256)), .9, .9, origin=(0, 0))
    save(f"{out}/logo-a.svg", [(SEA, fit(g["sea"])), (LAND, fit(g["far"])), (BLACK, fit(g["inner"])), ("#2f2f34", fit(g["near"])), (D.WHITE, fit(g["eight"])), (D.WHITE, fit(g["cross"])), (D.RED, fit(g["coal"]))])
    # B. the Cross on the world, the coal on Jerusalem
    R = 880; c, coal, at = cross(1240); jy = V.round_map(0, V.JERUSALEM[1], R)[1]; earth = A.translate(V.lands(land, R), 0, at - jy).intersection(disc(R - 3))
    save(f"{out}/logo-b.svg", [(SEA, disc(R)), (LAND, earth), (D.WHITE, unary_union([c, ring(R + 34, 18)])), (D.RED, coal)])
    # C. the shield
    b = V.HOLD.bounds; k = 1430 / (b[3] - b[1]); put = lambda s: A.translate(A.scale(s, k, k, origin=(0, 0)), 0, 20 - k * (b[1] + b[3]) / 2)
    save(f"{out}/logo-c.svg", [(D.WHITE, unary_union([put(V.RIM), put(D.CROSS.difference(D.COAL))])), (D.RED, put(D.COAL))])
    # D. the Cross with the Name in its four quarters
    c, coal, at = cross(1360); name = []
    for pair, side, top in (("IC", -1, True), ("XC", 1, True), ("NI", -1, False), ("KA", 1, False)):
        n = A.scale(D.name(pair, 0, 0), 1.42, 1.42, origin=(0, 0)); a = n.bounds; gap = 268
        name.append(A.translate(n, (-gap - a[2]) if side < 0 else (gap - a[0]), (at - 128 - a[3]) if top else (at + 128 - a[1])))
    save(f"{out}/logo-d.svg", [(D.WHITE, unary_union([c, *name])), (D.RED, coal)])
    print("cross", D.CROSS.bounds)
