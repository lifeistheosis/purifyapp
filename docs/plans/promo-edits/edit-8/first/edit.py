"""Promo edit 8, "Facing East": how an Orthodox Christian is laid to rest, and the Resurrection as the drop.

His words, 2026-12-27: "make a purify Eastern Orthodox edit with this style and audio", then "keep it like very similar
style. Call of Duty Ghost inspiration on the style. That dark with nice clean transitions." The reference is
an edit of a war game: 28.65 s, 1080 square, 20 frames a second. Every cut below stands on the reference's own frame
numbers, measured from it (../reference.json, ../RECORD.md).

What is the reference's: one picture out of the dark for eight seconds under a few small words; the drop; a cut on
nearly every hit; a cold near black and white; frames turned to lines, dots or a pale negative for an instant; panels;
one face held in the dark; the picture as smoke at the end, turning red.

What is ours, by his rules: no ghosted copies, no sideways smear and nothing that lands and settles, so every join is a
clean cut, a white frame, a dissolve through light, or a burn. Frames that break a picture up fall only on what belongs
to death: the skull, the guards, the stone, the locks, the deep. Christ, His Mother, the angels and the saints are
only lit and toned, and an icon is never given depth, since a depth move would redraw it.

  python3 docs/plans/promo-edits/edit-8/first/edit.py still 60 out.png     # one frame, by the reference's number
  python3 docs/plans/promo-edits/edit-8/first/edit.py sheet 6 320          # every shot, small, on one sheet
"""
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-8")
ART, OUT = os.path.join(WORK, "art"), os.path.join(WORK, "out")
W = H = 1080
RF = 20          # the reference's frames a second: every number below is one of its frames
N = 573
INK = np.float32([229, 244, 246]) / 255      # its white
NIGHT = np.float32([13, 14, 17]) / 255       # its black
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
CX = CY = W / 2
RAD = np.sqrt((XX - CX) ** 2 + (YY - CY) ** 2) / CX

PALETTES = {  # luminance to colour, read off the reference's own frames
    "cold": [(0, (13, 14, 17)), (.22, (31, 37, 43)), (.5, (82, 98, 108)), (.76, (152, 174, 182)), (1, (229, 244, 246))],
    "blue": [(0, (8, 11, 19)), (.22, (17, 32, 52)), (.5, (47, 81, 114)), (.76, (124, 167, 198)), (1, (228, 244, 249))],
    "smoke": [(0, (13, 14, 17)), (.22, (22, 36, 54)), (.5, (54, 88, 120)), (.76, (132, 173, 202)), (1, (229, 244, 246))],
    "slate": [(0, (11, 12, 13)), (.22, (33, 36, 38)), (.5, (86, 94, 96)), (.76, (156, 170, 170)), (1, (230, 243, 241))],
    "warm": [(0, (14, 11, 11)), (.22, (46, 32, 29)), (.5, (128, 95, 82)), (.76, (210, 173, 150)), (1, (250, 240, 229))],
}
PLAIN = np.float32([.2126, .7152, .0722])
REDFILM = np.float32([.60, .36, .04])        # a film that sees red turns a fresco's blue ground to night
BLUEFILM = np.float32([.04, .30, .66])       # and one that sees blue turns its gold ground to night
GREENFILM = np.float32([.12, .84, .04])      # and one that sees green parts a face from its gold, and lets red fire burn dark


# ------------------------------------------------------------------ small tools
_cache = {}


def once(key, make):
    if key not in _cache:
        _cache[key] = make()
    return _cache[key]


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(x, s):
    return cv2.GaussianBlur(x, (0, 0), s)


SQUEEZED = {"ge": 4, "tanner": 1}      # small files with a camera's blocks in them: smoothed this many times before they are laid


def pic(key):
    def load():
        x = np.asarray(Image.open(os.path.join(ART, key + ".jpg")).convert("RGB")).astype(np.float32) / 255
        for _ in range(SQUEEZED.get(key, 0)):
            x = cv2.bilateralFilter(x, 9, .08, 5)
        return x
    return once(("pic", key), load)


def cloud(seed, cells=(5, 10, 20, 40, 80), size=(H, W)):
    """A field of soft noise, 0 to 1, the same for the same seed."""
    def make():
        r = np.random.default_rng(seed)
        acc = np.zeros(size, np.float32)
        for i, k in enumerate(cells):
            acc += .55 ** i * cv2.resize(r.random((k + 2, k + 2)).astype(np.float32), size[::-1], interpolation=cv2.INTER_CUBIC)
        return (acc - acc.min()) / (acc.max() - acc.min())
    return once(("cloud", seed, cells, size), make)


def speck(f, amount):
    """Grain that changes with the reference's frame."""
    r = np.random.default_rng(80000 + int(f))
    return r.normal(0, amount, (H, W)).astype(np.float32)


# ------------------------------------------------------------------ a picture, framed
def framing(key, at, zoom=1.0, turn=0.0, shift=(0.0, 0.0)):
    """The matrix that lays a square of the picture on the frame. at = (centre x, centre y, width), in tenths of one
    of the picture's own width and height; it is held inside the picture's edges."""
    h, w = pic(key).shape[:2]
    span = min(at[2] * w, w, h) / zoom
    cx = min(max(at[0] * w, span / 2), w - span / 2)
    cy = min(max(at[1] * h, span / 2), h - span / 2)
    s, r = W / span, math.radians(turn)
    a, b = s * math.cos(r), s * math.sin(r)
    return np.float32([[a, -b, CX + shift[0] - a * cx + b * cy], [b, a, CY + shift[1] - b * cx - a * cy]])


def lay(key, m):
    img, s = pic(key), math.hypot(m[0, 0], m[1, 0])
    if s < .7:  # brought down cleanly before it is laid
        k = 1 / max(1, round(1 / s - .2))
        if k < 1:
            img = once(("small", key, k), lambda: cv2.resize(pic(key), None, fx=k, fy=k, interpolation=cv2.INTER_AREA))
            m = np.float32([[m[0, 0] / k, m[0, 1] / k, m[0, 2]], [m[1, 0] / k, m[1, 1] / k, m[1, 2]]])
    return np.clip(cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101), 0, 1)


def depth(key):
    """How near each point of a painting, a sculpture or a photograph is (Depth Anything V2 Small, run here). Made once.
    Never for an icon, a fresco or a mosaic: FLAT refuses them."""
    assert key not in FLAT, key + " is an icon: it is never given depth"
    def make():
        path = os.path.join(WORK, "depth", key + ".png")
        if not os.path.exists(path):
            import onnxruntime as ort
            net = once("net", lambda: ort.InferenceSession(os.path.join(WORK, "depth.onnx"), providers=["CPUExecutionProvider"]))
            img = ground_out(key)
            h, w = img.shape[:2]
            s = 742 / max(h, w)
            th, tw = max(14, round(h * s / 14) * 14), max(14, round(w * s / 14) * 14)
            x = (cv2.resize(img, (tw, th), interpolation=cv2.INTER_AREA) - np.float32([.485, .456, .406])) / np.float32([.229, .224, .225])
            d = net.run(None, {net.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
            d = (d - d.min()) / max(1e-6, d.max() - d.min())
            tmp = path[:-4] + ".%d.png" % os.getpid()
            cv2.imwrite(tmp, (np.clip(blur(cv2.resize(d, (w // 2, h // 2), interpolation=cv2.INTER_CUBIC), 2), 0, 1) * 65535).astype(np.uint16))
            os.replace(tmp, path)
        d = cv2.imread(path, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535
        return cv2.resize(d, pic(key).shape[1::-1], interpolation=cv2.INTER_LINEAR)
    return once(("depth", key), make)


def scene(key, at, k, near, far, slide=(0.0, 0.0), soft=2.2):
    """A painting as a scene (edit 6's view3d): k frames in, what is near has grown by (1 + near) a frame and what is far
    by (1 + far), each at its own steady speed, and the far parts stand a little out of focus."""
    m = framing(key, at)
    inv = cv2.invertAffineTransform(m)
    dm = depth(key)
    d = np.full((H, W), .5, np.float32)
    for _ in range(3):
        sc = (1 + far + (near - far) * d) ** k
        px, py = CX + (XX - CX - slide[0] * k * d) / sc, CY + (YY - CY - slide[1] * k * d) / sc
        u = (inv[0, 0] * px + inv[0, 1] * py + inv[0, 2]).astype(np.float32)
        v = (inv[1, 0] * px + inv[1, 1] * py + inv[1, 2]).astype(np.float32)
        d = cv2.remap(dm, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    x = cv2.remap(ground_out(key), u, v, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    away = (np.clip(1 - 2.2 * d, 0, 1) * .8)[..., None]
    return np.clip(x * (1 - away) + blur(x, soft) * away, 0, 1)


FIGURES = {"deathhead": (.14, .12, .86, .94), "jonah": (.16, .13, .74, .95), "shepherd": (.25, .10, .81, .955)}


def ground_out(key):
    """The picture, its museum wall turned to black where it has one."""
    if key not in FIGURES:
        return pic(key)
    return once(("dark", key), lambda: pic(key) * figure(key, FIGURES[key])[..., None])


def figure(key, box):
    """A helmet or a marble lifted off its museum's grey wall, once. box: its place, in parts of the picture."""
    def make():
        path = os.path.join(WORK, "masks", key + ".png")
        if not os.path.exists(path):
            k = max(1, round(max(pic(key).shape[:2]) / 850))
            img = (pic(key)[::k, ::k] * 255).astype(np.uint8)
            h, w = img.shape[:2]
            m = np.zeros((h, w), np.uint8)
            r = (int(box[0] * w), int(box[1] * h), int((box[2] - box[0]) * w), int((box[3] - box[1]) * h))
            cv2.grabCut(img[..., ::-1].copy(), m, r, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_RECT)
            a = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
            a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
            if key != "deathhead":  # the wall is a neutral grey, the marble is warm: what is left of the wall goes
                q = cv2.GaussianBlur(img, (0, 0), 2).astype(np.int16)
                wall = ((q[..., 0] - q[..., 2] < 9) & (q.min(-1) > 70)).astype(np.uint8)
                wall = cv2.morphologyEx(wall, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
                n, lab, st, _ = cv2.connectedComponentsWithStats(wall)
                a[(st[lab, 4] > 160) & (lab > 0)] = 0
            n, lab, st, _ = cv2.connectedComponentsWithStats(a)
            a = np.where((st[lab, 4] > .02 * a.size) & (a > 0), 255, 0).astype(np.uint8)
            a = cv2.erode(a, np.ones((3, 3), np.uint8))
            tmp = path[:-4] + ".%d.png" % os.getpid()
            cv2.imwrite(tmp, cv2.resize(a, pic(key).shape[1::-1], interpolation=cv2.INTER_CUBIC))
            os.replace(tmp, path)
        return blur(cv2.imread(path, 0).astype(np.float32) / 255, 3)
    return once(("figure", key), make)


# ------------------------------------------------------------------ the look
def curve(l, mid=.5, con=6.0):
    """Contrast as film has it: soft at both ends, steep in the middle. mid: what becomes middle grey."""
    a, b = 1 / (1 + math.exp(con * mid)), 1 / (1 + math.exp(-con * (1 - mid)))
    return (1 / (1 + np.exp(-con * (l - mid))) - a) / (b - a)


def paint(l, pal="cold"):
    pts = PALETTES[pal]
    xs = [p[0] for p in pts]
    return np.stack([np.interp(l, xs, [p[1][c] / 255 for p in pts]) for c in range(3)], -1).astype(np.float32)


def grey(x, mid=.5, con=6.0, clear=.9, sharp=.9, film=PLAIN, gain=1.0, low=2.0, high=99.4, clean=0.0):
    """The picture in one tone: its own range opened, its detail drawn up large and small, then the film's contrast."""
    l = x @ film
    if clean:  # the wall's own grain is quieted, its drawn lines are kept
        l = cv2.bilateralFilter(cv2.bilateralFilter(l.astype(np.float32), 7, clean, 3), 7, clean, 3)
    a, b = np.percentile(l[::4, ::4], (low, high))
    l = (l - a) / max(1e-4, b - a)
    l = l + clear * .6 * (l - blur(l, 36)) + clear * .5 * (l - blur(l, 9))
    l = l + sharp * (l - blur(l, 1.5))
    return curve(np.clip(l * gain, 0, 1.15), mid, con).clip(0, 1).astype(np.float32)


def tone(x, pal="cold", keep=.10, dark=.42, **kw):
    """The reference's look: near black and white, cold, very hard. keep: how much of its own colour is left."""
    if pal == "own":
        g = (x @ PLAIN)[..., None]
        y = np.clip((g + (x - g) * keep - .03) * 1.10, 0, 1)
        return np.clip(y + .35 * (y - blur(y, 1.6)) + .18 * (y - blur(y, 18)), 0, 1), x @ PLAIN
    l = grey(x, **kw)
    if dark:
        l = l * (1 - dark * step(.40, 1.30, RAD))
    y = paint(l, pal)
    chroma = x - (x @ PLAIN)[..., None]
    return np.clip(y + keep * chroma * (.35 + l[..., None]), 0, 1), l


# ------------------------------------------------------------------ one frame turned into something else (death's side only)
def white(l):
    return NIGHT + (INK - NIGHT) * np.clip(l, 0, 1)[..., None]


def hard(l, cut=.42, soft=.05):
    return white(step(cut - soft, cut + soft, l))


def lines(l, f=0):
    """Etched: only the drawing, in thin white lines on black."""
    g = l.astype(np.float32)
    for _ in range(3):
        g = cv2.bilateralFilter(g, 9, .20, 6)
    g = cv2.resize(blur(g, 1.4), (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)
    e = cv2.Canny((np.clip(g, 0, 1) * 255).astype(np.uint8), 34, 96, L2gradient=True)
    n, lab, st, _ = cv2.connectedComponentsWithStats(e, connectivity=8)
    keep_ = st[:, cv2.CC_STAT_AREA] > 90          # specks are not drawing
    keep_[0] = False
    e = cv2.dilate((keep_[lab] * 255).astype(np.uint8), np.ones((3, 3), np.uint8))
    e = cv2.resize(e, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return white(np.clip(e * 1.25, 0, 1) * (.45 + .55 * step(.05, .6, blur(l, 14))))


def dots(l, f=0, cell=10):
    """Rows of dots, each as large as the picture is bright there."""
    small = cv2.resize(blur(l, cell / 3), (W // cell, H // cell), interpolation=cv2.INTER_AREA)
    gy, gx = (YY // cell).astype(int), ((XX + (YY // cell % 2) * cell / 2) // cell).astype(int)
    v = small[np.clip(gy, 0, small.shape[0] - 1), np.clip(gx, 0, small.shape[1] - 1)]
    dx, dy = (XX + (YY // cell % 2) * cell / 2) % cell - cell / 2 + .5, YY % cell - cell / 2 + .5
    r = np.sqrt(np.clip(v, 0, 1)) * cell * .68
    return white(step(-.7, .7, r - np.sqrt(dx * dx + dy * dy)))


def waves(l, f=0, gap=13, rise=30):
    """Engraved: white lines across the frame, lifted where the picture is bright."""
    s = blur(l, 5)
    im = np.zeros((H, W), np.uint8)
    xs = np.arange(0, W, 3)
    for y0 in range(gap // 2, H + rise, gap):
        row = s[min(y0, H - 1), xs]
        pts = np.stack([xs * 16, (y0 - row * rise) * 16], -1).round().astype(np.int32)
        cv2.polylines(im, [pts[:, None]], False, 255, 2 + int(row.mean() > .35), cv2.LINE_AA, 4)
    return white(im.astype(np.float32) / 255 * (.25 + .85 * step(.02, .4, s)))


def scratches(seed, many=60):
    def make():
        r = np.random.default_rng(seed)
        im = np.zeros((H * 2, W * 2), np.uint8)
        for _ in range(many):
            x, y, n, a = r.uniform(0, 2 * W), r.uniform(0, 2 * H), r.uniform(20, 700), r.normal(math.pi / 2, .5)
            p2 = (int(x + n * math.cos(a)), int(y + n * math.sin(a)))
            cv2.line(im, (int(x), int(y)), p2, int(r.uniform(60, 255)), 1, cv2.LINE_AA)
        for _ in range(many * 14):
            cv2.circle(im, (int(r.uniform(0, 2 * W)), int(r.uniform(0, 2 * H))), int(r.choice([1, 1, 1, 2, 3])), int(r.uniform(60, 255)), -1, cv2.LINE_AA)
        return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return once(("scratch", seed, many), make)


def edge_of_plate(seed, inset=14, round_=26):
    """1 inside a film's frame, 0 outside, with a worn edge."""
    def make():
        qx, qy = np.abs(XX - CX) - (CX - inset - round_), np.abs(YY - CY) - (CY - inset - round_)
        far = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - round_
        return step(2.5, -2.5, far + (cloud(seed, (60, 120, 240)) - .5) * 9)
    return once(("plate", seed, inset, round_), make)


def negative(l, f=0):
    """A pale negative on a scratched plate."""
    p = cloud(901, (3, 6, 90, 200))
    v = .74 - .62 * l + .22 * (p - .5) + .30 * scratches(17, 110) - .10 * step(.7, 1.35, RAD)
    e = edge_of_plate(31, 10, 6)
    return white(v * e * .92 + .02)


def filmed(l, f=0):
    """A blue print in a film's frame."""
    e = edge_of_plate(47)
    rim = np.clip(blur(e, 1.2) * (1 - blur(e, 1.2)) * 4, 0, 1) * step(.35, .7, cloud(48, (40, 90, 180)))
    x = paint(np.clip(l * .95 + .06 + .12 * scratches(23, 30), 0, 1), "blue")
    return np.clip(x * e[..., None] + rim[..., None] * INK * .8, 0, 1)


def torn(x, f=0, many=9, far=150):
    """Bands of the picture moved aside, clean at their edges."""
    r = np.random.default_rng(700 + int(f))
    cuts = np.sort(np.concatenate([[0, H], r.integers(20, H - 20, many)]))
    y = x.copy()
    for a, b in zip(cuts[:-1], cuts[1:]):
        if r.random() < .62:
            y[a:b] = np.roll(x[a:b], int(r.normal(0, far)), axis=1)
    return y


def taped(x, f=0):
    """A tape's own lines: every third one dark, and static at the foot."""
    r = np.random.default_rng(900 + int(f))
    y = x * (1 - .32 * (YY.astype(int) % 3 == 0))[..., None]
    foot = H - 46
    n = (cv2.resize(r.random((23, 360)).astype(np.float32), (W, H - foot), interpolation=cv2.INTER_NEAREST) > .55)[..., None]
    y[foot:] = NIGHT + (INK - NIGHT) * n * .72
    return y


def burst(x, reach=.13, part=.012):
    """Out from the centre, the colours parting at the edges. Once in the film, on the skull, at the drop. It is short, and
    `drop` holds it to the bone, so that it is a blow and never beams of light."""
    acc, n = np.zeros_like(x), 26
    for i in range(n):
        z = 1 + reach * i / n
        for c in range(3):
            zc = z * (1 + part * (c - 1) * (1 + 3 * i / n))
            m = np.float32([[zc, 0, CX - zc * CX], [0, zc, CY - zc * CY]])
            acc[..., c] += cv2.warpAffine(x[..., c], m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101) * (1.5 - i / n)
    return np.clip(acc / n * 1.25, 0, 1)


# ------------------------------------------------------------------ type: DM Sans only
def font(weight, px):
    return once(("font", weight, px), lambda: ImageFont.truetype(os.path.join(WORK, "fonts", "DMSans-%d.ttf" % weight), px))


SMALL = 42          # the small words' size, px
GAP = 140           # from word to word at most


def word_mask(items, ss=2):
    """items: (text, font weight, size, x centre, baseline y, outline width or 0). Drawn at twice the size, brought down."""
    im = Image.new("L", (W * ss, H * ss), 0)
    d = ImageDraw.Draw(im)
    for text, weight, size, x, y, line in items:
        f = font(weight, int(size * ss))
        if line:
            solid = Image.new("L", im.size, 0)
            ImageDraw.Draw(solid).text((x * ss, y * ss), text, font=f, fill=255, anchor="ms")
            a = np.asarray(solid)
            k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(line * ss) // 2 * 1 + 1,) * 2)
            ring = cv2.subtract(cv2.dilate(a, k), a)
            im = Image.fromarray(np.maximum(np.asarray(im), ring))
            d = ImageDraw.Draw(im)
        else:
            d.text((x * ss, y * ss), text, font=f, fill=255, anchor="ms")
    return cv2.resize(np.asarray(im), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def row(words, y):
    """A line of small words spread wide, centred on the frame as it stands."""
    f = font(500, SMALL)
    ws = [f.getlength(w) for w in words]
    gap = min(GAP, (980 - sum(ws)) / max(1, len(words) - 1))
    x = CX - (sum(ws) + gap * (len(words) - 1)) / 2
    out = []
    for w, n in zip(words, ws):
        out.append((w, 500, SMALL, x + n / 2, y, 0))
        x += n + gap
    return out


def big(word, y, track, line=0, size=112):
    """A heavy word, letter by letter, its letters `track` px apart."""
    f = font(900, size)
    ws = [f.getlength(c) for c in word]
    x = CX - (sum(ws) + track * (len(word) - 1)) / 2
    out = []
    for c, n in zip(word, ws):
        out.append((c, 900, size, x + n / 2, y, line))
        x += n + track
    return out


MIDDLE = 555         # the small words' baseline, across the eyes' foot
ABOVE, BELOW = 466, 668          # where they stand when a heavy word is between them
HEAVY = 581


def set_words(x, items, alpha=1.0):
    """White, with a thin dark edge so a small word reads where it crosses the bright bone."""
    if not items:
        return x
    m = word_mask(items) * alpha
    halo = np.clip(blur(m, 4.5) * 3.0, 0, 1)[..., None]
    return x * (1 - .86 * halo * (1 - m[..., None])) * (1 - m[..., None]) + INK * m[..., None]


# Our four lines, each word at the frame the reference's word arrives (reference: RECORD.md). A priest reads them before
# he posts. (first frame, last frame, words with their frames, baseline)
LINES = [
    (4, 42, [("when", 4), ("an", 8)], ABOVE),
    (21, 42, [("Christian", 21), ("dies", 24)], BELOW),
    (51, 97, [("his", 51), ("body", 51), ("is", 57), ("laid", 63), ("facing", 69), ("east", 78)], MIDDLE),
    (100, 142, [("so", 100), ("when", 100), ("the", 102), ("dead", 104), ("are", 108), ("raised", 110)], ABOVE - 68),
    (116, 142, [("he", 116), ("rises", 119), ("facing", 124)], ABOVE),
    (153, 206, [("the", 153), ("cross", 154), ("in", 160), ("his", 164), ("hands", 169)], MIDDLE),
]
HEAVIES = [(12, 44, "ORTHODOX"), (132, 149, "CHRIST")]


def heavy(f):
    for a, b, word in HEAVIES:
        if a <= f < b:
            k = f - a
            first, rate = (-6, 0) if k < 1 else ((26, 1.0) if word == "ORTHODOX" else (52, 2.2))
            line = 5 if k >= 1 and (int(k) // 3) % 2 == 1 else 0       # solid, then a thin outline, every three frames
            return big(word, HEAVY, first + rate * max(0, k - 1), line)
    return []


def words(f):
    """The small words and the heavy one showing at this frame."""
    small = []
    for a, b, ws, y in LINES:
        if a <= f <= b:
            small += row([w for w, at in ws if at <= f], y)
    return small, heavy(f)


# ------------------------------------------------------------------ the opening: Adam's skull, out of the dark
def skull_cut():
    """The skull lifted off its table (de Champaigne), once."""
    def make():
        path = os.path.join(WORK, "masks", "skull.png")
        if not os.path.exists(path):
            img = (pic("skull")[::4, ::4] * 255).astype(np.uint8)
            h, w = img.shape[:2]
            m = np.full((h, w), cv2.GC_BGD, np.uint8)
            top = (int(.487 * w), int(.44 * h))
            cv2.ellipse(m, top, (int(.205 * w), int(.262 * h)), 0, 0, 360, cv2.GC_PR_BGD, -1)
            cv2.ellipse(m, top, (int(.168 * w), int(.228 * h)), 0, 0, 360, cv2.GC_PR_FGD, -1)
            cv2.ellipse(m, top, (int(.14 * w), int(.19 * h)), 0, 0, 360, cv2.GC_FGD, -1)
            cv2.grabCut(img[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
            a = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
            a[int(.632 * h):] = 0
            jaw = [(.330, .60), (.345, .625), (.370, .635), (.374, .66), (.379, .70), (.384, .74), (.389, .77), (.394, .782), (.405, .788),
                   (.418, .793), (.43, .802), (.445, .814), (.46, .825), (.475, .834), (.49, .840), (.505, .844), (.53, .846), (.55, .844),
                   (.57, .838), (.585, .828), (.60, .816), (.615, .80), (.628, .782), (.636, .76), (.637, .70), (.640, .635), (.655, .60)]
            cv2.fillPoly(a, [np.int32([(x * w, y * h) for x, y in jaw])], 255)       # traced by eye along the bone
            n, lab, st, _ = cv2.connectedComponentsWithStats(a)
            a = np.where(lab == 1 + int(np.argmax(st[1:, 4])), 255, 0).astype(np.uint8)
            a = cv2.morphologyEx(cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
            cv2.imwrite(path, cv2.resize(a, pic("skull").shape[1::-1], interpolation=cv2.INTER_CUBIC))
        return blur(cv2.erode(cv2.imread(path, 0), np.ones((15, 15), np.uint8)).astype(np.float32) / 255, 5)
    return once("skull-cut", make)


def plaster():
    """The cracks of a real wall (the blue ground of a fresco at Decani), for the bone's worn face."""
    def make():
        p = pic("trumpet")[330:790, 0:460] @ PLAIN
        p = cv2.resize(p, (W, H), interpolation=cv2.INTER_CUBIC)
        p = p - blur(p, 22)
        return np.clip(p / (3.2 * p.std()), -1, 1).astype(np.float32)
    return once("plaster", make)


SKULL_AT = (.487, .565, .60)
SKULL_DRAW = .99885       # it draws back at one steady rate


def skull_grey(f):
    """The bone in one tone on black, as a painted mask: its lights flake like old plaster, its hollows are night."""
    z = 1.10 * SKULL_DRAW ** f
    m = framing("skull", SKULL_AT, zoom=z, turn=.006 * f)
    x = lay("skull", m)
    cut = cv2.warpAffine(skull_cut(), m, (W, H), flags=cv2.INTER_LINEAR)
    l = x @ np.float32([.45, .45, .10])
    l = np.clip(l / .52, 0, 1.2)
    l = l + .75 * (l - blur(l, 40)) + .8 * (l - blur(l, 10)) + 1.1 * (l - blur(l, 1.8))
    worn = plaster()
    l = curve(np.clip(l, 0, 1.1), .40, 7.0)
    flake = step(-.50, .12, 1.1 * worn + 1.5 * (l - .36) + 1.5 * (cloud(5, (9, 22, 60, 140)) - .52))
    return np.clip(l * (.16 + .84 * flake) * (1 + .26 * worn) * cut, 0, 1), cut


def out_of_dark(f):
    """How much of it has come: in grains, the right side last."""
    field = .52 * cloud(61, (6, 14, 40, 110, 260)) + .48 * step(-.55, .75, (XX - CX) / CX)
    t = .30 + .012 * f
    return step(t + .10, t - .10, field) * (.86 + .14 * step(0, 90, f)) + .10


def skull(f):
    l, cut = skull_grey(f)
    soft = 6 * (1 - f / 52)
    if soft > .4:
        l = blur(l, soft)
    l = l * np.clip(out_of_dark(f), 0, 1)
    dust = scratches(71, 6) * step(.5, .9, cloud(72, (4, 9))) * .5
    return paint(np.clip(l + dust * (1 - cut), 0, 1), "cold"), l


# ------------------------------------------------------------------ cards
def leader(f=0):
    """A film's leader: blank tape, and the verse of the opened tombs, Matthew 27:52, stamped on its side."""
    l = np.zeros((H, W), np.float32) + .03 + .10 * scratches(81, 24)
    def tape(x0, y0, x1, y1, seed):
        n = (cloud(seed, (30, 80, 200)) - .5) * 14
        return step(2, -2, np.maximum(np.maximum(x0 - XX, XX - x1), np.maximum(y0 - YY, YY - y1)) + n)
    l = np.maximum(l, tape(-40, 520, 1030, 748, 82) * (.97 - .22 * scratches(83, 40)))
    l = np.maximum(l, tape(300, 700, 600, 1120, 84) * .97)
    l = np.maximum(l, tape(-40, 860, 890, 1120, 85) * (.97 - .15 * scratches(86, 40)))
    im = Image.new("L", (H, W), 0)
    ImageDraw.Draw(im).text((110, 380), "27 52", font=font(500, 96), fill=255)
    return white(np.maximum(l, np.asarray(im.rotate(-90, expand=True).resize((W, H))).astype(np.float32) / 255 * .93))


def label(f=0):
    """The seal on the tomb, as a dispatch label. The day after the burial, so the second (Matthew 27:62-66)."""
    im = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    for y in (86, 292, 742, 1010):
        d.line((0, y, W, y), fill=235, width=5 if y in (86, 742) else 3)
    d.line((400, 292, 400, 742), fill=235, width=3)
    d.text((54, 118), "SEALED", font=font(900, 150), fill=255)
    d.text((54, 322), "Day", font=font(500, 50), fill=235)
    d.text((446, 322), "Matthew", font=font(500, 50), fill=235)
    d.text((54, 418), "2", font=font(900, 260), fill=255)
    d.text((446, 442), "27:66", font=font(900, 210), fill=255)
    d.text((54, 778), "sealing the stone,", font=font(700, 84), fill=255)
    d.text((54, 880), "and setting a watch", font=font(700, 84), fill=255)
    a = np.asarray(im.rotate(-1.2, resample=Image.BICUBIC)).astype(np.float32) / 255
    p = .985 - .05 * cloud(91, (3, 7, 120)) - .20 * scratches(92, 20) - .10 * step(1080 * .69, 1080 * .70, YY) * cloud(93, (30, 90))
    return white(np.clip(p - a * .95, 0, 1))


def crosses(f=0):
    """The dark crosses on St Gregory the Theologian's white stole (Chora, Constantinople), in hard black and white."""
    x = lay("gregory", framing("gregory", (.9640, .9310, .0560)))
    return hard(blur(x @ PLAIN, 4), .20, .03)


def dust(f=0):
    """An empty plate: only the scratches and the dust that lie on it, thicker toward the foot."""
    low = step(.35, 1.05, YY / H + .22 * (cloud(35, (3, 8, 40)) - .5))
    return white(.02 + .50 * scratches(33, 34) * cloud(34, (5, 11)) + .60 * low * np.clip(cloud(36, (160, 300, 520)) - .60, 0, 1) * 1.6)


# ------------------------------------------------------------------ the shots
FLAT = {  # icons, frescoes and mosaics: framed, lit and toned, never given depth
    "asleep", "sealing", "lyaeus", "soldier", "tryphon", "linen", "hewn", "sea", "shrouds", "stone", "whiteangel", "trumpet",
    "beasts", "marys", "theodore", "sinai", "lance", "baptism", "seraph", "keys", "bound", "dome", "archangel", "chora", "adam",
    "dead", "righteous", "trumpet2", "risen", "gregory", "furnace",
}


def still(key, at, zoom=.004, turn=0.0, slide=(0.0, 0.0), near=None, far=.002, **look):
    """A shot: a picture, framed; a steady move; the look. near: it is a painting or a photograph, moved in depth."""
    def draw(k):
        if near is not None:
            x = scene(key, at, k, near, far, slide)
        else:
            x = lay(key, framing(key, at, zoom=(1 + zoom) ** k, turn=turn * k, shift=(slide[0] * k, slide[1] * k)))
        return x
    draw.look = look
    return draw


def light(a, b, t):
    """From one picture to the next through light: the new one comes with its own lights first and its darks last, each
    part whole when it comes, so there is never a grey, half-seen picture."""
    t = float(np.clip(t, 0, 1))
    bright = blur(b @ PLAIN, 7)
    lo, hi = np.percentile(bright[::4, ::4], (3, 97))
    order = 1 - np.clip((bright - lo) / max(1e-4, hi - lo), 0, 1)
    w = step(order - .16, order + .16, -.16 + 1.32 * t)[..., None]
    return np.clip(a * (1 - w) + b * w, 0, 1)


RED = dict(film=REDFILM)
SHOTS = [
    # first, last, name, picture (or a card), {frame: treatment}, {frame: light}
    (0, 162, "skull", None, {}, {}),
    (163, 168, "drop", None, {}, {}),
    (169, 174, "asleep", still("asleep", (.62, .485, .74), mid=.50, con=7), {169: "taped", 171: "lines", 173: "hard", 174: "negative"}, {}),
    (175, 179, "deathhead", still("deathhead", (.5, .47, .86), near=.012, far=.002, mid=.42, con=7, keep=0, clear=.6, dark=0), {175: "hard", 177: "lines", 178: "torn", 179: "filmed"}, {}),
    (180, 180, "dust", dust, {}, {}),
    (181, 182, "cecco", still("cecco", (.70, .735, .56), near=.012, mid=.42, con=8), {182: "hard"}, {}),
    (183, 187, "grunewald", still("grunewald", (.345, .845, .56), near=.014, mid=.46, con=7), {184: "taped", 185: "waves", 187: "lines"}, {}),
    (188, 188, "lyaeus", still("lyaeus", (.68, .52, .60), mid=.46, con=7), {188: "filmed"}, {}),
    (189, 189, "crosses", crosses, {}, {}),
    (190, 194, "soldier", still("soldier", (.36, .235, .52), mid=.50, con=7), {190: "negative", 192: "lines", 194: "dots"}, {}),
    (195, 201, "ge", still("ge", (.70, .40, .42), near=.010, far=.003, mid=.34, con=7, clear=.5, sharp=1.2), {196: "filmed", 198: "hard", 200: "waves"}, {}),
    (202, 206, "seal", None, {}, {}),
    (207, 207, "label", label, {}, {}),
    (208, 226, "tryphon", still("tryphon", (.30, .44, .53), zoom=.002, mid=.52, con=7, **RED), {}, {}),
    (227, 231, "linen", still("linen", (.66, .56, .64), zoom=.004, mid=.60, con=7, pal="slate", **RED), {}, {230: 1.75}),
    (232, 234, "twilight", still("twilight", (.47, .54, .49), near=.012, far=.004, mid=.44, con=8, pal="warm", keep=.18), {}, {232: 1.35}),
    (235, 246, "grabarka", still("grabarka", (.58, .5, .75), near=.012, far=.002, mid=.60, con=7, pal="slate", keep=0), {}, {245: 2.0, 246: 1.6}),
    (247, 253, "bones", still("bones", (.47, .55, .66), near=.010, far=.002, mid=.47, con=8, pal="slate", clear=.7), {}, {}),
    (254, 256, "hewn", still("hewn", (.5, .45, .8), mid=.54, con=7, pal="slate"), {}, {}),
    (257, 260, "kuindzhi", still("kuindzhi", (.47, .60, .52), near=.010, far=.003, mid=.34, con=7, pal="slate", keep=0, clear=.35, clean=.06), {}, {}),
    (261, 265, "jonah", still("jonah", (.47, .535, .99), near=.010, far=.0, mid=.50, con=6, pal="cold", clear=.5, dark=0), {}, {}),
    (266, 272, "sea", still("sea", (.605, .335, .54), zoom=.006, mid=.50, con=7, clean=.04, film=BLUEFILM), {267: "taped", 268: "torn", 269: "lines", 270: "day3", 271: "hard", 272: "negative"}, {}),
    (273, 281, "shrouds", still("shrouds", (.31, .5, .585), zoom=.004, mid=.44, con=6.5, keep=.05, **RED), {}, {}),
    (282, 309, "panels", None, {}, {}),
    (310, 310, "jerusalem", still("jerusalem", (.44, .45, .64), near=.01, mid=.55, con=7, pal="slate"), {}, {}),
    (311, 315, "whiteangel", still("whiteangel", (.52, .40, .98), zoom=.004, mid=.52, con=6, pal="slate"), {}, {315: 1.7}),
    (316, 324, "storm", still("storm", (.48, .5, .667), near=.008, far=.004, mid=.40, con=7, pal="blue", keep=0), {}, {317: 1.9, 318: 1.6, 321: 1.3}),
    (325, 332, "trumpet", still("trumpet", (.40, .56, .66), zoom=.004, slide=(1.2, 0), mid=.56, con=7, pal="blue", **RED), {}, {}),
    (333, 334, "beasts", still("beasts", (.38, .42, .46), mid=.50, con=7, pal="slate", **RED), {}, {}),
    (335, 339, "tanner", still("tanner", (.27, .66, .38), near=.010, far=.003, mid=.50, con=7, pal="slate", keep=0, clean=.05), {}, {}),
    (340, 344, "burnand", still("burnand", (.34, .46, .54), near=.012, far=.002, mid=.52, con=6, pal="cold", keep=0), {}, {}),
    (345, 349, "theodore", still("theodore", (.53, .53, .47), zoom=.004, mid=.54, con=7, clean=.03, **RED), {}, {}),
    (350, 360, "tannertomb", still("tannertomb", (.64, .33, .74), near=.008, far=.002, mid=.36, con=7), {}, {351: 1.7}),
    (361, 368, "watch", None, {}, {}),
    (369, 384, "sinai", None, {}, {}),
    (385, 389, "lance", still("lance", (.5, .30, .96), zoom=.004, mid=.52, con=7, **RED), {}, {}),
    (390, 392, "falls", still("falls", (.62, .5, .667), near=.010, far=.003, mid=.50, con=6), {}, {}),
    (393, 403, "baptism", still("baptism", (.5, .5, .667), zoom=.003, mid=.58, con=7, **RED), {}, {}),
    (404, 404, "whiteframe", lambda f=0: white(np.ones((H, W), np.float32)), {}, {}),
    (405, 411, "seraph", still("seraph", (.45, .53, .62), zoom=.004, mid=.58, con=9), {}, {}),
    (412, 414, "keys", still("keys", (.80, .44, .52), mid=.44, con=10), {413: "hard"}, {}),
    (415, 418, "shepherd", still("shepherd", (.52, .30, .62), near=.010, far=.0, mid=.52, con=6.5, clear=.5, dark=0), {}, {}),
    (419, 423, "bound", still("bound", (.56, .47, .667), zoom=.004, turn=.15, mid=.50, con=7), {}, {}),
    (424, 428, "doors", still("keys", (.42, .58, .56), zoom=.006, mid=.55, con=7, pal="blue"), {}, {}),
    (429, 430, "graves", still("graves", (.55, .52, .9), near=.012, far=.002, mid=.52, con=7), {}, {}),
    (431, 442, "grasscross", still("grasscross", (.50, .43, .98), near=.010, far=.002, mid=.50, con=7, pal="slate", keep=0), {440: "hard", 441: "dots", 442: "lines"}, {}),
    (443, 444, "whiteout", lambda f=0: white(np.ones((H, W), np.float32)), {}, {}),
    (445, 462, "candles", still("candles", (.62, .5, .667), near=.006, far=.002, slide=(-1.0, 0), mid=.52, con=7, pal="blue", keep=.10), {}, {}),
    (463, 467, "hand", still("hand", (.50, .5, .66), near=.006, far=.002, mid=.26, con=6, pal="cold", keep=.0, clear=.4, clean=.05), {}, {}),
    (468, 472, "darmstadt", still("darmstadt", (.53, .33, .44), near=.008, far=.002, mid=.52, con=7), {}, {472: 1.7}),
    (473, 482, "dome", still("dome", (.5, .5, .667), zoom=.004, turn=.25, mid=.62, con=8), {}, {}),
    (483, 487, "archangel", still("archangel", (.42, .5, .66), zoom=.004, mid=.52, con=7, pal="warm", keep=.35), {}, {}),
    (488, 490, "grabcandle", still("grabcandle", (.55, .5, .62), near=.008, mid=.42, con=7, pal="warm", keep=.25), {}, {}),
    (491, 497, "levitan", still("levitan", (.34, .66, .56), near=.010, far=.003, mid=.58, con=7), {}, {}),
    (498, 500, "grunface", still("grunface", (.5, .42, .70), zoom=.006, pal="own", keep=.52), {}, {}),
    (501, 502, "irondoor", still("irondoor", (.5, .38, .98), near=.008, mid=.50, con=7), {}, {}),
    (503, 503, "wrist", still("chora", (.392, .485, .115), mid=.55, con=7, pal="slate"), {}, {}),
    (504, 505, "adam", still("adam", (.36, .47, .58), mid=.60, con=7, pal="slate"), {}, {}),
    (506, 509, "eve", still("chora", (.665, .455, .19), zoom=.005, mid=.50, con=7), {}, {}),
    (510, 513, "dead", still("dead", (.68, .45, .56), zoom=.005, mid=.58, con=7), {}, {}),
    (514, 516, "righteous", still("righteous", (.46, .60, .58), zoom=.005, mid=.60, con=7, **RED), {}, {}),
    (517, 519, "trumpet2", still("trumpet2", (.56, .56, .64), zoom=.004, mid=.58, con=7, pal="blue", **RED), {}, {}),
    (520, 522, "chora", still("chora", (.505, .40, .24), zoom=.004, mid=.56, con=7, pal="blue"), {}, {}),
    (523, 572, "end", None, {}, {}),
]
MUST_STAY_WHOLE = {"tryphon", "linen", "stone", "whiteangel", "trumpet", "marys", "theodore", "sinai", "lance", "baptism",
                   "seraph", "dome", "archangel", "chora", "adam", "dead", "righteous", "trumpet2", "risen", "grunface", "shepherd",
                   "furnace"}
# Still 54, 24.90 to 25.05 s: he chooses between the painting that stands in SHOTS and this one (board/54.jpg).
FURNACE = (498, 500, "furnace", still("furnace", (.512, .455, .60), zoom=.006, mid=.61, con=6.8, pal="warm", keep=.82, clear=.40, sharp=.35,
                                      dark=.5, film=GREENFILM), {}, {})
for _s in SHOTS + [FURNACE]:
    assert _s[2] not in MUST_STAY_WHOLE or not _s[4], _s[2] + " is holy: no treatment falls on it"


def treat(name, x, l, f):
    if name == "hard":
        return hard(l)
    if name in ("lines", "dots", "waves", "negative", "filmed"):
        return globals()[name](l, f)
    if name == "torn":
        return torn(x, f)
    if name == "taped":
        return taped(torn(x, f, 5, 30), f)
    if name == "day3":
        y = paint(np.clip(l * .9 + .08, 0, 1), "blue") * np.float32([.8, 1.0, 1.15])
        return set_words(taped(y, f), [("DAY 3", 700, 118, 250, 205, 0)])
    raise KeyError(name)


def shown(shot, f):
    """A shot at a frame: its picture, its look, its light, and what that one frame is turned into."""
    first, last, name, draw, treats, lit = shot
    if not hasattr(draw, "look"):
        return draw(f)
    look = dict(draw.look)
    pal, keep = look.pop("pal", "cold"), look.pop("keep", .10)
    fi = int(f)
    x, l = tone(draw(f - first), pal=pal, keep=keep, gain=lit.get(fi, 1.0), **look)
    return treat(treats[fi], x, l, fi) if fi in treats else x


BY_NAME = {s[2]: s for s in SHOTS}


def choose(shot):
    """Put a shot in the place of the one that begins at the same frame."""
    i = next(i for i, s in enumerate(SHOTS) if s[0] == shot[0])
    assert SHOTS[i][1] == shot[1], "the two must be of one length"
    SHOTS[i] = BY_NAME[shot[2]] = shot


def drop(f):
    """Six frames on the skull as the drum falls: cut in slices, out from the centre, in bands, as a negative, dark with
    a first red, then a blank leader."""
    x, l = skull(f)
    fi = int(f)
    if fi == 163:
        return torn(x, 3, 26, 26)
    if fi == 164:
        e, (g, cut) = edge_of_plate(61, 12, 4), skull_grey(f)
        bone = blur(cv2.dilate(cut.astype(np.float32), np.ones((25, 25), np.uint8)), 9)[..., None]
        return (NIGHT * (1 - bone) + burst(paint(blur(g, 1.2), "cold")) * bone) * e[..., None] + (blur(e, 1.0) * (1 - blur(e, 1.0)) * 3)[..., None] * INK * .6
    if fi == 165:
        return torn(x, 7, 6, 190)
    if fi == 166:
        return negative(l * 1.15, fi)
    if fi == 167:
        y = paint(l * .62, "cold")
        red = (step(.50, .62, cloud(77, (7, 18, 48, 120))) * step(.10, .45, l))[..., None]      # on the bone alone
        return taped(np.clip(y * (1 - red) + y * np.float32([1.30, .30, .28]) * red, 0, 1), fi)
    return leader()


def sealed(f):
    """Five frames on the guarded stone, each turned into something else."""
    fi = int(f)
    x, l = tone(still("sealing", (.55, .60, .80))(fi - 202), con=8, mid=.5)
    x2, l2 = tone(still("deathhead", (.5, .43, .5), near=.01)(fi - 202), con=8, mid=.42, keep=0, dark=0)
    return {202: lambda: hard(l), 203: lambda: dots(l, fi, 9), 204: lambda: lines(l, fi), 205: lambda: waves(l2, fi), 206: lambda: lines(l2, fi)}[fi]()


def watched(f):
    """Eight frames on the watch at the tomb, each its own."""
    fi = int(f)
    a, la = tone(still("grunewald", (.62, .80, .52), near=.01)(fi - 361), con=8, mid=.44)
    b, lb = tone(still("asleep", (.80, .47, .5))(fi - 361), con=8, mid=.52)
    c, lc = tone(still("deathhead", (.5, .42, .62), near=.01)(fi - 361), con=8, mid=.58, keep=0, dark=0)
    return {361: lambda: a, 362: lambda: taped(b, fi), 363: lambda: hard(lb), 364: lambda: negative(lb, fi), 365: lambda: waves(la, fi),
            366: lambda: lines(la, fi), 367: lambda: taped(dust(), fi), 368: lambda: torn(c, fi, 5, 90)}[fi]()


def sinai(f):
    """Black, one dim glimpse, then the face held: the oldest icon of Christ, in the dark, its eyes lit."""
    fi = int(f)
    if fi < 374 and fi != 371:
        return white(np.zeros((H, W), np.float32))
    z = 1.004 ** (f - 371)
    x = lay("sinai", framing("sinai", (.445, .268, .60), zoom=z))
    l = grey(x, mid=.50, con=5.0, clear=.7, sharp=1.0)
    # the light falls on the eyes and the brow, and leaves the rest to the dark: the picture's own light, held down
    eyes = np.exp(-(((XX - CX) / 520) ** 2 + ((YY - 500) / 300) ** 2) ** 1.3)
    fall = np.clip(.10 + .98 * eyes, 0, 1) * (1 - .9 * step(.78, 1.12, np.abs(XX - CX) / CX))
    l = l * fall * (.42 if fi == 371 else 1.0)
    y = paint(np.clip(l, 0, 1), "cold")
    return np.clip(y + .16 * (x - (x @ PLAIN)[..., None]) * l[..., None], 0, 1)


PANEL_TILT = -1.1


def panel(key, at, top, height, look, tilt, dx=0.0):
    """One picture in a tilted panel across the frame. at = (centre x, centre y, width shown), in parts of the picture."""
    h, w = pic(key).shape[:2]
    z, r = W / (at[2] * w), math.radians(tilt)
    a_, b_ = z * math.cos(r), z * math.sin(r)
    mid = top + height / 2
    m = np.float32([[a_, -b_, CX - a_ * at[0] * w + b_ * at[1] * h], [b_, a_, mid - b_ * at[0] * w - a_ * at[1] * h]])
    v = (YY - mid) * math.cos(r) - (XX - CX) * math.sin(r)
    a = step(1.2, -1.2, np.abs(v) - height / 2)
    seen = np.abs(v) < height / 2 + 30
    x = lay(key, m)
    x = np.where(seen[..., None], x, x[seen].mean(0))      # only what the panel shows sets its contrast
    x, _ = tone(x, dark=0, **look)
    if dx:
        d = int(dx)
        x, a = np.roll(x, d, axis=1), np.roll(a, d, axis=1)
        if d > 0:
            a[:, :d] = 0
        else:
            a[:, d:] = 0
    return x, a


def panels(f):
    """Two prints slide in over the dead in their shrouds, then lie still for a second: the two Marys who sat by the
    tomb (Matthew 27:61), and the angel who sat on the stone (Matthew 28:2). The next picture carries them off."""
    fi = int(f)
    base = shown(BY_NAME["shrouds"], min(f, 285)) if fi < 286 else white(np.zeros((H, W), np.float32))
    if fi == 286:
        return base
    k = max(0.0, f - 287)
    if fi < 286:
        into = 1 - (f - 281) / 5
        dx1, dx2 = -W * into, W * into
    elif fi < 306:
        dx1 = dx2 = 0
    else:
        dx1, dx2 = W * (f - 305) / 5, -W * (f - 305) / 5
        base = shown(BY_NAME["jerusalem"], 310)
    up, a1 = panel("marys", (.49, .53, .70 / 1.0025 ** k), -30, 574, dict(mid=.58, con=6.5, pal="cold", keep=.06, **RED), PANEL_TILT, dx1)
    lo, a2 = panel("stone", (.56, .665, .78 / 1.0025 ** k), 550, 566, dict(mid=.52, con=6.5, pal="slate", keep=.06, **RED), PANEL_TILT, dx2)
    for x, a in ((up, a1), (lo, a2)):
        shade = np.clip(blur(a, 16) - a, 0, 1)[..., None]
        base = base * (1 - .8 * shade)
        base = base * (1 - a[..., None]) + x * a[..., None]
    return base


# ------------------------------------------------------------------ the end: the skull as smoke, the red, and Christ risen
def flow(f, big_=42.0):
    """How far smoke has carried each point: slow curls, further with each frame."""
    a, b = cloud(301, (4, 9, 19)), cloud(302, (4, 9, 19))
    gx, gy = cv2.Sobel(a, cv2.CV_32F, 0, 1, ksize=5), -cv2.Sobel(a, cv2.CV_32F, 1, 0, ksize=5)
    hx, hy = cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=5), -cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=5)
    s = 1 / (np.abs(gx).mean() + 1e-6)
    return (gx + .5 * hx) * s * big_ * .35, (gy + .5 * hy) * s * big_ * .35


def smoke_skull(f):
    """The bone as smoke: carried along the curls, its lights drawn into threads, thinner as it goes."""
    k = f - 531
    l, cut = skull_grey(60)
    fx, fy = once("flow", lambda: flow(0))
    acc = np.zeros((H, W), np.float32)
    for i in range(14):
        t = (.25 + .035 * k) * i / 13
        acc += cv2.remap(l, XX + fx * t * 3, YY + fy * t * 3 + 26 * t, cv2.INTER_LINEAR) * (1.35 - .7 * i / 13)
    acc /= 14
    thread = acc + 1.6 * (acc - blur(acc, 3)) + .9 * (acc - blur(acc, 14))
    thin = step(-.06 + .020 * k, .30 + .022 * k, .55 * cloud(311, (5, 12, 30, 70)) + .45 * blur(cut, 30))
    return np.clip(thread * 1.35, 0, 1) * thin


def one_body(mask, start, end):
    """A mask as one body: the part of it that hangs together with where it starts, with no spots ahead of it and no holes
    left in it. start and end are what is surely in it and what is surely not."""
    def joined(m, seed):
        lab = cv2.connectedComponents(m.astype(np.uint8))[1]
        return np.isin(lab, np.setdiff1d(np.unique(lab[seed]), [0]))
    return ~joined(~joined(mask, start), end)


def carried(k):
    """Where the smoke of `smoke_skull` has carried each point by its k-th frame: what flows with it takes its curls."""
    fx, fy = once("flow", lambda: flow(0))
    t = .25 + .035 * k
    return XX + fx * t * 3, YY + fy * t * 3 + 26 * t


def red_tide(f, s):
    """The red comes from the right and below, and takes the bone: the Blood that falls on Adam's skull in the icons of the
    Crucifixion. It flows as one body, with no spots ahead of it, and its edge runs along the smoke's own threads (s)."""
    k = (f - 536) / 22
    field = .62 * (1 - XX / W) + .22 * (1 - YY / H) + .22 * (cloud(321, (4, 9, 22, 60)) - .5)
    field = cv2.remap(field, *carried(f - 531), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    right, left = np.s_[H // 2:, -1], np.s_[:H // 2, 0]
    near = blur(one_body(field < k, right, left).astype(np.float32), 4)
    return step(.44, .56, near + .9 * (np.clip(blur(s, .8), 0, 1) - .42) * near * (1 - near))


RISEN_AT = 552       # from here He is seen
FOOT = 984           # below this line the last frames are black, and the name stands there


def risen(f):
    """Christ risen (Decani, the middle of the fourteenth century), across the whole frame in His own gold and white:
    the one picture of the film in its full colour. Nothing in it is changed."""
    h, w = pic("risen").shape[:2]
    s = W / w * 1.0015 ** (f - RISEN_AT)
    m = np.float32([[s, 0, CX - s * .5 * w], [0, s, 490 - s * .44 * h]])
    x, _ = tone(np.clip(cv2.warpAffine(pic("risen"), m, (W, H), flags=cv2.INTER_CUBIC), 0, 1), pal="own", keep=1)
    x[FOOT:] = NIGHT
    return x


def name_plate(x, f, y=568, colour=INK, size=50):
    items = big("PURIFY", y, 11, 0, size)
    m = word_mask([(t, 700, s, a, b, o) for t, _, s, a, b, o in items])[..., None]
    return x * (1 - m) + colour * m


def end(f):
    fi = int(f)
    k = f - 523
    if fi < 529:                                    # the name in smoke, on black
        l, _ = skull_grey(60)
        puff = np.clip(cloud(331 + fi % 3, (4, 9, 20, 44, 90)) * 1.7 - .72, 0, 1) * step(.95, .25, np.hypot((XX - CX) / 420, (YY - CY - 90) / 380))
        x = paint(np.clip(puff * (.75 - .1 * k), 0, 1), "cold")
        return name_plate(x, f)
    if fi < 531:                                    # one white breath, the name in black
        return name_plate(white(np.ones((H, W), np.float32)), f, colour=NIGHT)
    s = smoke_skull(f)
    r = red_tide(f, s)[..., None]
    cold = paint(s, "smoke")
    blood = np.clip(NIGHT * (1 - s[..., None]) + s[..., None] * np.float32([.66, .045, .05]) + (s ** 3)[..., None] * np.float32([.13, .055, .05]), 0, 1)
    x = np.clip(cold * (1 - r) + blood * r, 0, 1)
    if f < RISEN_AT:
        return x
    t = float(np.clip((f - RISEN_AT + 1) / 9, 0, 1))
    away = np.sqrt(((XX - CX) / CX) ** 2 + ((YY - 200) / (CY * 1.2)) ** 2) / 1.68        # how far from His face: it is seen first
    burnt = .30 * cloud(341, (4, 10, 26, 60, 140)) + .70 * away < .20 + .80 * t
    burnt = one_body(burnt, np.s_[180:220, 520:560], np.s_[-1, :]) if t < .85 else burnt
    veil = 1 - step(.30, .70, blur(burnt.astype(np.float32), 5))[..., None]
    y = np.clip(risen(f) * (1 - veil) + x * veil, 0, 1)
    return name_plate(y, f, y=1047, size=36) if t >= .5 else y


# ------------------------------------------------------------------ a frame of the film
MADE = {"skull": lambda f: skull(f)[0], "drop": drop, "seal": sealed, "watch": watched, "sinai": sinai, "panels": panels, "end": end}


def focus_on(f):
    """How soft the shot of the cross still is: the focus comes in on it at one steady rate, and stays."""
    return max(0.0, 26 * (1 - (f - 208) / 10))


def frame(f):
    """The film at one of the reference's frames, whole or in between."""
    shot = next(s for s in SHOTS if s[0] <= int(f) <= s[1])
    name = shot[2]
    x = MADE[name](f) if name in MADE else shown(shot, f)
    if name == "tryphon" and focus_on(f) > .5:
        x = blur(x, focus_on(f))
    if name == "grabarka" and f < 241:              # out of the light on the horizon
        x = light(shown(BY_NAME["twilight"], f), x, (f - 234) / 7)
    if name == "baptism" and f < 401:               # out of the water
        x = light(shown(BY_NAME["falls"], f), x, (f - 392) / 9)
    if name == "grasscross" and f < 438:
        x = light(shown(BY_NAME["graves"], f), x, (f - 430) / 8)
    small, heavy_ = words(f)
    if name not in ("label",) and int(f) != 168:
        x = set_words(x, heavy_)
        x = set_words(x, small)
    if name not in ("whiteframe", "whiteout"):
        x = x + speck(f, .016)[..., None]
    return np.clip(x, 0, 1)


def save(x, path, quality=95):
    im = Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))
    im.save(path, quality=quality) if path.endswith("jpg") else im.save(path)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if sys.argv[1:2] == ["still"]:
        save(frame(float(sys.argv[2])), sys.argv[3])
    elif sys.argv[1:2] == ["sheet"]:
        cols, cell = int(sys.argv[2]), int(sys.argv[3])
        want = [int(v) for v in sys.argv[5:]] or [min(s[1], s[0] + max(1, (s[1] - s[0]) // 2)) for s in SHOTS]
        rows = (len(want) + cols - 1) // cols
        im = Image.new("RGB", (cols * cell, rows * (cell + 16)), (18, 18, 18))
        d = ImageDraw.Draw(im)
        for i, f in enumerate(want):
            t = Image.fromarray((frame(f) * 255).astype(np.uint8)).resize((cell - 4, cell - 4), Image.LANCZOS)
            px, py = i % cols * cell, i // cols * (cell + 16)
            im.paste(t, (px + 2, py + 15))
            d.text((px + 4, py + 2), "%d  %.2f  %s" % (f, f / RF, next(s for s in SHOTS if s[0] <= f <= s[1])[2]), fill=(255, 255, 90))
        im.save(sys.argv[4] if len(sys.argv) > 4 else os.path.join(OUT, "sheet.jpg"), quality=90)
