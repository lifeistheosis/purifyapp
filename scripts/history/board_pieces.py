# The pieces of the journey's board (2.0, the website first;
# docs/plans/v2.0/history-journey.md, "His word on the Plus look, and the
# board"). His word, 2026-12-04: "it should feel like on of those board games
# that feel alive", then "at the bare minimum for plus add small effects (fire,
# smoke, horses running, and arrows guiding the users experience)".
#
# Each piece is a carved figure, standing on the board as a flat of an old
# diorama stands: its outline cut, its edges rounded, a few lines cut into it,
# in one of two tones (ivory for the city, and for the Sultan ivory stained red,
# as the red and white ivory chess sets of the eighteenth and nineteenth
# centuries were; never a gold or a bronze, which the house measures as amber:
# lib/ui/goldTone.ts), lit from the
# upper left, with its soft shadow at its foot. This writes them, one picture
# each, to public/history/media/board/ (the website alone serves them: the apps'
# export sets public/history/media aside, scripts/native-build.mjs), and what
# the board needs to know of each (its size, where its foot is, its frames) to
# data/history/board/pieces.json.
#
# The horses run as a horse truly runs: their gait is Eadweard Muybridge's The
# Horse in Motion (1878), the first photographs of a horse at the gallop, from
# the Library of Congress's scan of the plate (LC-DIG-ppmsca-06607, "No known
# restrictions on publication"). Its eleven frames of one stride are cut out
# here as they are, the plate's lines taken off, and nothing in them redrawn.
# The other pieces are drawn here from plain shapes: a tower of the land walls,
# a great gun on its timber bed, a tent, the Sultan's pavilion, a rank of his
# foot soldiers.
#
# Run (numpy, scipy, opencv-python-headless and Pillow), with the plate's TIFF
# (tile.loc.gov/storage-services/master/pnp/ppmsca/06600/06607u.tif) downloaded
# to a folder of its own:
#   python3 -I scripts/history/board_pieces.py <06607u.tif>

import json
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "history", "media", "board")
MANIFEST = os.path.join(ROOT, "data", "history", "board", "pieces.json")

# How tall a piece is kept, in pixels: the board shows one at up to about 56 px
# on a computer close in, three times that on a phone's sharpest screen.
KEEP = 168
# A horse's frame, smaller: the horsemen run small.
KEEP_HORSE = 132

# The light: from the upper left and in front, as a lamp over the table.
LIGHT = np.array([-0.45, -0.65, 0.62])
LIGHT = LIGHT / np.linalg.norm(LIGHT)
HALF = LIGHT + np.array([0.0, 0.0, 1.0])
HALF = HALF / np.linalg.norm(HALF)

# The two tones, as sRGB: the ivory, and the ivory stained with madder (its hue
# about 27 degrees in OKLCH, far under the 60 where the house's amber begins).
IVORY = np.array([0.93, 0.915, 0.88])
RED = np.array([0.74, 0.22, 0.18])


def to_linear(c):
    c = np.asarray(c, np.float64)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


def carve(mask, tone, bevel, grooves=None):
    """A flat's colours: its outline rounded over `bevel` px, its grooves cut, lit, in its tone."""
    inside = mask > 0.5
    d = ndimage.distance_transform_edt(inside)
    u = np.clip(d / bevel, 0, 1)
    height = bevel * np.sqrt(1 - (1 - u) ** 2)
    if grooves is not None:
        cut = ndimage.gaussian_filter(grooves.astype(np.float64), max(1.0, bevel * 0.09))
        height = height - cut * bevel * 0.42
    height = ndimage.gaussian_filter(height, 0.9)
    gy, gx = np.gradient(height)
    n = np.dstack([-gx, -gy, np.ones_like(height)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    lam = n @ LIGHT
    spec = np.clip(n @ HALF, 0, 1)
    up = np.clip(-n[..., 1], 0, 1)
    # Both are ivory, lit the same way: a soft light that wraps round the
    # rounded edges, and the gloss of a polished piece. The stained side keeps
    # a little more gloss, as a stain under polish does.
    base = to_linear(IVORY if tone == "ivory" else RED)
    wrap = np.clip((lam + 0.3) / 1.3, 0, 1)
    gloss = 0.22 if tone == "ivory" else 0.3
    col = base * (0.24 + 0.76 * wrap)[..., None] + (spec**36 * gloss)[..., None] + (up * 0.05)[..., None]
    occl = 0.78 + 0.22 * np.clip(d / (bevel * 1.7), 0, 1)
    col = to_srgb(col * occl[..., None])
    return np.dstack([col, np.clip(mask, 0, 1)])


def shadow_under(mask, foot, s=0.2, k=0.85, blur=None, strength=0.42):
    """The flat's soft shadow on the board: its outline laid back behind it and to the right."""
    h, w = mask.shape
    blur = blur or max(2.0, h * 0.018)
    # (x, y) -> (x + (foot - y) s k, foot - (foot - y) s)
    m = np.float32([[1, -s * k, foot * s * k], [0, s, foot * (1 - s)]])
    laid = cv2.warpAffine(mask.astype(np.float32), m, (w, h), flags=cv2.INTER_LINEAR)
    laid = ndimage.gaussian_filter(laid, blur)
    # Darker where it touches: the foot's own shade.
    return np.clip(laid * strength, 0, 1)


def compose(rgba, shade):
    """The piece over its shadow, as one picture (straight alpha)."""
    a_top = rgba[..., 3]
    a_bot = shade * (1 - a_top)
    a = a_top + a_bot
    rgb = np.where(a[..., None] > 0, (rgba[..., :3] * a_top[..., None]) / np.maximum(a[..., None], 1e-6), 0)
    return np.dstack([rgb, a])


def keep(rgba, height):
    """The picture at the size the board keeps, sharp: premultiplied, then shrunk."""
    h, w = rgba.shape[:2]
    k = height / h
    pre = np.dstack([rgba[..., :3] * rgba[..., 3:4], rgba[..., 3:4]])
    img = Image.fromarray((np.clip(pre, 0, 1) * 255).round().astype(np.uint8), "RGBA")
    img = img.resize((max(1, round(w * k)), height), Image.LANCZOS)
    arr = np.asarray(img).astype(np.float64) / 255
    a = arr[..., 3:4]
    rgb = np.where(a > 0, arr[..., :3] / np.maximum(a, 1e-6), 0)
    return np.dstack([np.clip(rgb, 0, 1), a[..., 0]])


def save(rgba, name):
    os.makedirs(OUT, exist_ok=True)
    img = Image.fromarray((np.clip(rgba, 0, 1) * 255).round().astype(np.uint8), "RGBA")
    img.save(os.path.join(OUT, name), "WEBP", quality=88, method=6, exact=False)


def canvas(w, h, ss=1):
    img = Image.new("L", (w * ss, h * ss), 0)
    return img, ImageDraw.Draw(img)


def as_mask(img, ss):
    if ss > 1:
        img = img.resize((img.width // ss, img.height // ss), Image.LANCZOS)
    return np.asarray(img).astype(np.float64) / 255


# ---- The pieces drawn from plain shapes, at 720 px to a piece's height. ----
SS = 3  # drawn three times larger, then shrunk, for smooth edges


def S(v):
    return round(v * SS)


def P(points):
    return [(S(x), S(y)) for x, y in points]


def tower():
    w, h, foot = 520, 720, 700
    img, d = canvas(w, h, SS)
    d.polygon(P([(130, foot), (390, foot), (375, 210), (145, 210)]), fill=255)
    d.rectangle([S(130), S(180), S(390), S(212)], fill=255)
    x = 140
    for i in range(5):
        d.rectangle([S(x), S(118), S(x + 36), S(182)], fill=255)
        if i < 4:
            d.rectangle([S(x + 36), S(150), S(x + 51), S(182)], fill=255)
        x += 51
    mask = as_mask(img, SS)
    g, gd = canvas(w, h, SS)
    for y in (330, 346, 505, 521):
        gd.line(P([(150, y), (370, y)]), fill=255, width=S(5))
    for x0 in (212, 300):
        gd.rounded_rectangle([S(x0), S(245), S(x0 + 9), S(318)], radius=S(4), fill=255)
    gd.rounded_rectangle([S(244), S(390), S(276), S(455)], radius=S(15), fill=255)
    grooves = as_mask(g, SS) * mask
    return mask, grooves, foot, (130 + 390) / 2, 22


def gun():
    w, h, foot = 780, 430, 410
    img, d = canvas(w, h, SS)
    d.polygon(P([(80, foot), (700, foot), (672, 336), (110, 336)]), fill=255)
    d.rectangle([S(112), S(300), S(262), S(338)], fill=255)
    # The barrel, raised a little toward the walls: a narrower chamber behind, the wide bore, a ring at the mouth.
    ang = math.radians(-6)
    ox, oy = 150, 286

    def rot(x, y):
        dx, dy = x - ox, y - oy
        return ox + dx * math.cos(ang) - dy * math.sin(ang), oy + dx * math.sin(ang) + dy * math.cos(ang)

    def tube(x0, x1, r0, r1):
        pts = [rot(x0, oy - r0), rot(x1, oy - r1), rot(x1, oy + r1), rot(x0, oy + r0)]
        d.polygon(P(pts), fill=255)

    tube(150, 310, 46, 50)
    tube(300, 680, 64, 68)
    tube(664, 708, 76, 76)
    cx, cy = rot(150, oy)
    d.ellipse([S(cx - 46), S(cy - 46), S(cx + 46), S(cy + 46)], fill=255)
    mask = as_mask(img, SS)
    g, gd = canvas(w, h, SS)
    for x in (300, 352, 404, 456, 508, 560, 612, 664):
        a, b = rot(x, oy - 70), rot(x, oy + 70)
        gd.line(P([a, b]), fill=255, width=S(6))
    for y in (360, 384):
        gd.line(P([(118, y), (680, y)]), fill=255, width=S(4))
    grooves = as_mask(g, SS) * mask
    return mask, grooves, foot, (80 + 700) / 2, 20


def tent():
    w, h, foot = 470, 540, 520
    img, d = canvas(w, h, SS)
    d.rectangle([S(72), S(392), S(398), S(foot)], fill=255)
    for i in range(8):
        x = 72 + i * 40.75
        d.pieslice([S(x), S(372), S(x + 40.75), S(412)], 0, 180, fill=255)
    # The roof, its sides drawn in a little, to the pole.
    left = [(40, 396)] + [(40 + (230 - 40) * t + 26 * math.sin(math.pi * t), 396 - (396 - 128) * t) for t in np.linspace(0.05, 1, 14)]
    right = [(430 - (430 - 230) * t - 26 * math.sin(math.pi * t), 396 - (396 - 128) * t) for t in np.linspace(1, 0.05, 14)] + [(430, 396)]
    d.polygon(P(left + right), fill=255)
    d.rectangle([S(226), S(70), S(234), S(132)], fill=255)
    d.ellipse([S(213), S(42), S(247), S(76)], fill=255)
    mask = as_mask(img, SS)
    g, gd = canvas(w, h, SS)
    for t in (-0.55, -0.2, 0.2, 0.55):
        gd.line(P([(230, 140), (235 + t * 330, 388)]), fill=255, width=S(5))
    gd.polygon(P([(214, foot), (235, 430), (256, foot)]), fill=255)
    grooves = as_mask(g, SS) * mask
    return mask, grooves, foot, 235, 18


def pavilion():
    w, h, foot = 780, 740, 720
    img, d = canvas(w, h, SS)
    d.rectangle([S(90), S(540), S(610), S(foot)], fill=255)
    for i in range(12):
        x = 90 + i * (520 / 12)
        d.pieslice([S(x), S(520), S(x + 520 / 12), S(564)], 0, 180, fill=255)
    d.polygon(P([(58, 544), (642, 544), (522, 392), (178, 392)]), fill=255)
    d.rectangle([S(222), S(312), S(478), S(396)], fill=255)
    for i in range(6):
        x = 222 + i * (256 / 6)
        d.pieslice([S(x), S(300), S(x + 256 / 6), S(330)], 0, 180, fill=255)
    left = [(190, 316)] + [(190 + (350 - 190) * t + 18 * math.sin(math.pi * t), 316 - (316 - 146) * t) for t in np.linspace(0.05, 1, 12)]
    right = [(510 - (510 - 350) * t - 18 * math.sin(math.pi * t), 316 - (316 - 146) * t) for t in np.linspace(1, 0.05, 12)] + [(510, 316)]
    d.polygon(P(left + right), fill=255)
    d.rectangle([S(345), S(88), S(355), S(150)], fill=255)
    d.ellipse([S(329), S(58), S(371), S(100)], fill=255)
    # His banner on its own tall pole, flying back from the wind.
    d.rectangle([S(668), S(64), S(680), S(foot)], fill=255)
    d.polygon(P([(680, 70), (770, 92), (742, 116), (770, 140), (680, 160)]), fill=255)
    d.ellipse([S(664), S(52), S(684), S(72)], fill=255)
    mask = as_mask(img, SS)
    g, gd = canvas(w, h, SS)
    for t in (-0.62, -0.3, 0.0, 0.3, 0.62):
        gd.line(P([(350 + t * 240, 400), (350 + t * 470, 540)]), fill=255, width=S(5))
        gd.line(P([(350, 160), (350 + t * 230, 310)]), fill=255, width=S(5))
    gd.polygon(P([(326, foot), (350, 590), (374, foot)]), fill=255)
    grooves = as_mask(g, SS) * mask
    return mask, grooves, foot, 350, 22


def ranks():
    w, h, foot = 800, 580, 560
    img, d = canvas(w, h, SS)
    xs = [118 + i * 90 for i in range(7)]
    for i, x in enumerate(xs):
        # A long coat from the shoulders, belted, to the knee; the legs a stride apart under it.
        d.polygon(P([(x - 24, 318), (x + 24, 318), (x + 36, 470), (x - 36, 470)]), fill=255)
        d.ellipse([S(x - 30), S(306), S(x + 30), S(346)], fill=255)
        d.polygon(P([(x - 28, 462), (x - 10, 462), (x - 16, foot), (x - 32, foot)]), fill=255)
        d.polygon(P([(x + 10, 462), (x + 28, 462), (x + 34, foot), (x + 18, foot)]), fill=255)
        # The head on its neck, and the tall cap of the Sultan's foot soldiers, its cloth falling behind.
        d.rectangle([S(x - 7), S(292), S(x + 7), S(314)], fill=255)
        d.ellipse([S(x - 17), S(258), S(x + 17), S(298)], fill=255)
        d.polygon(P([(x - 16, 268), (x + 15, 268), (x + 6, 196), (x - 14, 192)]), fill=255)
        d.polygon(P([(x - 14, 196), (x - 2, 196), (x - 30, 262), (x - 40, 252)]), fill=255)
        if i % 2 == 0:
            d.polygon(P([(x + 24, 352), (x + 33, 352), (x + 56, 74), (x + 48, 74)]), fill=255)
            d.polygon(P([(x + 52, 34), (x + 63, 78), (x + 52, 96), (x + 41, 78)]), fill=255)
    bx = xs[0] - 46
    d.rectangle([S(bx - 6), S(22), S(bx + 6), S(foot - 8)], fill=255)
    d.polygon(P([(bx - 6, 30), (bx - 106, 48), (bx - 82, 74), (bx - 106, 100), (bx - 6, 114)]), fill=255)
    mask = as_mask(img, SS)
    g, gd = canvas(w, h, SS)
    for x in xs:
        gd.line(P([(x - 30, 398), (x + 30, 398)]), fill=255, width=S(6))
        gd.line(P([(x, 330), (x, 392)]), fill=255, width=S(4))
    grooves = as_mask(g, SS) * mask
    return mask, grooves, foot, (xs[0] + xs[-1]) / 2, 16


DRAWN = {
    "tower": (tower, "ivory"),
    "gun": (gun, "red"),
    "tent": (tent, "red"),
    "pavilion": (pavilion, "red"),
    "ranks": (ranks, "red"),
}


# ---- The horses, from Muybridge's plate. ----
# The plate's frames: the dark borders between them (found once from the
# scan's own rows and columns of dark), the eleven of the stride in order;
# the twelfth, the mare standing, is not used.
COLS = [(279, 1181), (1249, 2153), (2224, 3136), (3208, 4112)]
ROWS = [(132, 748), (828, 1430), (1513, 2096)]


def horse_frames(path):
    Image.MAX_IMAGE_PIXELS = None
    im = np.asarray(Image.open(path).convert("L"))
    ell = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    frames = []
    for k, ((y0, y1), (x0, x1)) in enumerate([(r, c) for r in ROWS for c in COLS][:11]):
        c = im[y0 + 8 : y1 - 8, x0 + 8 : x1 - 8]
        h, w = c.shape
        t, _ = cv2.threshold(c, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        dark = (c < t * 0.92).astype(np.uint8)
        body = cv2.morphologyEx(dark, cv2.MORPH_OPEN, ell(9))
        # The backdrop's long lines, upright and level, off wherever they are not the figure.
        vl = cv2.morphologyEx(dark, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (1, int(0.30 * h))))
        hl = cv2.morphologyEx(dark, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (int(0.30 * w), 1)))
        lines = ((vl | hl) > 0) & ~(cv2.dilate(body, np.ones((5, 5), np.uint8)) > 0)
        clean = ((dark > 0) & ~lines).astype(np.uint8)
        opened = cv2.morphologyEx(clean, cv2.MORPH_OPEN, ell(7))
        n, lab, st, _ = cv2.connectedComponentsWithStats(opened, 8)
        main = max(range(1, n), key=lambda i: st[i][4])
        m = (lab == main).astype(np.uint8)
        bx, by, bw, bh, _ = st[main]
        # The rider's head, a piece of its own just above the figure.
        for i in range(1, n):
            if i == main:
                continue
            x, y, ww, hh, a = st[i]
            if 300 < a < 9000 and bx + 0.25 * bw < x + ww / 2 < bx + 0.75 * bw and by - 90 < y + hh < by + 60 and 0.5 < ww / max(hh, 1) < 2.0:
                m |= (lab == i).astype(np.uint8)
                # Its face and neck, as the plate has them: lighter than the cap and the coat, so
                # the threshold that finds the figure leaves them out and the head floats. Between
                # the cap and the shoulders the plate's mid-greys are taken too, and the narrow gap
                # left there closed, as the opening opened it.
                ny0, ny1 = max(0, y + hh - 6), min(h, y + hh + 40)
                nx0, nx1 = max(0, x - 8), min(w, x + ww + 8)
                face = (c[ny0:ny1, nx0:nx1] < t * 1.3).astype(np.uint8)
                face = cv2.morphologyEx(face, cv2.MORPH_OPEN, ell(3))
                m[ny0:ny1, nx0:nx1] |= face
                m[ny0:ny1, nx0:nx1] = cv2.morphologyEx(m[ny0:ny1, nx0:nx1], cv2.MORPH_CLOSE, ell(13))
        # Where it stands in its frame: the backdrop's numbered strip is in every frame at the
        # same place, so the hooves keep their true height above the track from frame to frame.
        frac = (c < 110).mean(axis=1)
        strip = [y for y in range(0, int(0.25 * h)) if frac[y] > 0.55]
        top = strip[-1] if strip and strip[-1] < 48 else 37
        torso = cv2.morphologyEx(m, cv2.MORPH_OPEN, ell(41))
        ys, xs = np.nonzero(torso)
        frames.append((m.astype(np.float64), top, float(xs.mean())))
    return frames


def horses(path):
    frames = horse_frames(path)
    # One canvas for every frame, the torso at its middle and the strip at its top.
    boxes = []
    for m, top, cx in frames:
        ys, xs = np.nonzero(m)
        boxes.append((xs.min() - cx, ys.min() - top, xs.max() - cx, ys.max() - top))
    left = min(b[0] for b in boxes) - 30
    up = min(b[1] for b in boxes) - 24
    right = max(b[2] for b in boxes) + 60
    down = max(b[3] for b in boxes) + 34
    w, h = int(right - left), int(down - up)
    foot = int(max(b[3] for b in boxes) - up)
    out = []
    for m, top, cx in frames:
        mm = cv2.warpAffine(m.astype(np.float32), np.float32([[1, 0, -cx - left], [0, 1, -top - up]]), (w, h))
        mm = ndimage.gaussian_filter(mm, 1.1)
        mm = np.clip((mm - 0.5) * 3 + 0.5, 0, 1)
        rgba = carve(mm, "red", 9)
        out.append(keep(compose(rgba, shadow_under(mm, foot, s=0.14, k=0.9, strength=0.36)), KEEP_HORSE))
    sheet = np.concatenate(out, axis=1)
    save(sheet, "horseman.webp")
    fw = out[0].shape[1]
    return {
        "src": "/history/media/board/horseman.webp",
        "tone": "red",
        "frames": len(out),
        "w": fw,
        "h": KEEP_HORSE,
        "foot": [round(-left / w, 4), round(foot / h, 4)],
    }


def main():
    if len(sys.argv) < 2:
        sys.exit("usage: board_pieces.py <06607u.tif>")
    manifest = {
        "_comment": "The board's pieces (scripts/history/board_pieces.py): each picture's size in px, and where on it the piece stands (foot, as fractions of its width and height). The horseman is a strip of frames of one stride, Muybridge's The Horse in Motion (1878, Library of Congress, no known restrictions).",
        "pieces": {},
    }
    for name, (draw, tone) in DRAWN.items():
        mask, grooves, foot, fx, bevel = draw()
        rgba = carve(mask, tone, bevel, grooves)
        pic = keep(compose(rgba, shadow_under(mask, foot)), KEEP)
        save(pic, f"{name}.webp")
        h, w = mask.shape
        manifest["pieces"][name] = {
            "src": f"/history/media/board/{name}.webp",
            "tone": tone,
            "w": pic.shape[1],
            "h": pic.shape[0],
            "foot": [round(fx / w, 4), round(foot / h, 4)],
        }
    manifest["pieces"]["horseman"] = horses(sys.argv[1])
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    print(json.dumps(manifest["pieces"], indent=1))


if __name__ == "__main__":
    main()
