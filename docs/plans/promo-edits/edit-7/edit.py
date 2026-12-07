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
light is a soft pool with no beams, and the type is DM Sans.

  python3 docs/plans/promo-edits/edit-7/edit.py --stills     # the storyboard's stills, and nothing else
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


def _box(img, x0, y0, x1, y1, v, r=0):
    x0, y0, x1, y1 = [int(round(q)) for q in (x0 + OX, y0 + OY, x1 + OX, y1 + OY)]
    if r <= 0:
        cv2.rectangle(img, (x0, y0), (x1, y1), float(v), -1, cv2.LINE_AA)
        return
    cv2.rectangle(img, (x0 + r, y0), (x1 - r, y1), float(v), -1, cv2.LINE_AA)
    cv2.rectangle(img, (x0, y0 + r), (x1, y1 - r), float(v), -1, cv2.LINE_AA)
    for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)):
        cv2.circle(img, (cx, cy), r, float(v), -1, cv2.LINE_AA)


def build_room():
    """The room's layers. Each is (own light, what the monitor's light adds, cover)."""
    yy, xx = np.mgrid[0:WH, 0:WW].astype(np.float32)
    vx, vy = xx - OX, yy - OY                       # view coordinates

    # ---- far: the wall, the window and its blind
    far = 0.045 + 0.05 * np.exp(-(((vx - 965) / 900) ** 2) - ((vy - 420) / 620) ** 2)
    far = far.astype(np.float32)
    far += 0.02 * cloud(WW, WH, 1.6, 11)            # plaster, never flat
    wx0, wx1, wy0, wy1 = 532, 1402, -70, 705
    inside = ((vx > wx0) & (vx < wx1) & (vy > wy0) & (vy < wy1)).astype(np.float32)
    pitch = 18.0
    ph = (vy - wy0) % pitch / pitch
    slat = 0.62 + 0.38 * np.cos((ph - 0.42) * math.pi) ** 2      # each slat turns from light to its shadowed lip
    slat *= np.where(ph > 0.9, 0.35, 1.0)                        # the gap under it
    # daylight behind the blind: strongest high in the middle, falling away down and to the sides. A pool, no beams.
    pool = np.exp(-(((vx - 967) / 560) ** 2) - ((vy - 150) / 700) ** 2)
    blind = (0.16 + 0.62 * pool) * slat
    blind *= 1.0 + 0.10 * np.exp(-((vx - 985) / 26) ** 2)       # where the blind's two halves overlap
    for cx in (652, 1275):                                       # the ladder cords
        blind *= 1.0 - 0.45 * np.exp(-((vx - cx) / 2.2) ** 2)
        blind += 0.05 * np.exp(-((vx - cx - 5) / 1.8) ** 2) * pool
    far = far * (1 - inside) + blind * inside
    frame = np.zeros_like(far)
    _box(frame, wx0 - 14, wy0, wx0, wy1, 1)
    _box(frame, wx1, wy0, wx1 + 14, wy1, 1)
    _box(frame, wx0 - 30, wy1, wx1 + 30, wy1 + 16, 1)           # the sill
    far = far * (1 - frame) + (0.10 + 0.16 * pool) * frame
    far_lit = (0.05 + 0.04 * inside) * np.exp(-(((vx - 965) / 700) ** 2) - ((vy - 600) / 520) ** 2)
    # a shelf on the right wall, barely there
    shelf = np.zeros_like(far)
    _box(shelf, 1490, 318, 1590, 326, 1)
    _box(shelf, 1505, 258, 1532, 318, 0.8)
    _box(shelf, 1545, 280, 1575, 318, 0.6)
    far += 0.035 * shelf
    far_lit += 0.03 * shelf
    far = gauss(far, 2.2)

    # ---- mid: the desk, what stands on it, the monitor's body
    mid = np.zeros((WH, WW), np.float32)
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
        cx, cy = 372 + OX + r * math.cos(a), 800 + OY + r * math.sin(a) * 1.25
        cv2.ellipse(leaf, (int(cx), int(cy)), (int(prng.uniform(16, 34)), int(prng.uniform(5, 10))),
                    math.degrees(a) + prng.uniform(-25, 25), 0, 360, 1.0, -1, cv2.LINE_AA)
    pot = np.zeros_like(mid)
    cv2.fillConvexPoly(pot, np.array([[330 + OX, 800 + OY], [416 + OX, 800 + OY], [404 + OX, 892 + OY], [342 + OX, 892 + OY]], np.int32), 1.0, cv2.LINE_AA)
    for shape, own, lit in ((leaf, 0.10, 0.060), (pot, 0.13, 0.095)):
        cover = np.maximum(cover, shape)
        mid = mid * (1 - shape) + own * shape
        mid_lit = mid_lit * (1 - shape) + lit * shape * np.exp(-((vx - 420) / 260) ** 2)
    # the cup
    cup = np.zeros_like(mid)
    _box(cup, 1444, 826, 1552, 956, 1, r=10)
    cv2.ellipse(cup, (1566 + OX, 884 + OY), (24, 34), 0, -80, 80, 1.0, 9, cv2.LINE_AA)
    cover = np.maximum(cover, cup)
    shade = 0.55 + 0.45 * ramp(1552, 1444, vx)                  # lit from the monitor's side
    mid = mid * (1 - cup) + 0.26 * cup * shade
    mid_lit = mid_lit * (1 - cup) + 0.22 * cup * shade
    # a notebook and a pen, left of the keyboard
    note = np.zeros_like(mid)
    cv2.fillConvexPoly(note, np.array([[352 + OX, 934 + OY], [522 + OX, 928 + OY], [540 + OX, 972 + OY], [338 + OX, 980 + OY]], np.int32), 1.0, cv2.LINE_AA)
    cover = np.maximum(cover, note)
    mid = mid * (1 - note) + 0.17 * note
    mid_lit = mid_lit * (1 - note) + 0.16 * note
    cv2.line(mid_lit, (410 + OX, 962 + OY), (500 + OX, 940 + OY), 0.03, 4, cv2.LINE_AA)
    # the monitor: its neck and foot, then its bezel (the glass is put in each frame)
    neck = np.zeros_like(mid)
    _box(neck, 925, 815, 1005, 930, 1)
    foot = np.zeros_like(mid)
    cv2.fillConvexPoly(foot, np.array([[880 + OX, 912 + OY], [1050 + OX, 912 + OY], [1078 + OX, 958 + OY], [852 + OX, 958 + OY]], np.int32), 1.0, cv2.LINE_AA)
    for shape, own, lit in ((neck, 0.07, 0.10), (foot, 0.40, 0.36)):
        cover = np.maximum(cover, shape)
        mid = mid * (1 - shape) + own * shape
        mid_lit = mid_lit * (1 - shape) + lit * shape * (0.7 + 0.3 * ramp(958, 912, vy))
    bez = np.zeros_like(mid)
    _box(bez, *BEZEL, 1, r=14)
    cover = np.maximum(cover, bez)
    rim = bez - cv2.erode(bez, np.ones((5, 5), np.uint8))
    mid = mid * (1 - bez) + (0.15 + 0.10 * rim) * bez
    mid_lit = mid_lit * (1 - bez) + (0.06 + 0.16 * rim) * bez
    mid, mid_lit = gauss(mid, 1.6), gauss(mid_lit, 1.6)
    cover = gauss(cover, 1.2)

    # ---- near: the keyboard and the mouse, at the camera's feet
    near = np.zeros((WH, WW), np.float32)
    near_lit = np.zeros_like(near)
    ncover = np.zeros_like(near)
    kb = np.zeros_like(near)
    cv2.fillConvexPoly(kb, np.array([[792 + OX, 976 + OY], [1140 + OX, 976 + OY], [1166 + OX, 1022 + OY], [766 + OX, 1022 + OY]], np.int32), 1.0, cv2.LINE_AA)
    keys = ((((vx - 766) % 25) > 4) & (((vy - 976) % 11.5) > 3)).astype(np.float32)
    ncover = np.maximum(ncover, kb)
    near_lit += kb * (0.26 + 0.22 * keys)
    near += kb * (0.20 + 0.14 * keys)
    mouse = np.zeros_like(near)
    cv2.ellipse(mouse, (1246 + OX, 1002 + OY), (32, 16), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
    ncover = np.maximum(ncover, mouse)
    near_lit += mouse * 0.30
    near += mouse * 0.30
    near, near_lit, ncover = gauss(near, 2.4), gauss(near_lit, 2.4), gauss(ncover, 2.0)

    return {
        "far": (far, far_lit, None),
        "mid": (mid, mid_lit, cover),
        "near": (near, near_lit, ncover),
        "smoke": [cloud(1536, 864, 1.9, 21), cloud(1536, 864, 1.7, 22), cloud(1536, 864, 2.1, 23)],
    }


def view(img, s, k, cx=0.0, cy=0.0):
    """A layer as the camera sees it: scale s about the monitor, each depth answering by its own k."""
    sl = 1.0 + (s - 1.0) * k
    px, py = OX + 965 + cx * k, OY + 600 + cy * k          # the point the camera holds: the middle of the glass
    m = np.array([[sl, 0, W / 2 - sl * px + (965 - W / 2)], [0, sl, H / 2 - sl * py + (600 - H / 2)]], np.float32)
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0), m


def grade_screen(bgr):
    """A broadcast as the reference's monitor shows one: without colour, lifted, a cold green in its light."""
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    g = np.clip(0.035 + 0.86 * g ** 1.08, 0, 1)
    m = float(g.mean())
    return g * min(1.0, 0.40 / m) if m > 0 else g      # a white card is held down, so its words stay on it


TINT = np.array([0.86, 1.0, 0.90], np.float32)     # b, g, r of the monitor's light


def room_frame(room, t, screen, smoke_amount=1.0, s=None, fade=1.0):
    """One frame of the room. `screen` is the glass's picture (a float grey image) or None for dark glass."""
    if s is None:
        s = 1.10 - 0.0145 * t                      # the camera draws back at one speed
    far, far_lit, _ = room["far"]
    mid, mid_lit, cover = room["mid"]
    near, near_lit, ncover = room["near"]
    glass_w, glass_h = SCREEN[2] - SCREEN[0], SCREEN[3] - SCREEN[1]
    if screen is None:
        screen = np.full((glass_h, glass_w), 0.02, np.float32)
    screen = cv2.resize(screen, (glass_w, glass_h), interpolation=cv2.INTER_AREA)
    level = float(screen.mean())                   # how much light the glass gives the room

    f, _ = view(far, s, K_FAR)
    fl, _ = view(far_lit, s, K_FAR)
    pic = f + fl * level * 2.2
    m, mm = view(mid, s, K_MID)
    ml, _ = view(mid_lit, s, K_MID)
    c, _ = view(cover, s, K_MID)
    pic = pic * (1 - c) + (m + ml * level * 2.2) * c
    # the glass
    glass = np.zeros((WH, WW), np.float32)
    glass[OY + SCREEN[1]:OY + SCREEN[3], OX + SCREEN[0]:OX + SCREEN[2]] = screen
    gmask = np.zeros((WH, WW), np.float32)
    gmask[OY + SCREEN[1]:OY + SCREEN[3], OX + SCREEN[0]:OX + SCREEN[2]] = 1.0
    g, _ = view(glass, s, K_MID)
    gm, _ = view(gmask, s, K_MID)
    pic = pic * (1 - gm) + g * gm
    mirror = gauss(cv2.flip(g * gm, 0), 22)
    shift = int(2 * (BEZEL[3] + 70) * (1.0 + (s - 1.0) * K_MID) + 2 * (H / 2 - (1.0 + (s - 1.0) * K_MID) * 600) - H)
    mirror = np.roll(mirror, shift, axis=0) if abs(shift) < H else mirror * 0
    pic = pic + mirror * 0.10 * c * ramp(0.0, 1.0, c)
    n, _ = view(near, s, K_NEAR)
    nl, _ = view(near_lit, s, K_NEAR)
    nc, _ = view(ncover, s, K_NEAR)
    pic = pic * (1 - nc) + (n + nl * level * 2.2) * nc

    # the glass's light in the air: a soft pool around it
    halo = gauss(g * gm, 60) * 0.42 + gauss(g * gm, 16) * 0.12
    pic = pic + halo
    # smoke, three depths drifting at their own steady speeds, lit by whatever light is behind it
    small = cv2.resize(pic, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    light = cv2.resize(gauss(small, 22), (W, H), interpolation=cv2.INTER_LINEAR) * 2.1 + gauss(pic, 30) * 0.5 + 0.05
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    low = 0.22 + 0.78 * ramp(0.30, 0.86, yy) ** 1.5       # it lies low, as in the reference
    curl = drift(room["smoke"][2], 3.0 * t, 40.0, W, H) - 0.5
    for i, (vx_, vy_, gain) in enumerate(((9.0, -2.2, 1.00), (-6.0, -1.4, 0.80), (14.0, -3.0, 0.60))):
        d = drift(room["smoke"][i], vx_ * t * (1 + 0.3 * i), vy_ * t + 200 * i, W, H)
        mx = np.arange(W, dtype=np.float32)[None, :] + curl * 220
        my = np.arange(H, dtype=np.float32)[:, None] + curl * 120
        d = cv2.remap(d, mx.astype(np.float32), np.broadcast_to(my, (H, W)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        d = np.clip((d - 0.44) * 3.4, 0, 1) ** 1.6 * low * gain * smoke_amount
        pic = pic * (1 - 0.42 * d) + d * light
    pic = gauss(pic, 0.9) + gauss(np.clip(pic - 0.62, 0, 1), 10) * 0.5    # softness and bloom
    # the vignette: the reference's dark oval
    xx = (np.arange(W, dtype=np.float32) - 965) / (0.415 * W)
    yv = (np.arange(H, dtype=np.float32) - 560) / (0.52 * H)
    r = np.sqrt(xx[None, :] ** 2 + yv[:, None] ** 2)
    pic = pic * (1 - ramp(0.56, 1.06, r)) ** 1.5
    # colour: grey, with the glass's cold green where the glass lights it
    glow = np.clip(gauss(g * gm, 60) * 2.2 + g * gm, 0, 1)[..., None]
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


def typed_screen(text, n):
    """The glass before the news: the words typed on it, a letter at a time."""
    gw, gh = SCREEN[2] - SCREEN[0], SCREEN[3] - SCREEN[1]
    scr = np.full((gh, gw), 0.03, np.float32)
    full = words(text, 500, 30, tracking=7)
    part = words(text[:n], 500, 30, tracking=7) if n > 0 else None
    if part is not None:
        x0 = gw / 2 - full.shape[1] / 2
        put(scr, part, x0 + part.shape[1] / 2, gh / 2, 0.78)
        scr += gauss(scr, 5) * 0.6
    return scr


# ------------------------------------------------------------------ the camera that sits on a screen
def lens(tex, at, px_per, yaw, pitch, roll, focus_blur=0.0, depth_blur=9.0, lines=0.05, fringe=2.2, ground=0.0):
    """Film a flat screen from close by, at a slant, as the reference films its search field and its article.

    tex      the screen, a float BGR picture (the capture itself)
    at       the point of it the lens holds in the middle of the frame, in its pixels
    px_per   how many frame pixels one of its pixels covers where the lens is sharp
    yaw, pitch, roll   the slant, in degrees: yaw turns the screen about its upright, roll tilts the horizon
    What is nearer or farther than the held point goes soft in proportion (depth_blur, in frame pixels for a
    step of one screen-width in depth); the screen's own lines of pixels beat against the frame's as they do
    under a macro lens (lines); the colours part a little at edges (fringe, in frame pixels).
    """
    th, tw = tex.shape[:2]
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
    src = tex
    if lines > 0:                                            # the screen's rows of pixels
        row = 1.0 - lines * (0.5 + 0.5 * np.cos(np.arange(th, dtype=np.float32) * (2 * math.pi / max(2.0, 3.0 / px_per * 2))))
        src = tex * row[:, None, None]
    # a smaller copy first when the lens is far, so fine detail does not shimmer
    sharp = cv2.warpPerspective(src, hmat, (W, H), flags=cv2.INTER_LINEAR if px_per > 0.6 else cv2.INTER_AREA,
                                borderMode=cv2.BORDER_CONSTANT, borderValue=(ground, ground, ground))
    # how far each frame pixel's screen point lies from the plane of focus
    inv = np.linalg.inv(hmat)
    xs, ys = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    den = inv[2, 0] * xs + inv[2, 1] * ys + inv[2, 2]
    u = (inv[0, 0] * xs + inv[0, 1] * ys + inv[0, 2]) / den
    v = (inv[1, 0] * xs + inv[1, 1] * ys + inv[1, 2]) / den
    z = (a[2] * (u - at[0]) + b[2] * (v - at[1])) / (px_per * 1920.0)     # depth, in screen-widths
    radius = np.abs(z) * depth_blur * 12.0 + focus_blur
    levels = [0.0, 2.0, 5.0, 10.0, 18.0, 30.0]
    stack = [sharp] + [gauss(sharp, sg) for sg in levels[1:]]
    out = np.zeros_like(sharp)
    for i in range(len(levels) - 1):
        lo, hi = levels[i], levels[i + 1]
        wgt = np.clip((radius - lo) / (hi - lo), 0, 1)
        if i == 0:
            out = stack[0] * (1 - wgt)[..., None] + stack[1] * wgt[..., None]
        else:
            out = out * (1 - wgt)[..., None] + stack[i + 1] * wgt[..., None]
    if fringe > 0:                                           # the colours part: red one way, blue the other
        m1 = np.float32([[1, 0, fringe], [0, 1, 0]])
        m2 = np.float32([[1, 0, -fringe], [0, 1, 0]])
        out[..., 2] = cv2.warpAffine(out[..., 2], m1, (W, H), borderMode=cv2.BORDER_REPLICATE)
        out[..., 0] = cv2.warpAffine(out[..., 0], m2, (W, H), borderMode=cv2.BORDER_REPLICATE)
    return out


def load(name):
    im = cv2.imread(os.path.join(WEB, name), cv2.IMREAD_COLOR)
    if im is None:
        raise SystemExit("missing capture: " + name)
    return im.astype(np.float32) / 255.0


def grey(bgr, keep=0.0):
    g = bgr @ np.array([0.114, 0.587, 0.299], np.float32)
    return g[..., None] * (1 - keep) + bgr * keep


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


def search_close(k, p, t):
    """The search field, filmed close and at a slant while the question is typed (the reference's 13.2 to 16.6 s).

    k: letters typed so far. p: 0 to 1 through the shot; the lens tracks along the words at one speed."""
    g = screens()["google"]
    sc = g["strip"]["scale"]
    tex = load("google-strip-%02d.png" % k)
    fx, fy, fw, fh = g["field"]
    cx0, cy0 = g["strip"]["clip"]["x"], g["strip"]["clip"]["y"]
    left = (fx - cx0) * sc                                   # where the typed words begin, in the capture
    mid_y = (fy - cy0 + fh / 2) * sc
    full = font(400, 16 * sc).getlength(screens()["query"]) * 1.0
    at = (left + 40 + (full * 0.80) * p, mid_y + 26)
    pic = lens(grey(tex), at, 5.4 / sc * 2.25, yaw=-36, pitch=3, roll=11.5, depth_blur=6.0, lines=0.12, fringe=1.4, ground=0.03)
    pic = np.clip((pic - 0.085) * 1.55, 0, 1)                         # the page's dark ground taken down to black
    pic = pic + gauss(np.clip(pic - 0.35, 0, 1), 12) * 0.45           # the letters glow on the dark bar
    pic = oval(pic, 0.9)
    return finish(pic * ramp(0.0, 0.14, p), t, grain=0.02)


def google_wide(p, t):
    """Google's page with the question in its field (the reference's 16.6 to 20.0 s), the lens closing in slowly."""
    tex = grey(load("google-wide-%02d.png" % len(screens()["query"])))
    g = screens()["google"]
    bx, by, bw, bh = g["bar"]
    sc = tex.shape[1] / 1920.0
    at = ((bx + bw / 2) * sc, (by - 22) * sc)
    pic = lens(tex, at, (2.10 + 0.12 * p) / sc, yaw=0, pitch=0, roll=0, focus_blur=0.8, depth_blur=0, lines=0, fringe=0.8, ground=0.13)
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
    cv2.rectangle(tex, (x - t // 2, y0), (x + t // 2, y1), (0.08, 0.08, 0.08), -1)
    for yy in (y0, y1):
        cv2.rectangle(tex, (x - arm, yy - t // 2), (x + arm, yy + t // 2), (0.08, 0.08, 0.08), -1)


def article_close(aid, i, step, p, t, zoom=1.0, yaw=-33, roll=8.5, blur=3.4, hold=False):
    """An article filmed close while the highlight is drawn across a sentence (the reference's 20.0 to 23.6 s)."""
    rec = screens()["articles"][aid]["close"][i]
    st = rec["steps"][step]
    tex = load(st["file"])
    sc = 6.0
    clip = rec["clip"]
    ph = rec["where"]["phrase"]
    lines_ = rec["where"]["lines"]
    line_h = min(q[3] for q in lines_)
    if st["end"]:
        ex, ey, eh = (st["end"]["x"] - clip["x"]) * sc, (st["end"]["y"] - clip["y"]) * sc, st["end"]["h"] * sc
        cursor(tex, ex + 2, ey, eh, sc)
    else:
        ex, ey, eh = (ph["x"] - clip["x"]) * sc, (ph["y"] - clip["y"]) * sc, line_h * sc
        cursor(tex, ex - 2, ey, eh, sc)
    at = (ex - 0.9 * eh, ey + eh * 0.62)                     # the lens rides just behind the cursor
    if hold:                                                 # or rests on the phrase's last line, to be read
        lx, ly, lw, lh = lines_[-1]
        at = ((lx + lw / 2 - clip["x"]) * sc, (ly - clip["y"] - lh * 0.15) * sc)
    px_per = 330.0 / (line_h * sc) * zoom                    # a line of words about 330 frame pixels tall, as the reference's
    pic = lens(tex, at, px_per, yaw=yaw, pitch=5, roll=roll, depth_blur=blur, lines=0.09, fringe=4.2, ground=0.85)
    pic = pic * 0.86
    pic = oval(pic, 0.55, rx=0.75, ry=0.95)
    return finish(pic, t, grain=0.02)


def article_wide(aid, i, selected, t, at=None, scale=1.05, roll=0.0, yaw=0.0):
    """A page of the article, whole enough to read its head (the reference's quick run, 23.7 to 29.3 s)."""
    rec = screens()["articles"][aid]["wide"][i]
    st = rec["steps"][-1 if selected else 0]
    tex = load(st["file"])
    sc = 2.0
    ph = rec["where"]["phrase"]
    if at is None:
        at = ((ph["x"] + ph["w"] / 2) * sc, (ph["y"] + ph["h"] / 2 + 60) * sc)
    pic = lens(tex, at, scale / sc * 1.6, yaw=yaw, pitch=3 if yaw else 0, roll=roll, focus_blur=0.5, depth_blur=5.0 if yaw else 0, lines=0.05, fringe=1.4, ground=0.85)
    pic = pic * 0.88
    pic = oval(pic, 0.5, rx=0.8, ry=1.0)
    return finish(pic, t, grain=0.02)


# ------------------------------------------------------------------ the title
SILVER = np.array([0.94, 0.93, 0.90], np.float32)      # b, g, r: Silver Night's cold white, where the reference is green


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
    name = title_line([("INTRODUCING", 500, 26, 9), ("PURIFY", 600, 96, 18), ("2.0", 500, 34, 6)])
    pic = np.zeros((H, W, 3), np.float32)
    if kind == "still":
        pic += (name + gauss(name, 16) * 0.55)[..., None] * SILVER
    elif kind == "torn":
        torn = interference(name, seed, 0.55)
        glow = gauss(torn, 18) * 0.6
        pic += (torn + glow)[..., None] * SILVER
        pic[..., 0] += 0.4 * np.clip(np.roll(torn, 5, axis=1) - torn, 0, 1)      # the colours part a little, cold
        pic[..., 2] += 0.3 * np.clip(np.roll(torn, -5, axis=1) - torn, 0, 1)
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
            room = build_room()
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
        "09-article-close": lambda: article_close("pew2019", 0, 1, 0.5, 27.5, zoom=0.62),
        "10-article-head": lambda: article_wide("pew2019", 0, True, 30.0, roll=-2.0, yaw=-8),
        "11-gallup": lambda: article_wide("gallup2021", 0, True, 31.0, roll=1.5, yaw=6),
        "12-the-turn": lambda: article_close("pew2025", 0, 3, 0.9, 34.0, zoom=0.40, yaw=-18, roll=4.0, blur=1.4, hold=True),
        "13-resurgence": lambda: article_wide("barna2025", 0, True, 36.0, scale=0.74, roll=1.5, yaw=6),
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
    if "--stills" in sys.argv:
        stills([a for a in sys.argv[1:] if not a.startswith("--")])
    else:
        print(__doc__)
