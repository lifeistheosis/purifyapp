"""Promo edit 7, the 2.0 drop trailer: its intro, a documentary cold open copied from a reference.

His word, 2026-12-07: "our reference is in the first clip attached. It's a documentary styled introductory video ...
this very smoky, very depth type of intro, and it starts off with this monitor showing multiple different scenes
... And then it cuts off abruptly from each clip. I want this part to really showcase a lot of news coverage ...
And then in the scene where it's typing in the key bar, in the search bar, and then you can see the different
graphics where it shows the frame of the screen, highlighting certain things, that we have to copy that design
1-to-1 ... this is just the intro".

The reference is Onyx Lumora's "The Philippines Corruption Crisis" (36.5 s, 1920x1080, 29.97 fps), measured in
RECORD.md: a monitor in a dark room behind smoke, a camera that draws back at one speed; the search field filmed
close and at a slant while the question is typed; Google's page; an article filmed close while a highlight is drawn
across a sentence; a quick run of the article's pages; a title that arrives through interference.

Ours keeps each of those, with our own matter: real broadcasts on the monitor (.promo/edit-7/clips), Google's own
page and the publishers' own pages (screens.mjs), and Purify's name at the end. Nothing on a page is drawn.

Where it is not the reference's, by his rules: every move runs at one steady speed (CLAUDE.md, "No bounce"), the
light is a soft pool with no beams, and the type is DM Sans. And by his word of 2026-12-07 on the opening ("make it
start in the frame of the computer, and then as it keeps switching, it zooms out slowly"): the camera starts with
the monitor's face filling the shot and draws back at one rate to the reference's wide framing, the room and the
glass drawn at each framing's own size (DRAWINGS, the camera, on_glass).

  python3 docs/plans/promo-edits/edit-7/edit.py --stills     # the storyboard's stills, and nothing else
  python3 docs/plans/promo-edits/edit-7/edit.py --frames 0 300 900   # single frames of the film, to check
  python3 docs/plans/promo-edits/edit-7/edit.py --sound      # the sound alone, in parts: the voices, the music, each effect, and their cue sheet
  python3 docs/plans/promo-edits/edit-7/edit.py --part 0 316 part.mkv   # one part of the film again (asked of the arbiter first)
  python3 docs/plans/promo-edits/edit-7/edit.py --join       # the parts and the sound into the master and its copies
  python3 docs/plans/promo-edits/edit-7/edit.py --picture    # the parts into the picture alone, while its sound is still to be mixed
  python3 docs/plans/promo-edits/edit-7/edit.py --render     # the master, with its sound (asked of the arbiter first)

The film's entry on the SSM board, with the desk where he changes the music and each sound effect, is board/
(entry.py, desk.js, desk.css; RECORD.md, "On the SSM board").
The same for his own video editor is pack.py: the film with the voices, and each sound as its own track.
"""
import json
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-7")
CLIPS = os.path.join(WORK, "clips")
WEB = os.path.join(WORK, "web")
OUT = os.path.join(WORK, "out")
FONTS = os.path.join(WORK, "assets")

W, H, FPS = 1920, 1080, 30
TOP, BOT = 108, 972      # the picture between the reference's black bars (2.22 to 1)
BEAT = 0.479             # the reference's pulse: 125 beats a minute, measured from its sound
RNG = np.random.default_rng(7)


# ------------------------------------------------------------------ small tools
def font(weight, size):
    return ImageFont.truetype(os.path.join(FONTS, "DMSans-%d.ttf" % weight), size)


def gauss(img, sigma):
    return img if sigma <= 0 else cv2.GaussianBlur(img, (0, 0), sigma)


def ramp(a, b, x):
    """0 below a, 1 above b, a straight line between: a steady change, never an eased one."""
    return np.clip((x - a) / (b - a), 0.0, 1.0)


def words(text, weight, size, tracking=0.0):
    """A line of DM Sans as a float mask, letters set one by one so the tracking is exact."""
    f = font(weight, size)
    widths = [f.getlength(ch) for ch in text]
    total = int(sum(widths) + tracking * max(0, len(text) - 1)) + 8
    asc, desc = f.getmetrics()
    im = Image.new("L", (total, asc + desc + 8), 0)
    d = ImageDraw.Draw(im)
    x = 4.0
    for ch, w in zip(text, widths):
        d.text((x, 4), ch, font=f, fill=255)
        x += w + tracking
    return np.asarray(im, np.float32) / 255.0


def put(dst, src, cx, cy, gain=1.0):
    """Add a mask to a float picture, centred on (cx, cy)."""
    h, w = src.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    xa, ya = max(0, x0), max(0, y0)
    xb, yb = min(dst.shape[1], x0 + w), min(dst.shape[0], y0 + h)
    if xb <= xa or yb <= ya:
        return
    part = src[ya - y0:yb - y0, xa - x0:xb - x0] * gain
    if dst.ndim == 3 and part.ndim == 2:
        part = part[..., None]
    dst[ya:yb, xa:xb] += part


def cloud(w, h, beta, seed):
    """Smoke as a field that tiles: noise whose spectrum falls with frequency, made in the frequency domain."""
    rng = np.random.default_rng(seed)
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.rfftfreq(w)[None, :]
    f = np.sqrt(fx * fx + fy * fy)
    f[0, 0] = 1.0
    spec = (rng.normal(size=(h, w // 2 + 1)) + 1j * rng.normal(size=(h, w // 2 + 1))) / f ** beta
    spec[0, 0] = 0
    n = np.fft.irfft2(spec, s=(h, w)).astype(np.float32)
    n -= n.min()
    return n / n.max()


def drift(tex, dx, dy, w, h):
    """A window of a tiling field, moved by (dx, dy)."""
    th, tw = tex.shape
    xs = (np.arange(w, dtype=np.float32) * (tw / w) + dx) % tw
    ys = (np.arange(h, dtype=np.float32) * (th / h) + dy) % th
    mx, my = np.meshgrid(xs, ys)
    return cv2.remap(tex, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)


# ------------------------------------------------------------------ the room
# Everything is placed as the reference's frame 150 shows it (its monitor 704 px wide in a 1920 frame), on a
# ground wide enough for the camera to draw back from. World = that view + (OX, OY).
WW, WH = 2560, 1440
OX, OY = (WW - W) // 2, (WH - H) // 2
SCREEN = (629, 403, 1301, 800)        # the glass, in view coordinates
BEZEL = (613, 387, 1317, 822)
K_FAR, K_MID, K_NEAR = 0.90, 1.00, 1.14   # how much each depth answers the camera: near things move more
HELD = (965.0, 600.0)                 # the point the reference's camera holds: the middle of the glass

# The room is drawn three times: (dots to a point of the view, the part of the view drawn as x0, y0, x1, y1). A
# framing takes the drawing that has at least a dot for each of its own, so no framing is a smaller drawing made
# bigger (the arbiter's reading of his word of 2026-12-07 on the opening: "Sharp at every framing: draw the room and
# the screen at each framing's own size, never a 1080p frame scaled up").
DRAWINGS = [
    (1.0, (-OX, -OY, W + OX, H + OY)),    # the whole ground, for the wide framings: as the first two cuts drew it
    (2.0, (-40, -40, W + 40, H + 50)),    # all that a framing up to twice as close can see
    (4.0, (430, 240, 1500, 900)),         # all that a framing closer than that can see
]
_PLASTER = []


def build_room(q=1.0, region=None):
    """The room's layers, at q dots to a point of the view, over `region` of it (the whole ground when none is given).

    Each layer is (own light, what the monitor's light adds, cover). Every place and size is given in the view's own
    points and every softening in them too, so the three drawings are one room at three finenesses."""
    x0, y0, x1, y1 = region or (-OX, -OY, W + OX, H + OY)
    cw, ch = int(round((x1 - x0) * q)), int(round((y1 - y0) * q))
    yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
    vx, vy = xx / q + x0, yy / q + y0               # view coordinates
    # The first drawing took its hard edges (the window's opening, the gap under each slat, the keys) at whole points
    # of the view, and filled a shape through the dots at its corners. A finer drawing keeps both: an edge is asked
    # of the whole point a dot lies in (px, py), and a shape reaches half a point past its corners (more).
    px, py = np.floor(vx + 0.5), np.floor(vy + 0.5)
    more = 0.5 - 0.5 / q

    def at(x, y):                                   # a point of the view as cv2 takes it with shift=4: sixteenths of a dot
        return (int(round((x - x0) * q * 16)), int(round((y - y0) * q * 16)))

    def box(img, ax, ay, bx, by, v, r=0):
        ax, ay, bx, by = ax - more, ay - more, bx + more, by + more
        if r <= 0:
            cv2.rectangle(img, at(ax, ay), at(bx, by), float(v), -1, cv2.LINE_AA, 4)
            return
        r += more
        cv2.rectangle(img, at(ax + r, ay), at(bx - r, by), float(v), -1, cv2.LINE_AA, 4)
        cv2.rectangle(img, at(ax, ay + r), at(bx, by - r), float(v), -1, cv2.LINE_AA, 4)
        for cx, cy in ((ax + r, ay + r), (bx - r, ay + r), (ax + r, by - r), (bx - r, by - r)):
            cv2.circle(img, at(cx, cy), int(round(r * q * 16)), float(v), -1, cv2.LINE_AA, 4)

    def shape(img, points, v=1.0):
        cv2.fillConvexPoly(img, np.array([at(x, y) for x, y in points], np.int32), float(v), cv2.LINE_AA, 4)

    # ---- far: the wall, the window and its blind
    far = 0.045 + 0.05 * np.exp(-(((vx - 965) / 900) ** 2) - ((vy - 420) / 620) ** 2)
    far = far.astype(np.float32)
    if not _PLASTER:
        _PLASTER.append(cloud(WW, WH, 1.6, 11))
    plaster = _PLASTER[0]                           # plaster, never flat: one field, read at each drawing's fineness
    if (q, x0, y0, cw, ch) != (1.0, -OX, -OY, WW, WH):
        back = np.array([[1 / q, 0, x0 + OX], [0, 1 / q, y0 + OY]], np.float32)
        plaster = cv2.warpAffine(plaster, back, (cw, ch), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
    far += 0.02 * plaster
    wx0, wx1, wy0, wy1 = 532, 1402, -70, 705
    inside = ((px > wx0) & (px < wx1) & (py > wy0) & (py < wy1)).astype(np.float32)
    pitch = 18.0
    ph = (vy - wy0) % pitch / pitch
    slat = 0.62 + 0.38 * np.cos((ph - 0.42) * math.pi) ** 2      # each slat turns from light to its shadowed lip
    slat *= np.where((py - wy0) % pitch / pitch > 0.9, 0.35, 1.0)   # the gap under it
    # daylight behind the blind: strongest high in the middle, falling away down and to the sides. A pool, no beams.
    pool = np.exp(-(((vx - 967) / 560) ** 2) - ((vy - 150) / 700) ** 2)
    blind = (0.16 + 0.62 * pool) * slat
    blind *= 1.0 + 0.10 * np.exp(-((vx - 985) / 26) ** 2)       # where the blind's two halves overlap
    for cx in (652, 1275):                                       # the ladder cords
        blind *= 1.0 - 0.45 * np.exp(-((vx - cx) / 2.2) ** 2)
        blind += 0.05 * np.exp(-((vx - cx - 5) / 1.8) ** 2) * pool
    far = far * (1 - inside) + blind * inside
    frame = np.zeros_like(far)
    box(frame, wx0 - 14, wy0, wx0, wy1, 1)
    box(frame, wx1, wy0, wx1 + 14, wy1, 1)
    box(frame, wx0 - 30, wy1, wx1 + 30, wy1 + 16, 1)            # the sill
    far = far * (1 - frame) + (0.10 + 0.16 * pool) * frame
    far_lit = (0.05 + 0.04 * inside) * np.exp(-(((vx - 965) / 700) ** 2) - ((vy - 600) / 520) ** 2)
    # a shelf on the right wall, barely there
    shelf = np.zeros_like(far)
    box(shelf, 1490, 318, 1590, 326, 1)
    box(shelf, 1505, 258, 1532, 318, 0.8)
    box(shelf, 1545, 280, 1575, 318, 0.6)
    far += 0.035 * shelf
    far_lit += 0.03 * shelf
    far = gauss(far, 2.2 * q)

    # ---- mid: the desk, what stands on it, the monitor's body
    mid = np.zeros((ch, cw), np.float32)
    mid_lit = np.zeros_like(mid)
    cover = np.zeros_like(mid)
    desk = ramp(868, 884, vy)
    cover = np.maximum(cover, desk)
    mid += desk * (0.05 + 0.07 * np.exp(-(((vx - 965) / 640) ** 2)))
    mid_lit += desk * (0.10 * np.exp(-(((vx - 965) / 520) ** 2) - ((vy - 900) / 190) ** 2) + 0.02)
    # the plant: a pot and leaves, a shape against the wall
    leaf = np.zeros_like(mid)
    prng = np.random.default_rng(3)
    for _ in range(46):
        a = prng.uniform(-2.6, -0.5)
        r = prng.uniform(30, 130)
        cx, cy = int(372 + OX + r * math.cos(a)) - OX, int(800 + OY + r * math.sin(a) * 1.25) - OY   # on the whole dot, as first drawn
        rx, ry = int(prng.uniform(16, 34)), int(prng.uniform(5, 10))
        cv2.ellipse(leaf, at(cx, cy), (int(round((rx + more) * q * 16)), int(round((ry + more) * q * 16))),
                    math.degrees(a) + prng.uniform(-25, 25), 0, 360, 1.0, -1, cv2.LINE_AA, 4)
    pot = np.zeros_like(mid)
    shape(pot, [(330, 800), (416, 800), (404, 892), (342, 892)])
    for part, own, lit in ((leaf, 0.10, 0.060), (pot, 0.13, 0.095)):
        cover = np.maximum(cover, part)
        mid = mid * (1 - part) + own * part
        mid_lit = mid_lit * (1 - part) + lit * part * np.exp(-((vx - 420) / 260) ** 2)
    # the cup
    cup = np.zeros_like(mid)
    box(cup, 1444, 826, 1552, 956, 1, r=10)
    cv2.ellipse(cup, at(1566, 884), (int(round(24 * q * 16)), int(round(34 * q * 16))), 0, -80, 80, 1.0, int(round(9 * q)), cv2.LINE_AA, 4)
    cover = np.maximum(cover, cup)
    shade = 0.55 + 0.45 * ramp(1552, 1444, vx)                  # lit from the monitor's side
    mid = mid * (1 - cup) + 0.26 * cup * shade
    mid_lit = mid_lit * (1 - cup) + 0.22 * cup * shade
    # a notebook and a pen, left of the keyboard
    note = np.zeros_like(mid)
    shape(note, [(352, 934), (522, 928), (540, 972), (338, 980)])
    cover = np.maximum(cover, note)
    mid = mid * (1 - note) + 0.17 * note
    mid_lit = mid_lit * (1 - note) + 0.16 * note
    cv2.line(mid_lit, at(410, 962), at(500, 940), 0.03, int(round(4 * q)), cv2.LINE_AA, 4)
    # the monitor: its neck and foot, then its bezel (the glass is put in each frame)
    neck = np.zeros_like(mid)
    box(neck, 925, 815, 1005, 930, 1)
    foot = np.zeros_like(mid)
    shape(foot, [(880, 912), (1050, 912), (1078, 958), (852, 958)])
    for part, own, lit in ((neck, 0.07, 0.10), (foot, 0.40, 0.36)):
        cover = np.maximum(cover, part)
        mid = mid * (1 - part) + own * part
        mid_lit = mid_lit * (1 - part) + lit * part * (0.7 + 0.3 * ramp(958, 912, vy))
    bez = np.zeros_like(mid)
    box(bez, *BEZEL, 1, r=14)
    cover = np.maximum(cover, bez)
    edge = int(round(4 * q)) + 1
    rim = bez - cv2.erode(bez, np.ones((edge, edge), np.uint8))
    mid = mid * (1 - bez) + (0.15 + 0.10 * rim) * bez
    mid_lit = mid_lit * (1 - bez) + (0.06 + 0.16 * rim) * bez
    mid, mid_lit = gauss(mid, 1.6 * q), gauss(mid_lit, 1.6 * q)
    cover = gauss(cover, 1.2 * q)

    # ---- near: the keyboard and the mouse, at the camera's feet
    near = np.zeros((ch, cw), np.float32)
    near_lit = np.zeros_like(near)
    ncover = np.zeros_like(near)
    kb = np.zeros_like(near)
    shape(kb, [(792, 976), (1140, 976), (1166, 1022), (766, 1022)])
    keys = ((((px - 766) % 25) > 4) & (((py - 976) % 11.5) > 3)).astype(np.float32)
    ncover = np.maximum(ncover, kb)
    near_lit += kb * (0.26 + 0.22 * keys)
    near += kb * (0.20 + 0.14 * keys)
    mouse = np.zeros_like(near)
    cv2.ellipse(mouse, at(1246, 1002), (int(round((32 + more) * q * 16)), int(round((16 + more) * q * 16))), 0, 0, 360, 1.0, -1, cv2.LINE_AA, 4)
    ncover = np.maximum(ncover, mouse)
    near_lit += mouse * 0.30
    near += mouse * 0.30
    near, near_lit, ncover = gauss(near, 2.4 * q), gauss(near_lit, 2.4 * q), gauss(ncover, 2.0 * q)

    return {"q": q, "region": (x0, y0, x1, y1), "far": (far, far_lit, None), "mid": (mid, mid_lit, cover), "near": (near, near_lit, ncover)}


def which(sl):
    """The drawing a scale takes, and how far it is into the next one: 0 to 1 across a short band, so that the change
    from one drawing to the next is never a step."""
    if sl <= 1.0:
        return 0, 0.0
    if sl < 1.06:
        return 0, (sl - 1.0) / 0.06
    if sl <= 2.0:
        return 1, 0.0
    if sl < 2.12:
        return 1, (sl - 2.0) / 0.12
    return 2, 0.0


class Room:
    """The room's drawings, each made when a framing first needs it, and the smoke that lies in it."""

    def __init__(self):
        self.made = {}
        self.smoke = [cloud(1536, 864, 1.9, 21), cloud(1536, 864, 1.7, 22), cloud(1536, 864, 2.1, 23)]

    def drawing(self, i):
        if i not in self.made:
            self.made[i] = build_room(*DRAWINGS[i])
        return self.made[i]

    def _seen(self, d, name, sl, held, point):
        q, (x0, y0, _, _) = d["q"], d["region"]
        m = np.array([[sl / q, 0, held[0] + (x0 - point[0]) * sl], [0, sl / q, held[1] + (y0 - point[1]) * sl]], np.float32)
        return [None if a is None else cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0) for a in d[name]]

    def seen(self, name, sl, held, point):
        """A layer as the camera sees it: scale sl, the layer's `point` of the view staying at `held` of the frame."""
        i, into = which(sl)
        out = self._seen(self.drawing(i), name, sl, held, point)
        if into > 0:
            finer = self._seen(self.drawing(i + 1), name, sl, held, point)
            out = [None if a is None else a * (1 - into) + b * into for a, b in zip(out, finer)]
        return out


# ---- the camera
# His word, 2026-12-07, through the arbiter: "So for the intro, can you make it start in the frame of the computer,
# and then as it keeps switching, it zooms out slowly?" The first two cuts drew back as far as the reference does
# (the monitor 777 px wide to 600). This one starts with the monitor's face filling the shot and draws back to the
# same wide framing, at one rate the whole way: every second the picture is the same fraction smaller than the second
# before, with no ease at either end and nothing that lands (CLAUDE.md, "No bounce").
S_WIDE = 0.852       # where it ends: the reference's wide framing, the monitor 600 px across
S_CLOSE = 2.486      # where it starts: the monitor 1,750 px across


def _move():
    """The one point of the frame that stays still through the move, and the point of each depth that stays on it.

    Chosen so that the first frame has the middle of the glass in the middle of the picture (between the black
    bars), and the last has every depth exactly where the first two cuts' last frame has it."""
    held0 = np.array(HELD)
    glass = np.array([(SCREEN[0] + SCREEN[2]) / 2, (SCREEN[1] + SCREEN[3]) / 2])
    middle = np.array([W / 2, (TOP + BOT) / 2])
    held = (middle - S_CLOSE * (glass + held0 * (1 - S_WIDE) / S_WIDE)) / (1 - S_CLOSE / S_WIDE)
    points = {}
    for name, k in (("far", K_FAR), ("mid", K_MID), ("near", K_NEAR)):
        sl = 1 + (S_WIDE - 1) * k
        points[name] = (held - held0 * (1 - sl)) / sl
    return held, points


def scale_at(n):
    """The camera's scale at frame n of the room: from S_CLOSE to S_WIDE over the room's beats, at one rate."""
    return S_CLOSE * (S_WIDE / S_CLOSE) ** (n / fr(B_SEARCH))


def draw_back(n):
    held, points = _move()
    return scale_at(n), held, points


OVAL = 0.6          # how much of the camera's closeness the oval takes: less than all, so the edges of the frame still fall off


def dark_oval(cam):
    """The dark oval around the picture, for a framing: (how many times the reference's size, its middle in the frame).

    At the wide framing it is the reference's own. It is the dark of the room around the monitor's light, so it
    belongs to the room: closer, it is that much larger and its middle is still the same point of the room."""
    s, held, _ = cam
    k = s / S_WIDE
    return (k ** OVAL, held[0] + (965.0 - held[0]) * k, held[1] + (560.0 - held[1]) * k)


def soft(img, sigma):
    """A wide softening. Past 64 it is done on a smaller copy, which a softening that wide cannot tell apart."""
    if sigma <= 64:
        return gauss(img, sigma)
    k = 2 ** int(math.ceil(math.log2(sigma / 40.0)))
    small = cv2.resize(img, (W // k, H // k), interpolation=cv2.INTER_AREA)
    return cv2.resize(gauss(small, sigma / k), (W, H), interpolation=cv2.INTER_LINEAR)


def on_glass(pictures, s, held, point):
    """The glass's picture and the glass's own shape in the frame. Each picture is drawn straight to its size
    there, from all the dots it has, and the edge of the glass is as sharp close as it is far."""
    gw = SCREEN[2] - SCREEN[0]
    ex0, ex1 = [held[0] + (v - 0.5 - point[0]) * s for v in (SCREEN[0], SCREEN[2])]
    ey0, ey1 = [held[1] + (v - 0.5 - point[1]) * s for v in (SCREEN[1], SCREEN[3])]
    xs, ys = np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)
    mask = (np.clip(ys - ey0 + 0.5, 0, 1) * np.clip(ey1 - ys + 0.5, 0, 1))[:, None] * (np.clip(xs - ex0 + 0.5, 0, 1) * np.clip(ex1 - xs + 0.5, 0, 1))[None, :]
    out = np.zeros((H, W), np.float32)
    for img, weight in pictures:
        if weight <= 0:
            continue
        q = img.shape[1] / gw
        m = np.array([[s / q, 0, held[0] + (SCREEN[0] - 0.5 + 0.5 / q - point[0]) * s], [0, s / q, held[1] + (SCREEN[1] - 0.5 + 0.5 / q - point[1]) * s]], np.float32)
        out += weight * cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_LINEAR if q == 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(out, 0, 1), mask.astype(np.float32)


def lifted(grey):
    """A broadcast's picture without colour and lifted, as the reference's monitor shows one."""
    return np.clip(0.035 + 0.86 * (grey.astype(np.float32) / 255.0) ** 1.08, 0, 1)


def hold_down(g):
    """How far a picture is held down: a white card is, so its words stay on it."""
    m, hi = float(g.mean()), float(np.percentile(g, 92))
    return min(1.0, 0.40 / max(m, 1e-3), 0.80 / max(hi, 1e-3))


def grade_screen(bgr):
    """A broadcast as the reference's monitor shows one: without colour and lifted. Grey, by his word."""
    g = lifted(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY))
    return g * hold_down(g)


# His word on the storyboard, 2026-12-07: "make it grery rather than greren though". The reference's glass gives
# a cold green light; ours gives grey. The same grey as the title's.
TINT = np.array([1.0, 1.0, 1.0], np.float32)       # b, g, r of the monitor's light


def room_frame(room, t, screen, smoke_amount=1.0, s=None, fade=1.0, cam=None, close=None, oval=(1.0, 965.0, 560.0)):
    """One frame of the room. `screen` is the glass's picture (a float grey image) or None for dark glass; `close` is
    the same picture with twice the dots, for a framing near enough to see them. `cam` is (scale, the point of the
    frame that stays still, the point of each depth that stays on it); with none it is the reference's own draw back
    about the middle of the glass, as the storyboard and the first two cuts had it."""
    if cam is None:
        if s is None:
            s = 1.10 - 0.0145 * t                  # the camera draws back at one speed
        held0 = np.array(HELD)
        cam = (s, held0, {"far": held0, "mid": held0, "near": held0})
    s, held, points = cam
    glass_w, glass_h = SCREEN[2] - SCREEN[0], SCREEN[3] - SCREEN[1]
    if screen is None:
        screen = np.full((glass_h, glass_w), 0.02, np.float32)
    level = float(cv2.resize(screen, (glass_w, glass_h), interpolation=cv2.INTER_AREA).mean())   # how much light the glass gives the room
    nearer = float(ramp(1.0, 1.5, s)) if close is not None else 0.0
    pictures = [(screen, 1.0 - nearer), (close, nearer)] if close is not None else [(screen, 1.0)]
    wide = max(1.0, s / 1.104)                     # what the first two cuts set in dots (a glow, a softening) grows with a closer framing

    f, fl, _ = room.seen("far", 1.0 + (s - 1.0) * K_FAR, held, points["far"])
    pic = f + fl * level * 2.2
    m, ml, c = room.seen("mid", 1.0 + (s - 1.0) * K_MID, held, points["mid"])
    pic = pic * (1 - c) + (m + ml * level * 2.2) * c
    # the glass
    g, gm = on_glass(pictures, 1.0 + (s - 1.0) * K_MID, held, points["mid"])
    lit = g * gm
    pic = pic * (1 - gm) + lit
    # the desk gives the glass back, softly: the glass's light turned over about a line of the desk
    line = held[1] + (892 - 60 / s - points["mid"][1]) * s
    rows = int(2 * line - H) + H - 1 - np.arange(H)
    mirror = np.where(((rows >= 0) & (rows < H))[:, None], lit[np.clip(rows, 0, H - 1)], 0.0).astype(np.float32)
    pic = pic + gauss(mirror, 22 * wide) * 0.10 * c * ramp(0.0, 1.0, c)
    n, nl, nc = room.seen("near", 1.0 + (s - 1.0) * K_NEAR, held, points["near"])
    pic = pic * (1 - nc) + (n + nl * level * 2.2) * nc

    # the glass's light in the air: a soft pool around it
    halo = soft(lit, 60 * wide) * 0.42 + soft(lit, 16 * wide) * 0.12
    pic = pic + halo
    # smoke, three depths drifting at their own steady speeds, lit by whatever light is behind it
    small = cv2.resize(pic, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    light = np.minimum(cv2.resize(gauss(small, 22), (W, H), interpolation=cv2.INTER_LINEAR) * 2.1 + gauss(pic, 30) * 0.5 + 0.05, 0.42)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    low = 0.22 + 0.78 * ramp(0.30, 0.86, yy) ** 1.5       # it lies low, as in the reference
    curl = drift(room.smoke[2], 3.0 * t, 40.0, W, H) - 0.5
    for i, (vx_, vy_, gain) in enumerate(((9.0, -2.2, 1.00), (-6.0, -1.4, 0.80), (14.0, -3.0, 0.60))):
        d = drift(room.smoke[i], vx_ * t * (1 + 0.3 * i), vy_ * t + 200 * i, W, H)
        mx = np.arange(W, dtype=np.float32)[None, :] + curl * 220
        my = np.arange(H, dtype=np.float32)[:, None] + curl * 120
        d = cv2.remap(d, mx.astype(np.float32), np.broadcast_to(my, (H, W)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        d = np.clip((d - 0.44) * 3.4, 0, 1) ** 1.6 * low * gain * smoke_amount
        pic = pic * (1 - 0.42 * d) + d * light
    pic = gauss(pic, 0.9) + gauss(np.clip(pic - 0.62, 0, 1), 10) * 0.5    # softness and bloom
    # the vignette: the reference's dark oval
    xx = (np.arange(W, dtype=np.float32) - oval[1]) / (0.415 * W * oval[0])
    yv = (np.arange(H, dtype=np.float32) - oval[2]) / (0.52 * H * oval[0])
    r = np.sqrt(xx[None, :] ** 2 + yv[:, None] ** 2)
    pic = pic * (1 - ramp(0.56, 1.06, r)) ** 1.5
    # colour: grey throughout (the reference turns green where the glass lights the room; his word is grey)
    glow = np.clip(soft(lit, 60 * wide) * 2.2 + lit, 0, 1)[..., None]
    rgb = pic[..., None] * (1 - glow + glow * TINT[None, None, :])
    return finish(rgb * fade, t)


_MARK = {}


def cross(height):
    """Purify's own mark, the three-bar cross, as the app ships it (public/purify-cross-mark.png). Never altered."""
    if height not in _MARK:
        im = Image.open(os.path.join(ROOT, "public", "purify-cross-mark.png")).convert("RGBA")
        w = max(1, round(im.width * height / im.height))
        _MARK[height] = np.asarray(im.resize((w, height), Image.LANCZOS), np.float32)[..., 3] / 255.0
    return _MARK[height]


def corner_mark(out, strength=0.8):
    """Where the reference wears its maker's mark, ours wears Purify's: the cross and the name, small, top left."""
    c = cross(30)
    put(out, c, 104 + c.shape[1] / 2, 207, strength)
    name = words("PURIFY", 600, 15, tracking=4.5)
    put(out, name, 104 + c.shape[1] + 12 + name.shape[1] / 2, 208, strength)


def finish(rgb, t, bars=True, grain=0.016, mark=True):
    """Grain, the black bars and the mark: the last things laid on every frame."""
    rng = np.random.default_rng(int(t * FPS) + 99)
    rgb = rgb + rng.normal(0, grain, rgb.shape[:2]).astype(np.float32)[..., None]
    out = np.clip(rgb, 0, 1)
    if bars:
        out[:TOP] = 0
        out[BOT:] = 0
    if mark:
        corner_mark(out)
        out = np.clip(out, 0, 1)
    return (out * 255 + 0.5).astype(np.uint8)


# ------------------------------------------------------------------ what plays on the glass
def clip_frame(path, sec):
    cap = cv2.VideoCapture(path)
    cap.set(cv2.CAP_PROP_POS_MSEC, sec * 1000)
    ok, f = cap.read()
    cap.release()
    if not ok:
        raise SystemExit("no frame at %.2f in %s" % (sec, path))
    h, w = f.shape[:2]
    want = (SCREEN[2] - SCREEN[0]) / (SCREEN[3] - SCREEN[1])
    if w / h > want:                               # trim the sides to the glass's shape
        nw = int(round(h * want))
        f = f[:, (w - nw) // 2:(w - nw) // 2 + nw]
    else:
        nh = int(round(w / want))
        f = f[(h - nh) // 2:(h - nh) // 2 + nh]
    return f


def typed_screen(text, n, scale=1):
    """The glass before the news: the words typed on it, a letter at a time. `scale` sets them with that many dots
    to each of the glass's own, for a camera that is close."""
    gw, gh = (SCREEN[2] - SCREEN[0]) * scale, (SCREEN[3] - SCREEN[1]) * scale
    scr = np.full((gh, gw), 0.03, np.float32)
    full = words(text, 500, 30 * scale, tracking=7 * scale)
    part = words(text[:n], 500, 30 * scale, tracking=7 * scale) if n > 0 else None
    if part is not None:
        x0 = gw / 2 - full.shape[1] / 2
        put(scr, part, x0 + part.shape[1] / 2, gh / 2, 0.78)
        scr += gauss(scr, 5 * scale) * 0.6
    return scr


def lens(tex, at, px_per, yaw, pitch, roll, focus_blur=0.0, depth_blur=9.0, lines=0.05, fringe=2.2, ground=0.0):
    """Film a flat screen from close by, at a slant, as the reference films its search field and its article.

    tex      the screen: the capture itself, 8 bits a channel, b g r
    at       the point of it the lens holds in the middle of the frame, in its pixels
    px_per   how many frame pixels one of its pixels covers where the lens is sharp
    yaw, pitch, roll   the slant, in degrees: yaw turns the screen about its upright, roll tilts the horizon
    What is nearer or farther than the held point goes soft in proportion (depth_blur, in frame pixels for a
    step of one screen-width in depth); the screen's own rows of pixels beat against the frame's as they do
    under a macro lens (lines); the colours part a little at edges (fringe, in frame pixels).
    """
    f = 2.2 * W                                              # a long lens: little perspective, as in the reference
    cy_, sy_ = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    cp, sp = math.cos(math.radians(pitch)), math.sin(math.radians(pitch))
    cr, sr = math.cos(math.radians(roll)), math.sin(math.radians(roll))
    ry = np.array([[cy_, 0, sy_], [0, 1, 0], [-sy_, 0, cy_]])
    rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    rz = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
    rot = rz @ rx @ ry
    # screen point (u, v) -> scene: ((u - at) * px_per, (v - at) * px_per, 0) turned, pushed back by f
    a = rot[:, 0] * px_per
    b = rot[:, 1] * px_per
    c = -(a * at[0] + b * at[1]) + np.array([0, 0, f])
    hmat = np.array([[f * a[0] + W / 2 * a[2], f * b[0] + W / 2 * b[2], f * c[0] + W / 2 * c[2]],
                     [f * a[1] + H / 2 * a[2], f * b[1] + H / 2 * b[2], f * c[1] + H / 2 * c[2]],
                     [a[2], b[2], c[2]]])
    g8 = int(round(ground * 255))
    sharp = cv2.warpPerspective(tex, hmat, (W, H), flags=cv2.INTER_LINEAR if px_per > 0.6 else cv2.INTER_AREA,
                                borderMode=cv2.BORDER_CONSTANT, borderValue=(g8, g8, g8)).astype(np.float32) / 255.0
    # which point of the screen each frame pixel sees, and how far that point lies from the plane of focus
    inv = np.linalg.inv(hmat)
    xs, ys = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    den = inv[2, 0] * xs + inv[2, 1] * ys + inv[2, 2]
    u = (inv[0, 0] * xs + inv[0, 1] * ys + inv[0, 2]) / den
    v = (inv[1, 0] * xs + inv[1, 1] * ys + inv[1, 2]) / den
    if lines > 0:                                            # the screen's rows of pixels
        sharp *= (1.0 - lines * (0.5 + 0.5 * np.cos(v * (px_per * 2 * math.pi / 6.0))))[..., None]
    z = (a[2] * (u - at[0]) + b[2] * (v - at[1])) / (px_per * 1920.0)     # depth, in screen-widths
    radius = np.abs(z) * depth_blur * 12.0 + focus_blur
    levels = [0.0, 2.0, 5.0, 10.0, 18.0, 30.0]
    top = float(radius.max())
    out = sharp
    for i in range(len(levels) - 1):
        lo, hi = levels[i], levels[i + 1]
        if top <= lo:
            break
        wgt = np.clip((radius - lo) / (hi - lo), 0, 1)[..., None]
        out = out * (1 - wgt) + gauss(sharp, hi) * wgt
    if fringe > 0:                                           # the colours part: red one way, blue the other
        m1 = np.float32([[1, 0, fringe], [0, 1, 0]])
        m2 = np.float32([[1, 0, -fringe], [0, 1, 0]])
        out = np.ascontiguousarray(out)
        out[..., 2] = cv2.warpAffine(out[..., 2], m1, (W, H), borderMode=cv2.BORDER_REPLICATE)
        out[..., 0] = cv2.warpAffine(out[..., 0], m2, (W, H), borderMode=cv2.BORDER_REPLICATE)
    return out


_TEX = {}


def load(name, mono=False):
    """A capture, as taken. Kept for the next frame that needs it; only a few at a time, for they are large."""
    key = (name, mono)
    if key not in _TEX:
        while len(_TEX) > 3:
            _TEX.pop(next(iter(_TEX)))
        im = cv2.imread(os.path.join(WEB, name), cv2.IMREAD_COLOR)
        if im is None:
            raise SystemExit("missing capture: " + name)
        if mono:
            im = cv2.cvtColor(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        _TEX[key] = im
    return _TEX[key]


def oval(pic, strength=1.0, cx=0.5, cy=0.5, rx=0.62, ry=0.78):
    xx = (np.arange(W, dtype=np.float32) / W - cx) / rx
    yv = (np.arange(H, dtype=np.float32) / H - cy) / ry
    r = np.sqrt(xx[None, :] ** 2 + yv[:, None] ** 2)
    return pic * (1 - strength * ramp(0.55, 1.15, r))[..., None]


SCREENS = None


def screens():
    global SCREENS
    if SCREENS is None:
        SCREENS = json.load(open(os.path.join(WEB, "screens.json")))
    return SCREENS


def step_for(rec, k):
    """The capture with k letters of the phrase selected (the nearest one taken, where not every step was)."""
    return min(rec["steps"], key=lambda st: abs(st["k"] - k))


def search_close(k, p, t):
    """The search field, filmed close and at a slant while the question is typed (the reference's 13.2 to 16.6 s).

    k: letters typed so far. p: 0 to 1 through the shot; the lens tracks along the words at one speed."""
    g = screens()["google"]
    sc = g["strip"]["scale"]
    have = sorted(int(n[13:15]) for n in os.listdir(WEB) if n.startswith("google-strip-"))
    tex = load("google-strip-%02d.png" % min(have, key=lambda h: abs(h - k)), mono=True)
    fx, fy, fw, fh = g["field"]
    cx0, cy0 = g["strip"]["clip"]["x"], g["strip"]["clip"]["y"]
    left = (fx - cx0) * sc                                   # where the typed words begin, in the capture
    mid_y = (fy - cy0 + fh / 2) * sc
    full = font(400, 16 * sc).getlength(screens()["query"]) * 1.0
    at = (left + 40 + (full * 0.80) * p, mid_y + 26)
    pic = lens(tex, at, 5.4 / sc * 2.25, yaw=-36, pitch=3, roll=11.5, depth_blur=6.0, lines=0.12, fringe=0.0, ground=0.03)   # no colour at the letters' edges: grey, by his word
    pic = np.clip((pic - 0.085) * 1.55, 0, 1)                         # the page's dark ground taken down to black
    pic = pic + gauss(np.clip(pic - 0.35, 0, 1), 12) * 0.45           # the letters glow on the dark bar
    pic = oval(pic, 0.9)
    return finish(pic * ramp(0.0, 0.14, p), t, grain=0.02)


def google_wide(p, t):
    """Google's page with the question in its field (the reference's 16.6 to 20.0 s), the lens closing in slowly."""
    tex = load("google-wide-%02d.png" % len(screens()["query"]), mono=True)
    g = screens()["google"]
    bx, by, bw, bh = g["bar"]
    sc = tex.shape[1] / 1920.0
    at = ((bx + bw / 2) * sc, (by - 22) * sc)
    pic = lens(tex, at, (2.10 + 0.12 * p) / sc, yaw=0, pitch=0, roll=0, focus_blur=0.8, depth_blur=0, lines=0, fringe=0.0, ground=0.13)
    pic = np.clip((pic - 0.095) * 1.45, 0, 1)
    edge = gauss(pic, 7)                                     # the reference's page goes soft toward its edges
    xx = (np.arange(W, dtype=np.float32) / W - 0.5) / 0.5
    yv = (np.arange(H, dtype=np.float32) / H - 0.47) / 0.4
    r = ramp(0.45, 1.1, np.sqrt(xx[None, :] ** 2 + yv[:, None] ** 2))[..., None]
    pic = pic * (1 - r) + edge * r
    pic = pic * 0.95 + gauss(np.clip(pic - 0.5, 0, 1), 18) * 0.8      # the logo's glow
    pic = oval(pic, 0.95, rx=0.60, ry=0.80)
    return finish(pic, t, grain=0.018)


def cursor(tex, x, y, h, sc):
    """The text cursor that draws the highlight: the I-beam, where the selection ends."""
    x, y, h = int(round(x)), int(round(y)), int(round(h))
    t = max(2, int(round(1.3 * sc)))
    arm = int(round(3.6 * sc))
    y0, y1 = y - int(0.08 * h), y + int(1.08 * h)
    cv2.rectangle(tex, (x - t // 2, y0), (x + t // 2, y1), (20, 20, 20), -1)
    for yy in (y0, y1):
        cv2.rectangle(tex, (x - arm, yy - t // 2), (x + arm, yy + t // 2), (20, 20, 20), -1)


def article_close(aid, i, k, t, zoom=1.0, yaw=-33, roll=8.5, blur=3.4, hold=False, glide=None, nudge=(0.0, 0.0)):
    """An article filmed close while the highlight is drawn across a sentence (the reference's 20.0 to 23.6 s).

    k: letters of the phrase highlighted. The lens rides just behind the cursor; with `glide` (from k, to k, p)
    it travels from one cursor place to another at one speed while the highlight steps a letter at a time;
    with `hold` it rests on the phrase's last line, to be read."""
    rec = screens()["articles"][aid]["close"][i]
    sc = 6.0
    clip = rec["clip"]
    ph = rec["where"]["phrase"]
    lines_ = rec["where"]["lines"]
    line_h = min(q[3] for q in lines_)

    def place(kk):
        st = step_for(rec, kk)
        if kk > 0 and st["end"]:
            return (st["end"]["x"] - clip["x"]) * sc, (st["end"]["y"] - clip["y"]) * sc, st["end"]["h"] * sc
        return (lines_[0][0] - clip["x"]) * sc, (lines_[0][1] - clip["y"]) * sc, lines_[0][3] * sc

    st = step_for(rec, k)
    tex = load(st["file"]).copy()
    ex, ey, eh = place(st["k"])
    cursor(tex, ex + (2 if st["k"] > 0 else -2), ey, eh, sc)
    at = (ex - 0.9 * eh, ey + eh * 0.62)                     # the lens rides just behind the cursor
    if glide:
        (x0, y0, h0), (x1, y1, h1) = place(glide[0]), place(glide[1])
        at = (x0 + (x1 - x0) * glide[2] - 0.9 * h0, y0 + (y1 - y0) * glide[2] + h0 * 0.62)
    if hold:                                                 # or rests on the phrase's last line, to be read
        lx, ly, lw, lh = lines_[-1]
        at = ((lx + lw / 2 - clip["x"]) * sc, (ly - clip["y"] - lh * 0.15) * sc)
    at = (at[0] + nudge[0], at[1] + nudge[1])
    px_per = 330.0 / (line_h * sc) * zoom                    # a line of words about 330 frame pixels tall, as the reference's
    pic = lens(tex, at, px_per, yaw=yaw, pitch=5, roll=roll, depth_blur=blur, lines=0.09, fringe=4.2, ground=0.85)
    pic = pic * 0.86
    pic = oval(pic, 0.55, rx=0.75, ry=0.95)
    return finish(pic, t, grain=0.02)


def article_wide(aid, i, k, t, scale=1.05, roll=0.0, yaw=0.0, nudge=(0.0, 0.0)):
    """A page of the article, whole enough to read its head (the reference's quick run, 23.7 to 29.3 s)."""
    rec = screens()["articles"][aid]["wide"][i]
    st = step_for(rec, k)
    tex = load(st["file"])
    sc = 2.0
    if st["k"] > 0 and st["end"]:
        tex = tex.copy()
        cursor(tex, st["end"]["x"] * sc + 1, st["end"]["y"] * sc, st["end"]["h"] * sc, sc)
    ph = rec["where"]["phrase"]
    at = ((ph["x"] + ph["w"] / 2) * sc + nudge[0], (ph["y"] + ph["h"] / 2 + 60) * sc + nudge[1])
    pic = lens(tex, at, scale / sc * 1.6, yaw=yaw, pitch=3 if yaw else 0, roll=roll, focus_blur=0.5, depth_blur=5.0 if yaw else 0, lines=0.05, fringe=1.4, ground=0.85)
    pic = pic * 0.88
    pic = oval(pic, 0.5, rx=0.8, ry=1.0)
    return finish(pic, t, grain=0.02)


# ------------------------------------------------------------------ the title
SILVER = np.array([0.93, 0.93, 0.93], np.float32)      # b, g, r: a clean grey-white, where the reference is green


def title_line(parts):
    """A line set small, large, small on one baseline, as the reference sets THE / PHILIPPINES CORRUPTION / CRISIS."""
    made = [(words(txt, wt, size, tracking=tr), size) for txt, wt, size, tr in parts]
    gap = 26
    total = sum(m.shape[1] for m, _ in made) + gap * (len(made) - 1)
    asc = max(font(600, size).getmetrics()[0] for _, size in made)
    canvas = np.zeros((H, W), np.float32)
    x = W / 2 - total / 2
    for (m, size), (_, wt, _, _) in zip(made, parts):
        a = font(wt, size).getmetrics()[0]
        put(canvas, m, x + m.shape[1] / 2, H / 2 - 18 + (asc - a) + m.shape[0] / 2 - asc / 2, 1.0 if size > 60 else 0.72)
        x += m.shape[1] + gap
    return canvas


def interference(mask, seed, amount):
    """The reference's interference: the line torn into bands that slide apart. Nothing swells and nothing settles."""
    rng = np.random.default_rng(seed)
    out = np.zeros_like(mask)
    y = 0
    while y < H:
        h = int(rng.integers(5, 42))
        dx = int(rng.normal(0, 70 * amount)) if rng.random() < 0.55 * amount + 0.1 else 0
        out[y:y + h] = np.roll(mask[y:y + h], dx, axis=1)
        y += h
    return out


def title_frame(kind, t, seed=0):
    """INTRODUCING  PURIFY  2.0, then who it is from, then the cross alone.

    kind: "torn" (the line in interference), "flash" (a frame of light with the line dark in it), "still",
    "from", "mark"."""
    pic = np.zeros((H, W, 3), np.float32)
    if kind == "black":
        return finish(pic, t, grain=0.012, mark=False)
    name = title_line([("INTRODUCING", 500, 26, 9), ("PURIFY", 600, 96, 18), ("2.0", 500, 34, 6)])
    if kind == "still":
        pic += (name + gauss(name, 16) * 0.55)[..., None] * SILVER
    elif kind == "torn":
        torn = interference(name, seed, 0.55)
        glow = gauss(torn, 18) * 0.6
        pic += (torn + glow)[..., None] * SILVER
        rng = np.random.default_rng(seed + 5)                    # the torn edge down the left of the frame
        xs = 40 + np.cumsum(rng.normal(0, 3.0, H)).astype(np.int32) % 46
        for yy in range(TOP, BOT):
            if rng.random() < 0.8:
                pic[yy, xs[yy]:xs[yy] + 2] += 0.5
        for _ in range(5):                                       # bars of static
            yb = int(rng.integers(TOP, BOT - 8))
            pic[yb:yb + int(rng.integers(1, 5)), int(rng.integers(0, W // 2)):int(rng.integers(W // 2, W))] += rng.uniform(0.05, 0.2)
    elif kind == "flash":
        field = np.ones((H, W, 3), np.float32) * SILVER * 0.88
        field = oval(field, 1.0, rx=0.55, ry=0.62)
        torn = interference(name, seed, 1.6)
        pic = field * (1 - np.clip(gauss(torn, 1.2) * 1.3, 0, 1))[..., None]
        rng = np.random.default_rng(seed + 9)
        for _ in range(7):
            yb = int(rng.integers(TOP, BOT - 30))
            pic[yb:yb + int(rng.integers(4, 30))] *= rng.uniform(0.0, 0.5)
    elif kind == "from":
        small = words("FROM", 500, 17, tracking=13)
        who = words("EDGAR, THE PURIFY TEAM", 500, 30, tracking=7)
        m = np.zeros((H, W), np.float32)
        put(m, small, W / 2, H / 2 - 42, 0.6)
        put(m, who, W / 2, H / 2, 0.92)
        pic += (m + gauss(m, 12) * 0.5)[..., None] * SILVER
    elif kind == "mark":
        m = np.zeros((H, W), np.float32)
        put(m, cross(120), W / 2, H / 2 - 8, 0.95)
        pic += (m + gauss(m, 22) * 0.35)[..., None] * SILVER
    return finish(pic, t, grain=0.012, mark=False)


# ------------------------------------------------------------------ the film: what is on, beat by beat
def fr(beat):
    """The frame a beat falls on."""
    return int(round(beat * BEAT * FPS))


# The parts, in beats of the reference's pulse (0.479 s). 100 beats, 47.9 s.
B_NEWS, B_SEARCH, B_GOOGLE, B_SWEEP, B_RUN, B_TURN, B_BARNA, B_STATIC, B_TITLE, B_FROM, B_CROSS, B_END = 8, 42, 50, 57, 65, 74, 80, 85, 88, 93, 96, 100

SOURCES = {
    "nbc": os.path.join(WORK, "ref", "second.mp4"),
    "fox": os.path.join(CLIPS, "tv", "church50-fox.mp4"),
    "genz": os.path.join(CLIPS, "tv", "genz-abc7.mp4"),
    "wnn": os.path.join(CLIPS, "tv", "riots-wnn.mp4"),
    "cbs": os.path.join(CLIPS, "tv", "clash-cbs.mp4"),
    "cbsr": os.path.join(CLIPS, "tv", "clash-cbs-report.mp4"),     # the same CBS broadcast, its report (55 to 175 s)
    "wnnr": os.path.join(CLIPS, "tv", "riots-wnn-report.mp4"),     # the same ABC broadcast, its report (45 to 165 s)
    "msnbc": os.path.join(CLIPS, "tv", "church50-msnbc.mp4"),      # MSNBC, Morning Joe, 11 March 2021
}

# What plays on the glass: (from beat, to beat, broadcast, its second, a tear as it comes on).
# Each story opens on its own words, heard as spoken (VOICES below), and is cut off by the next.
# His word on the first cut, 2026-12-07: "Make sure each frame is unique, so don't reuse frames. So like each
# time it skips a new scene, it like a new clip." So no shot is seen twice: twenty-one cuts, twenty-one shots.
MONITOR = [
    (8, 10, "nbc", 5.40, False),     # the news reader, in step with her words: "alleged sexual abuse within the Assemblies of God"
    (10, 12, "nbc", 16.00, False),   # NBC's card: "...a stain on the church and a scar on people's lives..."
    (12, 14, "nbc", 55.20, False),   # the church's own conference: OUR CHURCH, OUR FAMILY
    (14, 17, "fox", 13.74, True),    # Gallup's card, in step: U.S. CHURCH MEMBERSHIP FALLS BELOW MAJORITY FOR FIRST TIME
    (17, 18, "fox", 9.00, False),    # the reader, a cross on the screen behind her
    (18, 20, "fox", 34.60, False),   # the Washington Post's line of the same report
    (20, 22, "fox", 21.00, False),   # the studio: THE STATE OF FAITH
    (22, 24, "genz", 26.45, True),   # LONELINESS HITS GEN Z: a phone in the dark (library pictures, not the people interviewed)
    (24, 26, "genz", 28.75, False),  # a head in a hand
    (26, 27, "genz", 24.30, False),  # hands on a phone
    (27, 29, "wnn", 14.15, True),    # a street at night, a fire
    (29, 31, "wnn", 15.35, False),   # A NATION DIVIDED, a crowd before flames
    (31, 32, "wnn", 22.00, False),   # a building burning
    (32, 34, "cbs", 7.60, True),     # CHARLOTTESVILLE CHAOS: the street
    (34, 36, "cbs", 9.30, False),    # the crowd. Never the flag held up to the lens (10.4 s on), never the car (13.6 s on)
    (36, 37, "cbsr", 93.30, False),  # gas in an empty street
    (37, 38, "nbc", 72.00, False),   # then a cut on every beat. NBC's card: NEW TRAINING FOR SEX ABUSE PREVENTION
    (38, 39, "msnbc", 6.00, False),  # MSNBC: "AMERICA WITHOUT GOD"
    (39, 40, "genz", 40.90, False),  # a head on folded arms
    (40, 41, "wnnr", 7.00, False),   # a fire in the street, figures before it
    (41, 42, "cbsr", 101.00, False), # the police line, and black in the middle of a word
]

# What is heard: (at beat, plus seconds, broadcast, its second, how long in seconds, gain). The words are the
# broadcasts' own, found with a local speech model (work/heard.json) and cut on the beat.
VOICES = [
    (8, 0.0, "nbc", 5.40, 6 * BEAT, 1.0),      # "alleged sexual abuse within the Assemblies of God."
    (14, 0.0, "fox", 13.74, 8 * BEAT, 1.0),    # "church membership among U.S. adults is now below 50%"
    (22, 0.0, "genz", 9.85, 5 * BEAT, 1.0),    # "Actually, it's Gen Z that's the loneliest generation."
    (27, 0.0, "wnn", 13.93, 5 * BEAT, 1.0),    # "a nation divided, more anger on the streets"
    (32, 0.0, "cbs", 4.70, 5 * BEAT, 1.0),     # "deadly chaos in Charlottesville, Virginia."
    (37, 0.0, "nbc", 6.24, BEAT, 1.0),         # "abuse"
    (38, 0.0, "fox", 15.74, BEAT, 1.0),        # "below"
    (39, 0.0, "genz", 11.36, BEAT, 1.0),       # "loneliest"
    (40, 0.0, "wnn", 14.28, BEAT, 1.0),        # "divided"
    (41, 0.0, "cbs", 4.86, BEAT, 1.0),         # "chaos", cut short
    (57, 0.35, "nbc", 22.94, 3.40, 0.55),      # under the highlight: "a stain on the church and a scar on people's lives."
    (65, 0.0, "fox", 37.16, 9 * BEAT, 0.7),    # under the pages: "has dropped below 50%, according to Gallup. It's the first time"
]

TYPED = "LATEST REPORT"


def typed_count(n):
    """Letters of LATEST REPORT on the glass at frame n: one to each half beat, from the first beat."""
    return int(np.clip(math.floor((n / FPS - BEAT) / (BEAT / 2)) + 1, 0, len(TYPED)))


def search_count(n):
    """Letters of the question typed at frame n of the film: one every three frames, from the eleventh frame of the shot."""
    return int(np.clip((n - fr(B_SEARCH) - 10) // 3 + 1, 0, len(screens()["query"])))


SWEEP_LETTERS = 23      # "Decline of Christianity", the headline's first line


def sweep_count(n):
    return int(np.clip((n - fr(B_SWEEP) - 12) // 4 + 1, 0, SWEEP_LETTERS))


def turn_count(n):
    return int(np.clip((n - fr(B_TURN) - 9) // 2 + 1, 0, 99))


def barna_count(n):
    return int(np.clip(n - fr(B_BARNA) - 6 + 1, 0, 99))


_STRETCH = {}


def stretch(key, start, frames, q=1):
    """A stretch of a broadcast at the film's 30 frames a second, exactly from `start`: grey, trimmed to the glass,
    with q dots to each of the glass's own (2 for a close framing: four of the broadcasts hold more than the glass
    does at its own size).

    Read by ffmpeg, which decodes to the very frame asked for; a player's seek can land seconds away, and what
    lies seconds away in these reports is what this film must never show."""
    import subprocess
    tag = (key, round(start, 3), frames, q)
    if tag not in _STRETCH:
        for stale in [k for k in _STRETCH if k[:3] != tag[:3]]:      # one shot at a time is kept
            del _STRETCH[stale]
        gw, gh = SCREEN[2] - SCREEN[0], SCREEN[3] - SCREEN[1]
        vf = "fps=%d,crop='min(iw,ih*%d/%d)':'min(ih,iw*%d/%d)',scale=%d:%d:flags=%s,format=gray" % (FPS, gw, gh, gh, gw, gw * q, gh * q, "area" if q == 1 else "lanczos")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SOURCES[key], "-ss", "%.3f" % start, "-frames:v", str(frames),
                              "-vf", vf, "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
        got = len(raw) // (gw * q * gh * q)
        if got < frames:
            raise SystemExit("%s from %.2f s: %d frames of %d" % (key, start, got, frames))
        arr = np.frombuffer(raw, np.uint8)[:frames * gw * q * gh * q].reshape(frames, gh * q, gw * q)
        if q == 1:
            _STRETCH[tag] = [grade_screen(cv2.cvtColor(f, cv2.COLOR_GRAY2BGR)) for f in arr]
        else:                                                        # held down by the measure of the glass-size picture, so both are lit alike
            ones = [hold_down(lifted(f)) for f in np.frombuffer(subprocess.run(
                ["ffmpeg", "-v", "error", "-i", SOURCES[key], "-ss", "%.3f" % start, "-frames:v", str(frames), "-vf", vf.replace("scale=%d:%d:flags=lanczos" % (gw * q, gh * q), "scale=%d:%d:flags=area" % (gw, gh)),
                 "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout, np.uint8)[:frames * gw * gh].reshape(frames, gh, gw)]
            _STRETCH[tag] = [lifted(f) * k for f, k in zip(arr, ones)]
    return _STRETCH[tag]


def torn_screen(pic, seed, q=1):
    """The reference's three frames as one broadcast comes on: the glass in bands that slide apart.

    Only the picture coming on is torn. The first cut slid the picture before it back in among the bands; his
    word on that cut is that no frame is used twice. `q` is the picture's dots to each of the glass's own, so the
    same bands are torn in both sizes of a picture."""
    rng = np.random.default_rng(seed)
    out = pic.copy()
    y = 0
    while y < out.shape[0]:
        h = int(rng.integers(6, 40)) * q
        if rng.random() < 0.7:
            out[y:y + h] = np.roll(pic[y:y + h], int(rng.integers(-90, 90)) * q, axis=1)
        out[y:y + h] *= rng.uniform(0.55, 1.15)
        y += h
    return np.clip(out, 0, 1)


class Film:
    def __init__(self):
        self.room = None
        self.plan = None
        self.kept = (None, None)
        self.typed = (None, None)

    # ---- the room
    def glass(self, n):
        """The glass's picture at frame n, and the same with twice the dots while the camera is near enough to see them."""
        if n < fr(B_NEWS):
            k = typed_count(n)
            if self.typed[0] != k:
                self.typed = (k, typed_screen(TYPED, k, 3))
            return self.typed[1], None
        i = max(j for j, m in enumerate(MONITOR) if fr(m[0]) <= n)
        a, b, key, src, tear = MONITOR[i]
        pic = stretch(key, src, fr(b) - fr(a))[n - fr(a)]
        big = stretch(key, src, fr(b) - fr(a), 2)[n - fr(a)] if scale_at(fr(a)) > 1.0 else None
        if tear and n - fr(a) < 3:
            pic = torn_screen(pic, n)
            big = None if big is None else torn_screen(big, n, 2)
        return pic, big

    def room_part(self, n):
        if self.room is None:
            self.room = Room()
        t = n / FPS
        smoke = 1.0 - 0.45 * float(ramp(3.0, 5.5, t)) - 0.15 * float(ramp(5.5, 12.0, t))
        fade = float(ramp(0.2, 3.3, t))
        pic, big = self.glass(n)
        cam = draw_back(n)
        return room_frame(self.room, t, pic, smoke_amount=smoke, fade=fade, cam=cam, close=big, oval=dark_oval(cam))

    # ---- the quick run of pages
    def run_plan(self):
        if self.plan is None:
            rng = np.random.default_rng(71)
            f0, f1 = fr(B_RUN), fr(B_TURN)
            pew = [("pew2019", 0, "wide", 99), ("pew2019", 1, "close", 99), ("pew2019", 0, "close", 99), ("pew2019", 1, "wide", 99),
                   ("pew2019", 0, "wide", 0), ("pew2019", 1, "close", 25), ("pew2019", 0, "close", 14)]
            gal = [("gallup2021", 0, "wide", 99), ("gallup2021", 1, "close", 99), ("gallup2021", 0, "close", 99), ("gallup2021", 1, "wide", 99),
                   ("gallup2021", 0, "wide", 0), ("gallup2021", 1, "close", 20), ("gallup2021", 0, "close", 19)]
            plan, n, i = [], f0, 0
            while n < f1:
                hold = int(rng.integers(2, 5))
                pool = pew if (n - f0) / (f1 - f0) < 0.46 else gal
                v = pool[i % len(pool)]
                j = dict(dx=float(rng.uniform(-150, 150)), dy=float(rng.uniform(-70, 70)), scale=float(rng.uniform(0.85, 1.3)),
                         roll=float(rng.uniform(-4, 4)), yaw=float(rng.uniform(-10, 10)), zoom=float(rng.uniform(0.34, 0.6)))
                plan.append((n, min(f1, n + hold), v, j))
                n += hold
                i += 1
            self.plan = plan
        return self.plan

    def run_part(self, n):
        start, _, (aid, i, kind, k), j = next(q for q in self.run_plan() if q[0] <= n < q[1])
        if self.kept[0] != start:                            # a framing is held for its two to four frames
            if kind == "wide":
                pic = article_wide(aid, i, k, 0.0, scale=j["scale"], roll=j["roll"], yaw=j["yaw"], nudge=(j["dx"], j["dy"]))
            else:
                pic = article_close(aid, i, k, 0.0, zoom=j["zoom"], yaw=-18 + j["yaw"], roll=4 + j["roll"], blur=2.2, hold=True, nudge=(j["dx"] * 3, j["dy"] * 3))
            self.kept = (start, pic)
        return self.kept[1]

    # ---- every frame
    def frame(self, n):
        t = n / FPS
        if n < fr(B_SEARCH):
            return self.room_part(n)
        if n < fr(B_GOOGLE):
            f0, f1 = fr(B_SEARCH), fr(B_GOOGLE)
            return search_close(search_count(n), (n - f0) / (f1 - f0 - 1), t)
        if n < fr(B_SWEEP):
            f0, f1 = fr(B_GOOGLE), fr(B_SWEEP)
            return google_wide((n - f0) / (f1 - f0 - 1), t)
        if n < fr(B_RUN):
            f0, f1 = fr(B_SWEEP), fr(B_RUN)
            if n == f1 - 1:                                  # the reference's one black frame before the run
                return finish(np.zeros((H, W, 3), np.float32), t, grain=0.0, mark=False)
            return article_close("pew2019", 0, sweep_count(n), t, zoom=0.62, glide=(0, SWEEP_LETTERS, (n - f0) / (f1 - f0 - 2)))
        if n < fr(B_TURN):
            return self.run_part(n)
        if n < fr(B_BARNA):
            f0, f1 = fr(B_TURN), fr(B_BARNA)
            return article_close("pew2025", 0, turn_count(n), t, zoom=0.40 + 0.03 * (n - f0) / (f1 - f0 - 1), yaw=-18, roll=4.0, blur=1.4, hold=True)
        if n < fr(B_STATIC):
            f0, f1 = fr(B_BARNA), fr(B_STATIC)
            return article_wide("barna2025", 0, barna_count(n), t, scale=0.74 + 0.04 * (n - f0) / (f1 - f0 - 1), roll=1.5, yaw=6)
        if n < fr(B_TITLE):
            j = n - fr(B_STATIC)
            if j in STATIC_FLASH:
                return title_frame("flash", t, seed=j)
            if j in STATIC_BLACK:
                return title_frame("black", t)
            return title_frame("torn", t, seed=j // 2)
        if n < fr(B_FROM):
            return title_frame("still", t)
        if n < fr(B_CROSS):
            j = n - fr(B_FROM)
            return title_frame("flash" if j == 0 else "black" if j == 1 else "from", t, seed=90 + j)
        j = n - fr(B_CROSS)
        if j < 2 or n >= fr(B_END) - 8:
            return title_frame("black", t)
        return title_frame("mark", t)


# The title's interference, frame by frame, after the reference's own (its frames 878 to 924).
STATIC_FLASH = {4, 9, 17, 18, 25, 31, 36, 39}
STATIC_BLACK = {0, 1, 5, 10, 19, 26, 32, 40}


# ------------------------------------------------------------------ the sound, in parts he can change
# His word, 2026-12-07: "allow me to switch out the sound effects with ease ... And same thing with the audio.
# Leave the Vox in ... Just allow me to change the sound effects and the background music." So the sound is
# kept in three kinds of part: the news voices (they stay), the background music (a stand-in, to be changed),
# and each effect as one short sound with the seconds it falls on (to be changed, one by one).
SR = 48000


def heard(key, start, dur):
    """A stretch of a broadcast's own sound, as a small speaker gives it."""
    import subprocess
    from scipy import signal
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % start, "-t", "%.3f" % dur, "-i", SOURCES[key],
                          "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    x = x[:int(dur * SR)]
    sos = signal.butter(3, [260, 3900], btype="band", fs=SR, output="sos")
    x = signal.sosfilt(sos, x)
    peak = np.percentile(np.abs(x), 99.5) + 1e-6
    x = np.tanh(x / peak * 1.4) * 0.5
    edge = int(0.003 * SR)
    x[:edge] *= np.linspace(0, 1, edge)
    x[-edge:] *= np.linspace(1, 0, edge)                     # three thousandths of a second, so a cut does not click
    return x.astype(np.float32)


def effects():
    """Each effect as one sound, with where it falls: (key, name, what it is, the sound, [(second, gain), ...]).

    Made in code, as stand-ins. One sound to a kind, so that changing the kind's sound changes every place it falls."""
    from scipy import signal
    rng = np.random.default_rng(12)
    band = lambda lo, hi, x: signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)

    def shot(dur):
        return np.arange(int(dur * SR), dtype=np.float32) / SR

    x = shot(0.09)
    key = (band(1500, 6500, rng.normal(0, 1, len(x))) * np.exp(-x / 0.010) * 0.5 + np.sin(2 * np.pi * 180 * x) * np.exp(-x / 0.028) * 0.7)
    x = shot(0.06)
    click = (band(2200, 7000, rng.normal(0, 1, len(x))) * np.exp(-x / 0.006) * 0.6 + np.sin(2 * np.pi * 240 * x) * np.exp(-x / 0.015) * 0.4)
    static = band(500, 9000, rng.normal(0, 1, int(0.1 * SR)))
    a, b = int(B_RUN * BEAT * SR), int(B_TURN * BEAT * SR)
    span = np.arange(b - a, dtype=np.float32) / (b - a)
    rise = np.sin(2 * np.pi * np.cumsum(180 + 900 * span ** 2) / SR) * 0.07 * span ** 1.5 + band(1800, 7000, rng.normal(0, 1, b - a)) * 0.05 * span ** 2
    frames = fr(B_TITLE) - fr(B_STATIC)
    interference = np.zeros(int(frames / FPS * SR) + SR // 10, np.float32)
    for j in range(frames):
        i = int(j / FPS * SR)
        n = int(SR / FPS)
        if j in STATIC_FLASH:
            interference[i:i + n] += band(200, 12000, rng.normal(0, 1, n)) * 0.30
        elif j not in STATIC_BLACK:
            interference[i:i + n] += band(900, 5000, rng.normal(0, 1, n)) * 0.06
    burst = band(200, 12000, rng.normal(0, 1, int(SR / FPS)))

    typed = [n for n in range(1, fr(B_NEWS)) if typed_count(n) > typed_count(n - 1) and TYPED[typed_count(n) - 1] != " "]
    searched = [n for n in range(fr(B_SEARCH), fr(B_GOOGLE)) if search_count(n) > search_count(n - 1)]
    vary = lambda frames_, g: [(n / FPS, g * float(rng.uniform(0.8, 1.1))) for n in frames_]
    clicks = []
    for first, count, top in ((B_SWEEP, sweep_count, SWEEP_LETTERS), (B_TURN, turn_count, 32), (B_BARNA, barna_count, 51)):
        clicks.append((next(n for n in range(fr(first), fr(first) + 200) if count(n) >= 1) / FPS, 0.10))
        clicks.append((next(n for n in range(fr(first), fr(first) + 300) if count(n) >= top) / FPS, 0.07))
    return [
        ("keys-monitor", "Typing on the monitor", "A key for each letter of LATEST REPORT", key, vary(typed, 0.16)),
        ("tear", "The monitor changing story", "Static for three frames as a new broadcast comes on", static, [(fr(m[0]) / FPS, 0.10) for m in MONITOR if m[4]]),
        ("keys-search", "Typing in the search bar", "A key for each letter of the question", key, vary(searched, 0.20)),
        ("click", "The pointer on the highlights", "A press where each highlight starts and a release where it ends", click, clicks),
        ("rise", "The build under the fast pages", "A rise through the quick run of pages, cut dead at the turn", rise, [(B_RUN * BEAT, 1.0)]),
        ("interference", "The title's interference", "Static with the title's torn frames and frames of light", interference, [(fr(B_STATIC) / FPS, 1.0)]),
        ("burst", "The flash before the credit", "One frame of static", burst, [(fr(B_FROM) / FPS, 0.22)]),
    ]


def music():
    """The stand-in for his background music: the reference's low tone struck on every half beat from the fourth
    beat to the turn, a bed under it, and a quiet chord under the two held headlines."""
    total = int(B_STATIC * BEAT * SR)
    out = np.zeros(total + SR, np.float32)
    tt = np.arange(total + SR, dtype=np.float32) / SR
    half = BEAT / 2
    hit_t = np.arange(int(0.5 * SR), dtype=np.float32) / SR
    hit = (np.sin(2 * np.pi * 67.3 * hit_t) + 0.45 * np.sin(2 * np.pi * 134.6 * hit_t) + 0.2 * np.sin(2 * np.pi * 201.9 * hit_t))
    hit *= np.exp(-hit_t / 0.11) * np.clip(hit_t / 0.006, 0, 1)
    k = 0
    while 4 * BEAT + k * half < B_TURN * BEAT - 0.01:
        at = 4 * BEAT + k * half
        gain = 0.30 * min(1.0, 0.25 + k / 8.0) * (1.0 if k % 2 == 0 else 0.72)
        gain *= 1.0 + 0.5 * float(ramp(B_RUN * BEAT, B_TURN * BEAT, at))
        i = int(at * SR)
        x = hit[:max(0, int(B_TURN * BEAT * SR) - i)]          # nothing rings past the turn: the sound is cut dead there
        out[i:i + len(x)] += x * gain
        k += 1
    bed = (np.sin(2 * np.pi * 67.3 * tt) * 0.05 + np.sin(2 * np.pi * 100.9 * tt) * 0.02) * (1 + 0.3 * np.sin(2 * np.pi * 0.31 * tt))
    out += bed * ramp(1.5, 4.0, tt) * (tt < B_TURN * BEAT)
    a, b = int(B_TURN * BEAT * SR), int(B_STATIC * BEAT * SR)
    span = np.arange(b - a, dtype=np.float32) / SR
    chord = (np.sin(2 * np.pi * 67.3 * span) + 0.6 * np.sin(2 * np.pi * 100.9 * span) + 0.35 * np.sin(2 * np.pi * 134.6 * span)) * 0.05
    out[a:b] += chord * np.clip(span / 0.5, 0, 1) * np.clip((span[-1] - span) / 0.05, 0, 1)
    return out[:total]


def voices():
    """The broadcasts' own voices, laid where each is heard. These stay."""
    total = int(fr(B_END) / FPS * SR)
    out = np.zeros(total + SR, np.float32)
    for beat, plus, src, start, dur, gain in VOICES:
        x = heard(src, start, dur)
        i = int((beat * BEAT + plus) * SR)
        out[i:i + len(x)] += x * 0.62 * gain
    return out[:total]


def write_wav(path, x):
    import wave
    pcm = (np.clip(np.stack([x, x], axis=1), -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return path


def sound(folder):
    """Every part of the sound as its own file, and the mix of them all.

    voices.wav, music.wav and effects.wav each run the film's whole length and add up to mix.wav exactly, so any one
    can be left out or replaced. Each effect is also there alone (fx-<key>.wav), and cues.json says where it falls.
    For an editor, each effect is there once more as a track of the film's whole length with the sound already at
    its places and its level (track-<key>.wav): the tracks add up to effects.wav."""
    os.makedirs(folder, exist_ok=True)
    total = int(fr(B_END) / FPS * SR)
    vox = voices()
    mus = np.zeros(total, np.float32)
    m = music()
    mus[:len(m)] = m
    fx = np.zeros(total + SR, np.float32)
    cues, tracks = [], {}
    for key, name, what, shot, places in effects():
        peak = float(np.abs(shot).max()) or 1.0
        one = np.zeros(total + SR, np.float32)
        for at, gain in places:
            i = int(at * SR)
            x = shot[:max(0, len(one) - i)]
            one[i:i + len(x)] += x * gain
        fx += one
        tracks[key] = one[:total]
        cues.append({"key": key, "name": name, "what": what, "file": "fx-%s.wav" % key, "seconds": round(len(shot) / SR, 3),
                     "peak": peak, "at": [[round(at, 4), round(gain, 4)] for at, gain in places]})
    fx = fx[:total]
    level = 0.89 / max(1e-6, float(np.abs(vox + mus + fx).max()))       # one level for all, so the parts add up to the mix
    write_wav(os.path.join(folder, "voices.wav"), vox * level)
    write_wav(os.path.join(folder, "music.wav"), mus * level)
    write_wav(os.path.join(folder, "effects.wav"), fx * level)
    write_wav(os.path.join(folder, "mix.wav"), (vox + mus + fx) * level)
    for key, one in tracks.items():
        write_wav(os.path.join(folder, "track-%s.wav" % key), one * level)
    for (key, name, what, shot, places), c in zip(effects(), cues):
        write_wav(os.path.join(folder, c["file"]), shot / c["peak"] * 0.9)   # each effect alone, at a full level
        c["gain"] = round(c["peak"] / 0.9 * level, 5)                        # what to multiply its file by, with its own gain, in the mix
    json.dump({"length": round(total / SR, 3), "level": round(level, 5), "music": {"file": "music.wav", "from": 0.0},
               "voices": {"file": "voices.wav", "from": 0.0}, "effects": cues}, open(os.path.join(folder, "cues.json"), "w"), indent=1)
    return os.path.join(folder, "mix.wav")


# ------------------------------------------------------------------ rendering
def render_part(first, last, path):
    """Frames first to last (not last itself) into one file without loss, for the master to be joined from."""
    import subprocess
    film = Film()
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (W, H), "-r", str(FPS),
                            "-i", "-", "-c:v", "libx264", "-preset", "ultrafast", "-qp", "0", "-pix_fmt", "yuv444p", path], stdin=subprocess.PIPE)
    for n in range(first, last):
        enc.stdin.write(np.ascontiguousarray(film.frame(n)).tobytes())
        if (n - first) % 60 == 0:
            print("part %d: frame %d of %d to %d" % (first, n, first, last), flush=True)
    enc.stdin.close()
    if enc.wait() != 0:
        raise SystemExit("the encoder failed on part %d" % first)


def render(workers=4):
    """The master: every frame, in parts side by side, joined, with the sound."""
    import subprocess
    os.makedirs(os.path.join(OUT, "parts"), exist_ok=True)
    jobs = parts()
    running, todo = [], list(jobs)
    while todo or running:
        while todo and len(running) < workers:
            a, b, path = todo.pop(0)
            running.append(subprocess.Popen([sys.executable, os.path.abspath(__file__), "--part", str(a), str(b), path]))
        done = [p for p in running if p.poll() is not None]
        for p in done:
            if p.returncode != 0:
                raise SystemExit("a part failed")
            running.remove(p)
        if not done:
            import time
            time.sleep(1.0)
    join()


def parts():
    total = fr(B_END)
    # parts begin where a shot begins, so no part needs another's state; the room is four, to be made side by side
    marks = sorted({0, fr(12), fr(22), fr(32), fr(B_SEARCH), fr(B_SWEEP), fr(B_RUN), fr(B_TURN), fr(B_STATIC), total})
    return [(a, b, os.path.join(OUT, "parts", "part-%04d.mkv" % a)) for a, b in zip(marks, marks[1:])]


def join():
    """The parts joined into the master with the sound; a lighter copy to send; the same film with the news voices
    alone, for the effects and the music to be laid over it elsewhere; and two copies small enough for the board."""
    import subprocess
    listing = os.path.join(OUT, "parts", "list.txt")
    with open(listing, "w") as f:
        for _, _, path in parts():
            f.write("file '%s'\n" % path)
    folder = os.path.join(OUT, "sound")
    mix = sound(folder)
    master = os.path.join(OUT, "edit-7-intro.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing, "-i", mix,
                    "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-r", str(FPS),
                    "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", master], check=True)
    os.makedirs(os.path.join(OUT, "send"), exist_ok=True)
    send = os.path.join(OUT, "send", "purify-2.0-trailer-intro.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", master, "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-maxrate", "12M", "-bufsize", "24M",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", send], check=True)
    alone = os.path.join(OUT, "send", "purify-2.0-trailer-intro-voices-only.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", send, "-i", os.path.join(folder, "voices.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", alone], check=True)
    os.makedirs(os.path.join(OUT, "board"), exist_ok=True)
    for name, track in (("trailer-intro-mix.mp4", mix), ("trailer-intro-voices.mp4", os.path.join(folder, "voices.wav"))):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", master, "-i", track, "-map", "0:v", "-map", "1:a", "-vf", "scale=1280:720:flags=lanczos",
                        "-c:v", "libx264", "-preset", "slow", "-b:v", "2500k", "-maxrate", "3200k", "-bufsize", "6400k", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", os.path.join(OUT, "board", name)], check=True)
    print(master, send, alone)


def picture():
    """The parts joined into the picture alone, with no sound: for a cut whose sound is still to be mixed."""
    import subprocess
    listing = os.path.join(OUT, "parts", "list.txt")
    with open(listing, "w") as f:
        for _, _, path in parts():
            f.write("file '%s'\n" % path)
    out = os.path.join(OUT, "edit-7-intro-picture.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing, "-an",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", out], check=True)
    print(out)


def check_frames(numbers):
    """Single frames of the film, to look at before anything is rendered whole."""
    os.makedirs(os.path.join(OUT, "check"), exist_ok=True)
    film = Film()
    for n in numbers:
        cv2.imwrite(os.path.join(OUT, "check", "f%04d.jpg" % n), film.frame(n), [cv2.IMWRITE_JPEG_QUALITY, 90])
        print("frame", n, "%.2f s" % (n / FPS), flush=True)


# ------------------------------------------------------------------ the storyboard's stills
def save(name, frame):
    os.makedirs(os.path.join(OUT, "stills"), exist_ok=True)
    p = os.path.join(OUT, "stills", name + ".jpg")
    cv2.imwrite(p, frame, [cv2.IMWRITE_JPEG_QUALITY, 93])
    print(name, frame.shape)


def stills(only=None):
    room = None
    tv = lambda n: os.path.join(CLIPS, "tv", n)
    nbc = os.path.join(WORK, "ref", "second.mp4")
    q = len(json.load(open(os.path.join(WEB, "screens.json")))["query"])

    def rm(t, screen, smoke):
        nonlocal room
        if room is None:
            room = Room()
        return room_frame(room, t, screen, smoke_amount=smoke)

    shots = {
        "01-latest-report": lambda: rm(2.6, typed_screen("LATEST REPORT", 13), 1.0),
        "02-church-scandal": lambda: rm(5.0, grade_screen(clip_frame(nbc, 6.0)), 0.6),
        "03-below-majority": lambda: rm(8.4, grade_screen(clip_frame(tv("church50-fox.mp4"), 15.0)), 0.5),
        "04-loneliness": lambda: rm(10.8, grade_screen(clip_frame(tv("genz-abc7.mp4"), 28.6)), 0.45),
        "05-nation-divided": lambda: rm(13.2, grade_screen(clip_frame(tv("riots-wnn.mp4"), 16.2)), 0.45),
        "06-street-clash": lambda: rm(15.6, grade_screen(clip_frame(tv("clash-cbs.mp4"), 9.4)), 0.4),
        "07-search-close": lambda: search_close(18, 0.52, 20.5),
        "08-google": lambda: google_wide(0.5, 24.0),
        "09-article-close": lambda: article_close("pew2019", 0, 14, 27.5, zoom=0.62),
        "10-article-head": lambda: article_wide("pew2019", 0, 99, 30.0, roll=-2.0, yaw=-8),
        "11-gallup": lambda: article_wide("gallup2021", 0, 99, 31.0, roll=1.5, yaw=6),
        "12-the-turn": lambda: article_close("pew2025", 0, 99, 34.0, zoom=0.40, yaw=-18, roll=4.0, blur=1.4, hold=True),
        "13-resurgence": lambda: article_wide("barna2025", 0, 99, 36.0, scale=0.74, roll=1.5, yaw=6),
        "14-title-torn": lambda: title_frame("torn", 38.0, seed=4),
        "15-title": lambda: title_frame("still", 39.5),
        "16-from": lambda: title_frame("from", 41.5),
        "17-mark": lambda: title_frame("mark", 43.0),
    }
    for name, make in shots.items():
        if only and not any(o in name for o in only):
            continue
        save(name, make())


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--stills" in args:
        stills([a for a in args if not a.startswith("--")])
    elif "--frames" in args:
        check_frames([int(a) for a in args if a.isdigit()])
    elif "--sound" in args:
        print(sound(os.path.join(OUT, "sound")))
    elif "--part" in args:
        i = args.index("--part")
        render_part(int(args[i + 1]), int(args[i + 2]), args[i + 3])
    elif "--join" in args:
        join()
    elif "--picture" in args:
        picture()
    elif "--render" in args:
        render()
    else:
        print(__doc__)
