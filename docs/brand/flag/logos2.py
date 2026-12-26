"""Square logos with no circle in them: python logos2.py <folder> <land-110m.json>  (needs logos.py, variants.py and draw.py beside it)"""
import sys
import draw as D, variants as V
from logos import cross, save
from shapely import affinity as A
from shapely.geometry import box
from shapely.ops import unary_union
JER, PAGE = (35.235, 31.778), box(-1000, -1000, 1000, 1000)


def flat(land, R, at, middle=11, **how):
    """The lands with no edge round the world. The map is parted in the Bering Strait, so Alaska stays whole; Jerusalem lies at (0, at)."""
    keep = V.JERUSALEM; V.JERUSALEM = (middle, JER[1]); g = V.lands(land, R, **how); V.JERUSALEM = keep; x, y = V.round_map(JER[0] - middle, JER[1], R)
    return A.translate(g, -x, at - y).intersection(PAGE)


def shield(height, mid=0):
    b = V.HOLD.bounds; k = height / (b[3] - b[1]); put = lambda s: A.translate(A.scale(s, k, k, origin=(0, 0)), 0, mid - k * (b[1] + b[3]) / 2)
    return dict(hold=put(V.HOLD), rim=put(V.RIM), cross=put(D.CROSS.difference(D.COAL)), coal=put(D.COAL), k=k)


def name(k, place):
    out = []
    for pair, sx, sy in (("IC", -1, -1), ("XC", 1, -1), ("NI", -1, 1), ("KA", 1, 1)):
        n = A.scale(D.name(pair, 0, 0), k, k, origin=(0, 0)); out.append(A.translate(n, *place(n.bounds, sx, sy)))
    return out


if __name__ == "__main__":
    out, land = sys.argv[1:3]
    # 1. the flag's design with no circle: the world lies flat, the shield stands on it, the Name round the shield
    s = shield(1190); at = s["coal"].centroid.y; w = flat(land, 1000, at); gap = s["hold"].buffer(20, join_style=1)
    n = name(1.42, lambda b, sx, sy: ((-742 - b[0]) if sx < 0 else (788 - b[2]), sy * 262 - (b[1] + b[3]) / 2))
    save(f"{out}/flat-1.svg", [("#2d2d32", unary_union([w.difference(gap), w.intersection(s["hold"].buffer(-34 * s["k"], join_style=2))])), (D.WHITE, unary_union([s["rim"], s["cross"], *n])), (D.RED, s["coal"])])
    # 2. the Cross over the whole world
    c, coal, at = cross(1300); w = flat(land, 960, at)
    save(f"{out}/flat-2.svg", [("#3a3a40", w), (D.WHITE, c), (D.RED, coal)])
    # 3. the seal of the altar bread: a square, its plain cross, the Name in the four quarters
    h, t = 655, 56; seal = box(-h, -h, h, h).difference(unary_union([box(*(sorted((sx * t, sx * (h - t)))[:1] + sorted((sy * t, sy * (h - t)))[:1] + sorted((sx * t, sx * (h - t)))[1:] + sorted((sy * t, sy * (h - t)))[1:])) for sx in (-1, 1) for sy in (-1, 1)]))
    n = name(1.85, lambda b, sx, sy: (sx * h / 2 - (b[0] + b[2]) / 2, sy * h / 2 - (b[1] + b[3]) / 2)); coal = A.translate(A.scale(D.COAL, 2, 2, origin=(0, D.COAL.centroid.y)), 0, -D.COAL.centroid.y)
    save(f"{out}/flat-3.svg", [(D.WHITE, unary_union([seal, *n]).difference(coal)), (D.RED, coal)])
    # 4. the shield alone
    s = shield(1430, 20); save(f"{out}/flat-4.svg", [(D.WHITE, unary_union([s["rim"], s["cross"]])), (D.RED, s["coal"])])
