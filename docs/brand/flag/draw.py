"""Purify's two flags, drawn from geometry: python draw.py <folder>  (needs shapely)

One bird in two dresses. 3000 by 1800 units, 5 by 3 feet, so a unit is half a millimetre. The emblem's own space has 0,0 at
the middle of the breast, x to the right, y down; the right half is drawn and mirrored. What every part means: README.md.
"""
import math
import sys

from shapely import affinity as A
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

WHITE, RED, GAP = "#ffffff", "#c4213f", 10
NIGHT, PURPLE = "#0b1430", "#3a1036"


# ── tools ──
def bez(p0, p1, p2, p3, n=60):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n + 1))]


def path(start, *segs):
    """A shape from its start: (x, y) is a line, (c1, c2, p) a curve."""
    pts = [start]
    for s in segs:
        if isinstance(s[0], (int, float)):
            pts.append(s)
        else:
            pts += bez(pts[-1], *s)[1:]
    return Polygon(pts).buffer(0)


def flip(g):
    return A.scale(g, -1, 1, origin=(0, 0))


def both(*gs):
    g = unary_union(gs)
    return unary_union([g, flip(g)])


def cut(g, *over):
    """What is left of a part when others lie over it, a thin line of the field between them."""
    return g.difference(unary_union([o.buffer(GAP, join_style=1) for o in over]))


# ── the Cross: Purify's own (public/purify-cross-mark.png, measured), with the coal where its beams meet ──
U, CY = 2.62, -152


def at_cross(x, y):
    return ((x - 50) * U, CY + y * U)


def bar(*pts):
    return Polygon([at_cross(*p) for p in pts])


CROSS = unary_union([bar((x0, y0), (x1, y0), (x1, y1), (x0, y1)) for x0, y0, x1, y1 in ((41, 0, 59, 176), (23.2, 18.3, 76.8, 36.3), (0, 54.5, 100, 72.5))] + [bar((23.2, 111.5), (76.8, 138.3), (76.8, 158), (23.2, 131))])
COAL = Point(*at_cross(50, 63.5)).buffer(16, 64)


# ── the shield of faith round it, one and the same on every flag (his word, 2026-12-24) ──
def shield():
    w, h, y = 408, 606, -204
    s = path((-w / 2, y), (w / 2, y), (w / 2, y + h * .40), ((w / 2, y + h * .72), (w * .2, y + h * .92), (0, y + h)), ((-w * .2, y + h * .92), (-w / 2, y + h * .72), (-w / 2, y + h * .40)))
    return s, s.difference(s.buffer(-20, join_style=2))


# ── a wing: five feathers. They leave the breast level, as stripes, and rise as a hand does in prayer ──
R0, T, TOP, LIFT, ENDS = 1840, 88, -184, 4, (46.6, 44.9, 41.4, 36.2, 29.4)


def wing():
    at = lambda th, r: (r * math.sin(math.radians(th)), TOP - R0 + r * math.cos(math.radians(th)))
    out = []
    for i, e in enumerate(ENDS):
        ri, ro, tip, loose = R0 + i * T, R0 + (i + 1) * T, math.degrees(500 / (R0 + (i + 1) * T)), 34 if i else 10
        up = [at(e * k / 160, ri + (GAP / 2 if i else 0) + loose * max(0, (k / 160 - .6) / .4) ** 2) for k in range(161)]
        dn = [at((e - tip) * k / 160, ro - GAP / 2) for k in range(161)]
        dn += [at(e - tip + tip * k / 60, ro - GAP / 2 - (T - GAP / 2 - (GAP / 2 + loose if i else loose)) * (k / 60) ** 2.5) for k in range(1, 60)]
        out.append(A.rotate(Polygon(up + dn[::-1]).buffer(0), -LIFT, origin=(0, TOP)))
    return out


# ── a head, looking out ──
def h(x, y):
    return (x + 66, y - 566)


def curve(a, b, c):
    return (h(*a), h(*b), h(*c))


def point(v0, tip, v1, bow):
    mid = lambda a, b, k: ((a[0] + b[0]) / 2 + (b[1] - a[1]) * k, (a[1] + b[1]) / 2 - (b[0] - a[0]) * k)
    a, b = mid(v0, tip, bow * .5), mid(tip, v1, -bow)
    return [curve(a, a, tip), curve(b, b, v1)]


def ruff(a, c, b, n, l, d0, d1):
    """n feather points along the curve a, c, b."""
    q = lambda t: ((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1])
    g = lambda p, r, z: (p[0] + (r[0] - p[0]) * z, p[1] + (r[1] - p[1]) * z)
    out = []
    for k in range(n):
        v0, v1, m, an = q(k / n), q((k + 1) / n), q((k + .62) / n), math.radians(d0 + (d1 - d0) * (k + .5) / n)
        t, nx, ny = (m[0] + l * math.cos(an), m[1] + l * math.sin(an)), math.sin(an), -math.cos(an)
        s1, s2 = g(v0, t, .55), g(t, v1, .42)
        out += [curve(v0, (s1[0] + nx * 9, s1[1] + ny * 9), t), curve((s2[0] + nx * 5, s2[1] + ny * 5), v1, v1)]
    return out


def head():
    nape = [(-14, 268), (-56, 250), (-10, 196), (-52, 176), (-2, 126), (-40, 102), (20, 72)]
    segs = [curve((-58, 350), (-50, 310), (-14, 268))]
    for k in range(0, 6, 2):
        segs += point(nape[k], nape[k + 1], nape[k + 2], .22)
    segs += [curve((50, 30), (98, 10), (146, 9)), curve((176, 9), (200, 18), (222, 34)), curve((262, 28), (306, 36), (344, 64)), curve((372, 86), (382, 128), (370, 182)),
             curve((362, 152), (344, 134), (314, 130)), curve((300, 150), (262, 162), (214, 158)), curve((196, 176), (190, 198), (196, 224)), curve((206, 266), (236, 306), (344, 332))]
    segs += ruff((344, 332), (286, 392), (140, 424), 4, 78, 36, 76) + [h(60, 470)]
    face = path(h(-52, 430), *segs)
    eye = path(h(140, 54), h(224, 92), curve((214, 108), (190, 112), (172, 100)), curve((156, 88), (146, 72), (140, 54)))
    mouth = LineString(bez(h(184, 122), h(214, 134), h(258, 132), h(318, 129))).buffer(4.2, cap_style=2)
    cere = LineString(bez(h(224, 32), h(212, 52), h(218, 72), h(236, 92))).buffer(3.8, cap_style=2)

    def mark(x, y, l, a):
        return A.translate(A.rotate(path((0, 0), ((l * .30, -l * .14), (l * .70, -l * .13), (l, 0)), ((l * .70, -l * .03), (l * .30, l * .01), (0, 0))), a, origin=(0, 0)), *h(x, y))
    seven = [mark(64, 150, 84, 80), mark(120, 182, 88, 74), mark(46, 240, 88, 84), mark(106, 262, 74, 72), mark(158, 262, 92, 58), mark(212, 312, 92, 36), mark(170, 350, 62, 54)]
    return face, unary_union([eye, mouth, cere, *seven])


# ── the tail: three feathers, two beside One ──
def tail():
    mid = path((-52, 300), (52, 300), ((56, 420), (66, 506), (70, 566)), ((66, 624), (40, 684), (0, 740)), ((-40, 684), (-66, 624), (-70, 566)), ((-66, 506), (-56, 420), (-52, 300)))
    side = path((20, 240), (190, 130), ((188, 300), (226, 476), (326, 660)), ((240, 652), (112, 610), (86, 474)), ((74, 410), (40, 330), (0, 300)), (0, 240))
    return mid, side


# ── thirteen stars: six and six, and One above them ──
def star(x, y, r, n, inner):
    return Polygon([(x + (r if i % 2 == 0 else r * inner) * math.sin(math.pi * i / n), y - (r if i % 2 == 0 else r * inner) * math.cos(math.pi * i / n)) for i in range(2 * n)])


def halo(n, inner):
    R, yc, span = 566, -432, 163
    return [star(R * math.sin(math.radians(a)), yc - R * math.cos(math.radians(a)) - (14 if i == 6 else 0), 72 if i == 6 else 46, n, inner) for i, a in enumerate(-span / 2 + span * i / 12 for i in range(13))]


# ── the Name: the letters of every icon of Christ, made of the Cross's own beams ──
W, H = 27, 150


def slope(a, b):
    """A leaning beam, cut level at head and foot."""
    k = math.hypot(b[0] - a[0], b[1] - a[1]) / abs(b[1] - a[1]) * W / 2
    return Polygon([(a[0] - k, a[1]), (a[0] + k, a[1]), (b[0] + k, b[1]), (b[0] - k, b[1])])


def letter(c):
    """Tall and narrow, as an icon painter writes them."""
    if c == "I":
        return box(0, 0, W, H), W
    if c == "C":
        oval = lambda rx, ry: A.scale(Point(0, 0).buffer(1, 90), rx, ry, origin=(0, 0))
        g = A.translate(oval(56, H / 2).difference(oval(56 - W, H / 2 - W * .84)), 56, H / 2).intersection(box(0, 0, 79, H))
        return g, 79
    if c == "X":
        return unary_union([slope((15, 0), (87, H)), slope((87, 0), (15, H))]), 102
    if c == "N":
        return unary_union([box(0, 0, W, H), box(96 - W, 0, 96, H), Polygon([(0, 0), (W * 1.08, 0), (96, H), (96 - W * 1.08, H)])]), 96
    if c == "K":
        return unary_union([box(0, 0, W, H), Polygon([(66, 0), (98, 0), (W, H * .66), (W, H * .40)]), Polygon([(66, H), (99, H), (51, H * .35), (33, H * .53)])]), 98
    return unary_union([slope((50, 0), (15, H)), slope((58, 0), (93, H)), box(30, H * .62, 78, H * .62 + W * .82)]).intersection(box(0, 0, 108, H)), 108


def name(pair, cx, y):
    """Two letters under the line that marks a holy name."""
    parts, x = [], 0
    for i, c in enumerate(pair):
        g, w = letter(c); parts.append(A.translate(g, x, 0)); x += w + (24 if i == 0 else 0)
    parts.append(box(0, -42, x, -42 + 14))
    return A.translate(unary_union(parts), cx - x / 2, y)


# ── a nation's own sign, under the wings: each 0,0 at its middle, about 190 tall ──
def grain(x, y, l, w, a):
    return A.translate(A.rotate(path((0, 0), ((l * .3, -w), (l * .75, -w * .8), (l, 0)), ((l * .75, w * .8), (l * .3, w), (0, 0))), a, origin=(0, 0)), x, y)


def anchor():
    ring = Point(0, -84).buffer(21, 48).difference(Point(0, -84).buffer(9.5, 48))
    arms = Point(0, 8).buffer(84, 96).difference(Point(0, 0).buffer(67, 96)).intersection(Polygon([(-110, 26), (110, 26), (110, 110), (-110, 110)]))
    fluke = Polygon([(97, 36), (84, -6), (52, 28)])
    return unary_union([ring, box(-9.5, -66, 9.5, 88), box(-50, -50, 50, -33), arms, both(fluke)])


def olive():
    c = bez((-30, 98), (-22, 34), (0, -30), (42, -92))
    out = [LineString(c).buffer(5, cap_style=1), grain(40, -88, 62, 13, -52)]
    for k, (t, side) in enumerate(((.16, 1), (.24, -1), (.42, 1), (.50, -1), (.68, 1), (.76, -1))):
        x, y = c[int(t * 60)]; out.append(grain(x, y, 66 - k * 3, 13.5, -66 + side * 52))
    for t, side in ((.33, 1), (.60, -1)):
        x, y = c[int(t * 60)]; out.append(A.rotate(A.scale(Point(x + side * 21, y + 6).buffer(1, 32), 12, 15), side * 20))
    return unary_union(out)


def firesteels():
    """Two, one above the other, open to the outside, as they stand on either side of the Cross on the old banner."""
    r0, r1 = 24, 46
    turn = lambda r, a, z: [(r * math.cos(math.radians(t)), r * math.sin(math.radians(t))) for t in (range(a, z + 1, 3) if z > a else range(a, z - 1, -3))]
    c = Polygon(turn(r1, 58, 302) + turn(r0, 302, 58)).buffer(0)
    curl = unary_union([Point(26, 37).buffer(12, 32), Point(26, -37).buffer(12, 32)])
    one = unary_union([c, curl, Polygon([(-26, -11), (-6, 0), (-26, 11)])])
    return unary_union([A.translate(one, 0, -61), A.translate(one, 0, 61)])


def wheat():
    c = bez((-26, 98), (-16, 40), (0, 0), (18, -44)); out = [LineString(c).buffer(4.6, cap_style=1), grain(17, -42, 52, 11, -66)]
    for k in range(6):
        x, y = c[18 + k * 8]
        out += [grain(x, y, 44, 10.5, -68 - 36), grain(x, y, 44, 10.5, -68 + 36)]
    return unary_union(out)


def book():
    page = path((5, -52), ((30, -74), (66, -76), (102, -62)), (102, 62), ((66, 48), (30, 50), (5, 72)))
    omega = unary_union([Point(0, 0).buffer(25, 48).difference(Point(0, 0).buffer(14, 48)).difference(Polygon([(-9, 8), (9, 8), (13, 40), (-13, 40)])), box(-27, 20, -8, 31), box(8, 20, 27, 31)])
    alpha = Polygon([(-7, -30), (7, -30), (27, 31), (13, 31), (0, -10), (-13, 31), (-27, 31)]).union(box(-15, 10, 15, 20))
    return unary_union([page.difference(A.translate(omega, 54, -10)), flip(page).difference(A.translate(alpha, -54, -10))])


def vine():
    out, y = [], -22
    for n in (3, 4, 3, 2):
        out += [Point((k - (n - 1) / 2) * 35, y).buffer(16.2, 40) for k in range(n)]; y += 30.5
    leaf = path((0, 0), ((-10, -26), (-34, -20), (-52, -30)), ((-44, -42), (-52, -56), (-46, -72)), ((-30, -64), (-20, -76), (0, -88)), ((14, -76), (30, -72), (50, -78)), ((52, -58), (46, -46), (54, -30)), ((36, -20), (14, -26), (0, 0)))
    return unary_union([*out, A.translate(leaf, 6, -42), LineString(bez((0, -40), (-6, -60), (-34, -78), (-62, -72))).buffer(4.5, cap_style=1)])


def cedar():
    """The cedar of Lebanon: broad and level, its branches lying in shelves."""
    shelf = lambda x, y, w, t: path((x - w, y), ((x - w * .96, y - t * .8), (x - w * .55, y - t * .9), (x - w * .34, y - t)), ((x - w * .1, y - t * 1.35), (x + w * .16, y - t * 1.3), (x + w * .36, y - t * .96)), ((x + w * .6, y - t), (x + w * .96, y - t * .7), (x + w, y)), ((x + w * .5, y + 6), (x - w * .5, y + 6), (x - w, y)))
    return unary_union([path((-7, -70), (7, -70), ((9, 0), (10, 50), (24, 92)), (-24, 92), ((-10, 50), (-9, 0), (-7, -70))), shelf(-8, 52, 92, 19), shelf(10, 22, 108, 20), shelf(-10, -8, 98, 20), shelf(8, -37, 78, 19), shelf(-4, -64, 52, 18), shelf(2, -86, 25, 12)])


# ── the flags. What is Christ's is the same on all; a nation has the ground, a feather's colour, and the sign below ──
LOOKS = {  # the ground, the bird, the second feather, then the sign below, its colour and size
    "america": (NIGHT, WHITE, RED, None, None, 0),
    "universal": (PURPLE, WHITE, None, None, None, 0),
    "greece": ("#0a2a5e", WHITE, "#3f8ede", anchor, WHITE, 1.55),
    "cyprus": (WHITE, "#a9521b", None, olive, "#55692f", 1.6),
    "serbia": ("#6d0f1e", WHITE, "#2a5ab0", firesteels, WHITE, 1.3),
    "romania": ("#0b2d72", WHITE, None, wheat, "#f2c230", 1.65),
    "bulgaria": ("#0c3c2b", WHITE, RED, book, WHITE, 1.3),
    "georgia": ("#7d1022", WHITE, None, vine, WHITE, 1.4),
    "lebanon": (WHITE, RED, None, cedar, "#1d6b45", 1.4),
}
RED_GROUND = {"serbia", "georgia"}  # where the red feather needs a white edge to be seen


def flag(kind):
    ground, ink, second, sign, sign_ink, size = LOOKS[kind]
    america = kind == "america"
    hold, rim = shield()
    face, lines = head(); feathers, (mid, side) = wing(), tail()
    layers = {}
    put = lambda colour, *gs: layers.setdefault(colour, []).extend(gs)
    if ink != WHITE:
        put(ink, hold.buffer(-31, join_style=2))
    put(ink, both(cut(face, hold).difference(lines), cut(side, hold, mid, *feathers)), rim, *(halo(5, .382) if america else halo(8, .5)), name("IC", -212, -796), name("XC", 212, -796))
    if kind == "universal":
        put(ink, name("NI", -500, 448), name("KA", 500, 448))
    odd, even = {"america": (RED, ink), "romania": (sign_ink, RED)}.get(kind, (ink, second or ink))
    for i, f in enumerate(feathers):
        whole = max(getattr(cut(f, hold, face), "geoms", [cut(f, hold, face)]), key=lambda g: g.area)  # the feather, and no crumbs of it
        put(even if i % 2 else odd, both(whole))
    one = cut(mid, hold)
    if kind in RED_GROUND:
        put(ink, one.difference(one.buffer(-10)))
        one = one.buffer(-10)
    put(RED, one)
    if sign:
        right = A.translate(A.scale(sign(), size, size, origin=(0, 0)), 560, 545)
        put(sign_ink, right, A.translate(right, -1120, 0) if sign is book else flip(right))
    shapes = [(c, unary_union(gs)) for c, gs in layers.items()]
    if ink != WHITE:
        shapes = [(c, g.difference(CROSS) if c == ink else g) for c, g in shapes]
        return ground, shapes + [(RED, COAL)]
    return ground, [(c, unary_union([g, CROSS.difference(COAL)]) if c == WHITE else g) for c, g in shapes] + [(RED, COAL)]


def d(g):
    out = []
    for p in getattr(g, "geoms", [g]):
        if p.area > 14:
            out += ["M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in list(r.coords)[:-1]) + "Z" for r in (p.exterior, *p.interiors)]
    return "".join(out)


if __name__ == "__main__":
    for kind in sys.argv[2:] or LOOKS:
        ground, shapes = flag(kind)
        x0, y0, x1, y1 = unary_union([g for _, g in shapes]).bounds; s = 1520 / (y1 - y0); dy = 900 - s * (y0 + y1) / 2
        body = "".join(f'<path fill="{c}" d="{d(g)}"/>' for c, g in shapes)
        open(f"{sys.argv[1]}/{kind}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 1800" width="3000" height="1800"><rect width="3000" height="1800" fill="{ground}"/><g transform="translate(1500 {dy:.1f}) scale({s:.4f})" fill-rule="evenodd">{body}</g></svg>')
