"""Other designs for the universal flag, to choose from: python variants.py <this folder> <land-110m.json>  (needs shapely, and draw.py beside it)

The Cross, its shield and coal, the Name and the thirteen stars are draw.py's own.
Land: Natural Earth, public domain (npm world-atlas 2.0.2).
"""
import json
import math
import sys

import draw as D
from shapely import affinity as A
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

SCALE = .833
HOLD, RIM = D.shield()
HEART = [RIM, D.CROSS.difference(D.COAL)]


def words(top, low, k):
    """IC XC and NI KA, k times their size, each pair centred at (x, y) on its side."""
    out = []
    for pair, side, (x, y) in (("IC", -1, top), ("XC", 1, top), ("NI", -1, low), ("KA", 1, low)):
        g = D.name(pair, 0, 0); b = g.bounds
        out.append(A.translate(A.scale(A.translate(g, -(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2), k, k, origin=(0, 0)), side * x, y))
    return out


def stars(R, yc, span, r, top):
    at = [(-span / 2 + span * i / 12) for i in range(13)]
    return [D.star(R * math.sin(math.radians(a)), yc - R * math.cos(math.radians(a)), top if i == 6 else r, 8, .5) for i, a in enumerate(at)]


# ── the globe: the world seen from above Jerusalem, where the Cross stood ──
def globe(land):
    lat0, lon0, R, cy = math.radians(31.778), math.radians(35.235), 770, 99
    topo = json.load(open(land)); sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]; arcs = []
    for a in topo["arcs"]:
        x = y = 0; pts = []
        for dx, dy in a:
            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)

    def ring(ids):
        out = []
        for i in ids:
            pts = arcs[i] if i >= 0 else arcs[~i][::-1]; out += pts[1:] if out else pts
        dense = [out[0]]
        for a, b in zip(out, out[1:]):
            if abs(b[0] - a[0]) > 180:  # over the date line, the short way
                a = (a[0] + math.copysign(360, b[0] - a[0]), a[1])
            n = max(1, int(max(abs(a[0] - b[0]), abs(a[1] - b[1])) / 1.5)); dense += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
        return dense

    def flat(p):  # every place by its distance and bearing from Jerusalem, in degrees
        lon, lat = math.radians(p[0]) - lon0, math.radians(p[1])
        c = math.acos(max(-1, min(1, math.sin(lat0) * math.sin(lat) + math.cos(lat0) * math.cos(lat) * math.cos(lon))))
        b = math.atan2(math.cos(lat) * math.sin(lon), math.cos(lat0) * math.sin(lat) - math.sin(lat0) * math.cos(lat) * math.cos(lon)); d = math.degrees(c)
        return d * math.sin(b), -d * math.cos(b)
    lands = []
    for g in topo["objects"]["land"]["geometries"]:
        for poly in g["arcs"]:
            lands.append(Polygon([flat(p) for p in ring(poly[0])], [[flat(p) for p in ring(h)] for h in poly[1:]]).buffer(0))
    seen = unary_union(lands).intersection(Point(0, 0).buffer(88, 180)).segmentize(1)

    def ball(ps):
        r = [math.hypot(a, b) for a, b in ps]
        return [(a * R * math.sin(math.radians(q)) / (q or 1), b * R * math.sin(math.radians(q)) / (q or 1) + cy) for (a, b), q in zip(ps, r)]
    world = unary_union([Polygon(ball(p.exterior.coords), [ball(h.coords) for h in p.interiors]).buffer(0) for p in getattr(seen, "geoms", [seen])])
    world = world.buffer(7).buffer(-13).buffer(6)  # a coast that cloth can hold
    world = unary_union([p for p in getattr(world, "geoms", [world]) if p.area > 700]).intersection(Point(0, cy).buffer(R - 6, 180))
    ocean = Point(0, cy).buffer(R + 26, 180).difference(Point(0, cy).buffer(R + 8, 180))
    return [ocean, world.difference(HOLD.buffer(16, join_style=1)), *HEART, *stars(R + 112, cy, 128, 50, 80), *words((1290, -215), (1290, 415), 1.75)], [D.COAL]


# ── the seraph: six wings round the Cross, "with two they flew" ──
def fan(curve, n, loose=.16, tip=.5):
    """A wing of n feathers lying side by side: curve(u) is the line at u, from the wing's inner edge (0) to its outer (1)."""
    def at(t, u):
        p = curve(u); return tuple((1 - t) ** 3 * p[0][a] + 3 * (1 - t) ** 2 * t * p[1][a] + 3 * (1 - t) * t * t * p[2][a] + t ** 3 * p[3][a] for a in (0, 1))
    out = []
    for k in range(n):
        u0, u1, m = k / n, (k + 1) / n, 120
        give = lambda t: (loose / n) * max(0, (t - .55) / .45) ** 2 * (1 if k else .3)
        one = [at(q / m, u0 + give(q / m)) for q in range(m + 1)]
        two = [at(q / m, u1 - (u1 - u0 - give(1)) * max(0, (q / m - 1 + tip) / tip) ** 2.5) for q in range(m)]
        out.append(Polygon(one + two[::-1]).buffer(0).buffer(-D.GAP / 2, join_style=2))
    return out


def seraph():
    # four feathers to a wing, six wings: the four and twenty elders round the throne
    up = fan(lambda u: ((1, -40 + 150 * u), (1 + 330 * u, -330 + 90 * u), (1 + 470 * u, -590 + 150 * u), (1 + 400 * u, -905 + 400 * u)), 4)
    up = [f.union(D.path((k * 40, -40), (k * 40 + 44, -40), (k * 40 + 44, 40), (k * 40, 40)).intersection(HOLD)) for k, f in enumerate(up)]
    dn = fan(lambda u: ((1, 330 - 170 * u), (1 + 290 * u, 520 - 110 * u), (1 + 430 * u, 690 - 150 * u), (1 + 380 * u, 900 - 330 * u)), 4)
    side = D.wing()[:4]
    parts = [D.cut(f, HOLD) for f in up + dn] + [D.cut(f, HOLD, *up, *dn) for f in side]
    whole = [max(getattr(p, "geoms", [p]), key=lambda g: g.area) for p in parts]
    return [D.both(*whole), *HEART, *stars(620, -390, 158, 46, 72), *words((890, -745), (650, 600), 1.2)], [D.COAL]


# ── the tree of life: twelve leaves, "for the healing of the nations" ──
def leaf(x, y, l, w, a):
    body = D.path((0, 0), ((l * .16, -w * .62), (l * .62, -w * .60), (l, 0)), ((l * .66, w * .50), (l * .2, w * .56), (0, 0)))
    rib = D.path((l * .12, -3.5), ((l * .4, -9), (l * .7, -7), (l * .9, 0)), ((l * .7, 1), (l * .4, 1), (l * .12, 3.5)))
    return A.translate(A.rotate(body.difference(rib), a, origin=(0, 0)), x, y)


def tree():
    c = D.bez((330, 581), (590, 640), (930, 420), (985, -60)) + D.bez((985, -60), (1030, -360), (850, -520), (715, -400))[1:] + D.bez((715, -400), (640, -330), (700, -230), (780, -276))[1:]
    n = len(c); up, dn = [], []
    for i, (x, y) in enumerate(c):
        a, b = c[max(0, i - 1)], c[min(n - 1, i + 1)]; m = math.dist(a, b) or 1; nx, ny = (b[1] - a[1]) / m, -(b[0] - a[0]) / m; h = 25 - 13 * i / n; up.append((x + nx * h, y + ny * h)); dn.append((x - nx * h, y - ny * h))
    stem = unary_union([Polygon(up + dn[::-1]).buffer(0), Point(*c[-1]).buffer(25, 48)]); leaves = []
    for i, turn, l in ((8, 46, 290), (17, -52, 330), (27, 54, 330), (37, -46, 340), (47, 56, 310), (59, -40, 300)):
        x, y = c[i]; a, b = c[i - 1], c[i + 1]; th = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); leaves.append(leaf(x, y, l, l * .46, th - turn))
    steps = [box(-w / 2, y, w / 2, y + 58) for w, y in ((270, 416), (450, 484), (630, 552))]
    arm = unary_union([stem, *leaves]).difference(unary_union(steps).buffer(D.GAP, join_style=2))
    return [D.both(arm), *steps, *HEART, *stars(600, -330, 160, 50, 78), *words((256, -510), (1130, 560), 1.35)], [D.COAL]


# ── the neutral one: only the Cross and the Name, in the four quarters of the seal on the bread of the Liturgy ──
INK = "#0b0b0c"


def plain():
    k = 2.42
    place = lambda g: A.translate(A.scale(g, k, k, origin=(0, 99)), 0, -99)
    hold = place(unary_union([RIM, HOLD.buffer(-31, join_style=2).difference(D.CROSS)]))
    return [hold, *words((1065, -300), (1065, 300), 1.75)], [place(D.COAL)]  # no frame: a white sheet, a black frame and a Cross is a death notice in Greece and the Balkans


# ── the globe again: every land in one round world, Jerusalem under the coal, the Name in the flag's four corners ──
JERUSALEM = (35.235, 31.778)
polygons = lambda g: [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and not p.is_empty]


def coasts(land):
    """Every coast as (outer, holes) in degrees, unbroken over the date line."""
    topo = json.load(open(land)); (sx, sy), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]; arcs = []
    for a in topo["arcs"]:
        x = y = 0; pts = []
        for dx, dy in a:
            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)

    def line(ids):
        out = []
        for i in ids:
            pts = arcs[i] if i >= 0 else arcs[~i][::-1]; out += pts[1:] if out else pts
        for n in range(1, len(out)):
            x, y = out[n]
            while x - out[n - 1][0] > 180: x -= 360
            while x - out[n - 1][0] < -180: x += 360
            out[n] = (x, y)
        return out
    return [(line(p[0]), [line(h) for h in p[1:]]) for g in topo["objects"]["land"]["geometries"] for p in g["arcs"]]


def round_map(lon, lat, R):
    """Van der Grinten's map (1904): the whole earth in one circle of radius R, each land in its familiar shape."""
    l, f = math.radians(lon), math.radians(lat); s = min(1, abs(2 * f / math.pi)); t = math.asin(s)
    if abs(f) < 1e-9: return R * l / math.pi, 0.0
    if abs(l) < 1e-9 or s > 1 - 1e-9: return 0.0, -math.copysign(R * math.tan(t / 2), f)
    a = abs(math.pi / l - l / math.pi) / 2; g = math.cos(t) / (math.sin(t) + math.cos(t) - 1); p = g * (2 / math.sin(t) - 1); q = a * a + g; m = p * p + a * a
    x = (a * (g - p * p) + math.sqrt(max(0, a * a * (g - p * p) ** 2 - m * (g * g - p * p)))) / m; y = (p * q - a * math.sqrt(max(0, (a * a + 1) * m - q * q))) / m
    return math.copysign(R * x, l), -math.copysign(R * y, f)


def lands(land, R, loose=3.4, gap=0, least=130):
    """Every land but the Antarctic ice and the empty islands north of Russia, its coast drawn as a hand would. A gap keeps the straits open."""
    at = lambda ps: [round_map(max(-180, min(180, x)), max(-90, min(90, y)), R) for x, y in ps]; got = []
    for outer, holes in coasts(land):
        g = Polygon(outer, holes).buffer(0); c = g.centroid
        if g.is_empty: continue
        if c.y > 73 and 5 < c.x < 160 and g.area < 60: continue
        for shift in (-360, 0, 360):
            for p in polygons(A.translate(g, shift - JERUSALEM[0], 0).intersection(box(-180, -57, 180, 90)).segmentize(1)):
                got.append(Polygon(at(p.exterior.coords), [at(h.coords) for h in p.interiors]).buffer(0))

    def ease(ps):
        ps = list(ps)[:-1]
        for _ in range(3): ps = [q for a, b in zip(ps, ps[1:] + ps[:1]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))]
        return ps
    out = []
    for p in sorted(polygons(unary_union(got)), key=lambda p: -p.area):
        q = p.simplify(loose)
        if p.area > least and q.area > least / 2.2:
            g = Polygon(ease(q.exterior.coords), [ease(h.coords) for h in q.interiors if Polygon(h).area > 2 * least]).buffer(0)
            if gap: g = g.difference(unary_union([o for o in out if o.distance(g) < gap]).buffer(gap))
            out += [x for x in polygons(g) if not gap or x.area > least / 2.2]
    return unary_union(out).buffer(2).buffer(-2.9).buffer(1.3)  # thin islands (Cuba, Java) keep their length


def world(land):
    """The one drawing, by its parts. Every flag of the globe is this, and only its colours change."""
    R, y, k, m = 868, 89, 1.34, 262; W, H = 1500 / SCALE, 900 / SCALE; disc = lambda r: Point(0, y).buffer(r, 256)
    earth = A.translate(lands(land, R * 1.1), 0, y - round_map(0, JERUSALEM[1], R * 1.1)[1]).intersection(disc(R - 3))
    put = lambda g: A.translate(A.scale(g, k, k, origin=(0, D.COAL.centroid.y)), 0, y - D.COAL.centroid.y)
    hold, rim, cross, coal = put(HOLD), put(RIM), put(D.CROSS), put(D.COAL); inner = hold.buffer(-20 * k, join_style=2); edge = hold.buffer(14, join_style=1); glass = inner.buffer(-14, join_style=2)
    far = unary_union([p for p in polygons(earth.difference(edge)) if p.area > (900 if p.distance(edge) < 1 else 60)])
    crumbs = [p for p in polygons(far.difference(far.buffer(-7).buffer(7.5))) if p.distance(edge) < 1 and p.area < 600]  # the slivers a coast leaves along the shield
    far = far.difference(unary_union(crumbs).buffer(.4))
    near = unary_union([p for p in polygons(earth.intersection(glass).difference(cross.buffer(.5))) if p.area > (420 if min(p.distance(cross), p.distance(glass.exterior)) < 2 else 90)])
    name = []
    for pair, sx, sy in (("IC", -1, -1), ("XC", 1, -1), ("NI", -1, 1), ("KA", 1, 1)):  # each the same way from the two edges it stands by
        g = A.scale(D.name(pair, 0, 0), 1.78, 1.78, origin=(0, 0)); a, b, c, d = g.bounds
        name.append(A.translate(g, m - W - a if sx < 0 else W - m - c, m - H - b if sy < 0 else H - m - d))
    eight = stars(R + 130, y, 122, 42, 74); five = [D.star(s.centroid.x, s.centroid.y, 80 if i == 6 else 47, 5, .382) for i, s in enumerate(eight)]
    lines = lambda halo: unary_union([rim, disc(R + 26).difference(disc(R + 14)), *name, *halo])
    return dict(sea=disc(R), far=far, inner=inner, glass=glass, near=near, eight=lines(eight), five=lines(five), cross=cross.difference(coal), coal=coal)


GLOBES = {  # the ground, the sea, the lands, the shield, the lands seen through it, the lines and letters
    "universal-globe": ("#2b0b28", "#431a3e", "#74406d", "#2b0b28", "#52264d", D.WHITE),
    "black": ("#0b0b0c", "#1d1d20", "#5a5a60", "#0b0b0c", "#34343a", D.WHITE),
    "white": (D.WHITE, "#ededef", "#b4b4ba", "#0b0b0c", "#3a3a40", "#0b0b0c"),
    "america": ("#0a3161", "#1a4377", "#5680b6", "#b31942", "#8f1233", D.WHITE),
    "greece": ("#0d5eaf", "#1f6fbe", "#7db1e6", "#0a4886", "#1f64a8", D.WHITE),
    "cyprus": (D.WHITE, "#eef0ea", "#d57800", "#4e5b31", "#6b7a43", "#4e5b31"),
    "serbia": ("#b8262f", "#a21e27", "#6f111a", "#0c4077", "#1f5690", D.WHITE),
    "romania": ("#002b7f", "#113b90", "#f2c230", "#ce1126", "#a50c1c", D.WHITE),
    "bulgaria": ("#00664c", "#0f7559", "#5fae96", "#d62612", "#ad1c0b", D.WHITE),
    "georgia": (D.WHITE, "#f1f1f2", "#da291c", "#da291c", "#ae1d12", "#da291c"),
    "lebanon": (D.WHITE, "#eff2ef", "#1f8a4c", "#d2141e", "#a50d16", "#d2141e"),
}


def globes(folder, land):
    g = world(land)
    for kind, (ground, sea, far, shield, near, ink) in GLOBES.items():
        light = ground == D.WHITE  # on a white flag the shield keeps its white line inside the rim
        layers = [(sea, g["sea"]), (far, g["far"]), (D.WHITE if light else shield, g["inner"]), (shield, g["glass"]), (near, g["near"]), (ink, g["five" if kind == "america" else "eight"]), (D.WHITE, g["cross"]), (D.RED, g["coal"])]
        body = "".join(f'<path fill="{c}" d="{D.d(s.simplify(.02))}"/>' for c, s in layers)
        path = f"{folder}/variants/{kind}.svg" if kind == "universal-globe" else f"{folder}/globe/{kind}.svg"
        open(path, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 1800" width="3000" height="1800"><rect width="3000" height="1800" fill="{ground}"/><g transform="translate(1500 900) scale({SCALE})" fill-rule="evenodd">{body}</g></svg>')


def write(folder, kind, ground, ink, white, red):
    w, r = unary_union(white), unary_union(red); y0, y1 = w.bounds[1], w.bounds[3]; dy = 900 - SCALE * (y0 + y1) / 2
    open(f"{folder}/universal-{kind}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 1800" width="3000" height="1800"><rect width="3000" height="1800" fill="{ground}"/><g transform="translate(1500 {dy:.1f}) scale({SCALE})" fill-rule="evenodd"><path fill="{ink}" d="{D.d(w)}"/><path fill="{D.RED}" d="{D.d(r)}"/></g></svg>')


if __name__ == "__main__":
    for kind, parts in {"globe-first": globe(sys.argv[2]), "seraph": seraph(), "tree": tree()}.items():
        write(sys.argv[1] + "/variants", kind, D.PURPLE, D.WHITE, *parts)
    write(sys.argv[1] + "/variants", "neutral", D.WHITE, INK, *plain())
    globes(sys.argv[1], sys.argv[2])
