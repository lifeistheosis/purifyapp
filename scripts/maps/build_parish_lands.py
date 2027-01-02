# Find a parish's four lands (N29, January 2, 2027; components/parishes/lands/): each region of the page as a map a reader
# knows in one look. Two files a land, for one drawing in every look of the app:
#
#   lib/parishes/landShapes.generated.ts       the coast, as a line that is filled in the look's own colour, so it is there
#                                              with the page and sharp at every size
#   public/art/lands/<region>.v1.webp          its mountains, in grey: laid over the coast's own colour (hard-light), middle grey
#                                              changes nothing, lighter lifts it and darker sinks it, so one small file serves a
#                                              dark look and a light one. WebP, which every phone we serve can read: a drawing's
#                                              <image> names one file and no second, and an iPhone on iOS 15 knows no AVIF
#
# The land, the lakes and the shading are Natural Earth's (naturalearthdata.com), which is in the public domain: "no
# permission is needed to use Natural Earth". Shaded relief SR_HR, land, minor islands and lakes at 1:10m.
#
# NO BORDERS, NO NAMES, NO PLACES, on purpose. The page lists the directories of the jurisdictions and says nothing of rank
# or of whose land is whose; a border or a mark on the map would. Alaska is on the map, where the Church in America began.
#
# Each land is drawn from above its own middle (Lambert's equal-area), so it has the shape it has on a globe.
#
# Run (numpy and Pillow), with the unpacked files in one folder:
#   python3 -I scripts/maps/build_parish_lands.py <folder> [region ...]

import math
import os
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
DATA = sys.argv[1]
ONLY = sys.argv[2:]
ART = os.environ.get("LANDS_ART") or os.path.join(REPO, "public", "art", "lands")
SHAPES = os.environ.get("LANDS_SHAPES") or os.path.join(REPO, "lib", "parishes", "landShapes.generated.ts")

# The page's regions in its own order: the middle (longitude, latitude) and how many kilometres the picture is wide.
LANDS = {
    "north-america": ((-102.5, 47.6), 8600),
    "uk-ireland": ((-4.4, 54.65), 2240),
    "western-europe": ((4.2, 46.9), 3250),
    "australia-nz": ((146.0, -29.6), 7900),
}
# As wide as his phone draws it from edge to edge (434 points at 2.8125), three wide to two high.
W, H = 1240, 826
FINER = 2
EARTH = 6371.0
# A coast is kept to within this many of the picture's pixels, and land or water smaller than this many square ones is left out.
NEAR, LEAST = 1.3, 30.0
LEAST_WATER = 70.0
# The shading's own level ground, and how far from middle grey its light and its dark are taken.
LEVEL = 204.0
LIGHT, DARK = 0.44, 0.42
# A grain finer than an eye sees on a phone weighs the most and says the least. An iPhone also draws it as dust on a small
# land, where it makes the picture three times smaller without smoothing it. What softening takes from the ridges' light and
# dark is given back.
SOFT, GIVEN_BACK = 1.0, 1.25


def rings(path):
    with open(path, "rb") as f:
        b = f.read()
    at, out = 100, []
    while at < len(b):
        size = struct.unpack(">i", b[at + 4 : at + 8])[0] * 2
        rec = b[at + 8 : at + 8 + size]
        at += 8 + size
        if struct.unpack("<i", rec[:4])[0] not in (5, 15, 25):
            continue
        parts, points = struct.unpack("<ii", rec[36:44])
        starts = list(struct.unpack(f"<{parts}i", rec[44 : 44 + 4 * parts])) + [points]
        xy = np.frombuffer(rec, dtype="<f8", count=points * 2, offset=44 + 4 * parts).reshape(-1, 2)
        out += [xy[a:z] for a, z in zip(starts, starts[1:])]
    return out


def onto(lon, lat, middle):
    l, p, q = np.radians(lon - middle[0]), np.radians(lat), math.radians(middle[1])
    c = 1 + math.sin(q) * np.sin(p) + math.cos(q) * np.cos(p) * np.cos(l)
    k = np.sqrt(2 / np.maximum(c, 1e-6))
    return EARTH * k * np.cos(p) * np.sin(l), EARTH * k * (math.cos(q) * np.sin(p) - math.sin(q) * np.cos(p) * np.cos(l)), c


def back(x, y, middle):
    q = math.radians(middle[1])
    far = np.hypot(x, y)
    c = 2 * np.arcsin(np.clip(far / (2 * EARTH), -1, 1))
    with np.errstate(divide="ignore", invalid="ignore"):
        lat = np.arcsin(np.where(far == 0, math.sin(q), np.cos(c) * math.sin(q) + y * np.sin(c) * math.cos(q) / far))
    lon = np.arctan2(x * np.sin(c), far * math.cos(q) * np.cos(c) - y * math.sin(q) * np.sin(c))
    return middle[0] + np.degrees(lon), np.degrees(lat)


def cut(points, box):
    """A ring kept to a box (Sutherland and Hodgman)."""
    x0, y0, x1, y1 = box
    for axis, bound, keep in ((0, x0, 1), (0, x1, -1), (1, y0, 1), (1, y1, -1)):
        if not len(points):
            return points
        inside = (points[:, axis] - bound) * keep >= 0
        if inside.all():
            continue
        out = []
        for i in range(len(points)):
            a, b, ia, ib = points[i - 1], points[i], inside[i - 1], inside[i]
            if ia != ib:
                t = (bound - a[axis]) / (b[axis] - a[axis])
                out.append(a + t * (b - a))
            if ib:
                out.append(b)
        points = np.array(out).reshape(-1, 2)
    return points


def fewer(points, near):
    """The same line with the points that say nothing left out (Douglas and Peucker)."""
    keep = np.zeros(len(points), bool)
    far = int(np.argmax(np.hypot(*(points - points[0]).T)))
    keep[[0, far, len(points) - 1]] = True
    todo = [(0, far), (far, len(points) - 1)]
    while todo:
        a, z = todo.pop()
        if z - a < 2:
            continue
        p, q, r = points[a], points[z], points[a + 1 : z]
        d = q - p
        long = math.hypot(*d)
        off = np.hypot(*(r - p).T) if long == 0 else np.abs(d[0] * (r[:, 1] - p[1]) - d[1] * (r[:, 0] - p[0])) / long
        i = int(np.argmax(off))
        if off[i] > near:
            keep[a + 1 + i] = True
            todo += [(a, a + 1 + i), (a + 1 + i, z)]
    return points[keep]


def size_of(p):
    return abs(0.5 * np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1]) + 0.5 * (p[-1, 0] * p[0, 1] - p[0, 0] * p[-1, 1]))


def shapes_of(middle, km):
    px = W / km
    # A little inside the picture, so its first and last row of dots are empty: the fade at its edges begins there.
    box = (8.0, 8.0, W - 8.0, H - 8.0)
    out = []
    for names, water in ((("ne_10m_land", "ne_10m_minor_islands"), False), (("ne_10m_lakes",), True)):
        for name in names:
            for ring in rings(os.path.join(DATA, f"{name}.shp")):
                lon = (ring[:, 0] - middle[0] + 180) % 360 - 180 + middle[0]
                x, y, c = onto(lon, ring[:, 1], middle)
                # What lies round the other side of the earth would be drawn inside out, and is never in the picture.
                if c.max() < 0.35:
                    continue
                p = np.stack([x * px + W / 2, H / 2 - y * px], 1)
                if p[:, 0].max() < 0 or p[:, 1].max() < 0 or p[:, 0].min() > W or p[:, 1].min() > H:
                    continue
                p = cut(p, box)
                if len(p) < 4 or size_of(p) < (LEAST_WATER if water else LEAST):
                    continue
                p = np.round(fewer(p, NEAR)).astype(int)
                p = p[np.r_[True, (np.diff(p, axis=0) != 0).any(1)]]
                if len(p) >= 4 and size_of(p) > 0:
                    out.append((size_of(p), water, p))
    return sorted(out, key=lambda s: -s[0])


def line_of(shapes):
    """The shapes as one path in whole numbers, each step from the last. Lakes are cut out by the even-odd rule."""
    said = []
    for _, _, p in shapes:
        q = p[:-1] if (p[0] == p[-1]).all() else p
        steps = np.diff(q, axis=0)
        said.append(f"M{q[0][0]} {q[0][1]}l" + "".join((f"{dx}" if i == 0 or dx < 0 else f" {dx}") + (f"{dy}" if dy < 0 else f" {dy}") for i, (dx, dy) in enumerate(steps.tolist())) + "z")
    return "".join(said)


def relief_of(shade, middle, km, shapes):
    w, h = W * FINER, H * FINER
    px = w / km
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    lon, lat = back((xx + 0.5 - w / 2) / px, (h / 2 - yy - 0.5) / px, middle)
    u, v = ((lon + 180) % 360) * 60 - 0.5, np.clip((90 - lat) * 60 - 0.5, 0, shade.shape[0] - 1.001)
    u0, v0 = np.floor(u).astype(int), np.floor(v).astype(int)
    fu, fv = u - u0, v - v0

    def at(a, b):
        return shade[b, a % shade.shape[1]].astype(np.float32)

    s = (at(u0, v0) * (1 - fu) + at(u0 + 1, v0) * fu) * (1 - fv) + (at(u0, v0 + 1) * (1 - fu) + at(u0 + 1, v0 + 1) * fu) * fv
    # The land as the line draws it, so the shading ends where the coast does.
    land = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(land)
    for _, water, p in shapes:
        draw.polygon([(x * FINER, y * FINER) for x, y in p.tolist()], fill=0 if water else 255)
    keep = np.asarray(land, dtype=np.float32) / 255
    d = s - LEVEL
    light = np.clip(d / 46, 0, 1) ** 0.72 * LIGHT * keep
    dark = np.clip(-d / 110, 0, 1) ** 0.8 * DARK * keep

    grey = np.asarray(Image.fromarray((0.5 + light - dark).astype(np.float32)).resize((W, H), Image.LANCZOS))
    soft = Image.fromarray(np.round(grey.clip(0, 1) * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(SOFT))
    return soft.point(lambda v: round(127.5 + (v - 127.5) * GIVEN_BACK))


def main():
    shade = np.asarray(Image.open(os.path.join(DATA, "SR_HR.tif")).convert("L"))
    os.makedirs(ART, exist_ok=True)
    lines = {}
    for name, (middle, km) in LANDS.items():
        shapes = shapes_of(middle, km)
        lines[name] = line_of(shapes)
        print(name, len(shapes), "shapes,", sum(len(p) for _, _, p in shapes), "points,", len(lines[name]), "letters", end=" ")
        if not ONLY or name in ONLY:
            im = relief_of(shade, middle, km, shapes)
            to = os.path.join(ART, f"{name}.v1.webp")
            im.convert("RGB").save(to, quality=70, method=6)
            print(os.path.getsize(to), "bytes", end="")
        print()
    with open(SHAPES, "w", encoding="utf-8") as f:
        f.write("// Written by scripts/maps/build_parish_lands.py from Natural Earth (public domain). Not edited by hand.\n\n")
        f.write(f"/** The picture every land is drawn in. */\nexport const LAND_BOX = {{ width: {W}, height: {H} }} as const;\n\n")
        f.write("/** Each region's coast, lakes cut out (even-odd). No border, no name and no place is on it. */\nexport const LAND_SHAPES = {\n")
        f.write("".join(f'  "{k}": "{v}",\n' for k, v in lines.items()))
        f.write("} as const;\n")


main()
