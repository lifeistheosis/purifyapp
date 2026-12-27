"""Promo edit 8, "Facing East": the tools. A square cut from a film, the reference's own light and colour laid on it, and
the reference's treatments of a frame. shots.py says which picture stands where, edit.py puts the film together.

The look is measured, not guessed: grades.json holds, for each of the reference's frames that begins a shot, flashes or is
treated, 25 steps of its light and the colour of 11 levels of it. A picture of ours is given the same steps and the same
colours, so that a shot of ours is as dark, as hard and as cold as theirs at the same moment.
"""
import json
import math
import os

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-8")
ART, FILM, OUT = os.path.join(WORK, "art"), os.path.join(WORK, "film"), os.path.join(WORK, "out")
W = H = 1080
RF = 20          # the reference's frames a second: every number in these files is one of its frames
INK = np.float32([229, 244, 246]) / 255      # its white
NIGHT = np.float32([13, 14, 17]) / 255       # its black
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
CX = CY = W / 2
RAD = np.sqrt((XX - CX) ** 2 + (YY - CY) ** 2) / CX
PLAIN = np.float32([.2126, .7152, .0722])
QS = [0, .5, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 98, 99.5, 100]
LEVELS = np.linspace(0, 1, 11)


# ------------------------------------------------------------------ small tools
_cache, _held = {}, [0]
HOLD = 900 * 2 ** 20          # how much one process keeps at hand: four of them run at once


def _size(v):
    return v.nbytes if isinstance(v, np.ndarray) else sum(map(_size, v)) if isinstance(v, (tuple, list)) else 0


def once(key, make):
    """A thing made once and kept, the one longest unused let go first when too much is held."""
    if key in _cache:
        v = _cache.pop(key)
        _cache[key] = v
        return v
    v = make()
    _cache[key] = v
    _held[0] += _size(v)
    while _held[0] > HOLD and len(_cache) > 1:
        old = next(iter(_cache))
        _held[0] -= _size(_cache.pop(old))
    return v


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(x, s):
    return cv2.GaussianBlur(x, (0, 0), s) if s > 0 else x


def rng(*seed):
    return np.random.default_rng([int(abs(s) * 1000) for s in seed])


def cloud(seed, cells=(5, 10, 20, 40, 80), size=(H, W), fall=.55):
    """A field of soft noise, 0 to 1, the same for the same seed."""
    def make():
        r = np.random.default_rng(seed)
        acc = np.zeros(size, np.float32)
        for i, k in enumerate(cells):
            acc += fall ** i * cv2.resize(r.random((k + 2, k + 2)).astype(np.float32), size[::-1], interpolation=cv2.INTER_CUBIC)
        return (acc - acc.min()) / (acc.max() - acc.min())
    return once(("cloud", seed, cells, size, fall), make)


def grain(f, amount=.018, size=1.0):
    """Film grain that changes with the reference's frame."""
    n = rng(80000 + int(f)).normal(0, 1, (round(H / size), round(W / size))).astype(np.float32)
    n = blur(n, .7)
    n = cv2.resize(n, (W, H), interpolation=cv2.INTER_LINEAR) if size != 1 else n
    return n * amount / n.std()


# ------------------------------------------------------------------ a picture of a film, or of the art
LETTERBOX = {k: (0, 88, 1278, 633) for k in ("hand", "lampost", "profile", "winb", "shoreb", "royalb")}
CALM = .020          # below this much change round a point, a picture is flat there: sky, snow, a plain wall


def calm(x):
    """A squeezed film's blocks, smoothed where the picture is flat and light, and nowhere else."""
    l = x @ PLAIN
    m = cv2.blur(l, (17, 17))
    sd = np.sqrt(np.maximum(0, cv2.blur(l * l, (17, 17)) - m * m))
    k = (step(CALM * 1.6, CALM * .6, blur(sd, 3)) * step(.12, .30, m))[..., None]
    return x * (1 - k) + blur(x, 7) * k


def still(name, i):
    """The i-th picture of a film stretch (fetch.py), its black bars cut away, 0 to 1. With "art:" before it, a still picture."""
    def load():
        if name.startswith("art:"):
            im = Image.open(os.path.join(ART, name[4:] + ".jpg")).convert("RGB")
            return np.asarray(im).astype(np.float32) / 255
        im = Image.open(os.path.join(FILM, name, "%03d.jpg" % i)).convert("RGB")
        a = LETTERBOX.get(name) or ((0, 137, 1920, 944) if im.width == 1920 else None)
        x = np.asarray(im.crop(a) if a else im)
        x = cv2.bilateralFilter(x, 5, 14, 3).astype(np.float32) / 255
        return calm(x) if im.width < 1300 else (blur(x, 1.1) if im.width == 1920 else x)
    return once(("still", name, i), load)


def square(name, i=1, cx=.5, cy=.5, size=1.0, mirror=False, turn=0.0, beyond="edge", fade=60, to=(.5, .5), foot=1.0, mask=None):
    """A square cut from a picture and laid on the frame. The picture's point (cx, cy), in parts of its width and height,
    stands at `to` on the frame. size: the square's side, in parts of the picture's height, more than 1 when the figure has
    to stand smaller than the film gives it. beyond: what fills the frame outside the picture: "edge" (its own edge runs
    on, softly), "dark", "light", "turned". turn: degrees, clockwise. foot: how much of the picture's height is used, less
    than 1 where words stand under it. mask: a figure's mask of the picture's own size; then the mask is given back, laid
    as the picture would be."""
    x = still(name, int(round(i))) if isinstance(name, str) else name
    x = x if mask is None else mask
    h, w = x.shape[:2]
    s = H / (size * h)
    px, py = cx * w, cy * h
    if foot < 1:
        x = x[:int(h * foot)]
        h = x.shape[0]
    if s < .75:
        k = max(.1, s * 1.3)
        x = cv2.resize(x, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        h, w = x.shape[:2]
        s, px, py = s / k, px * k, py * k
    r = math.radians(turn)
    a, b = s * math.cos(r), s * math.sin(r)
    sx = -1 if mirror else 1
    m = np.float32([[sx * a, -b, 0], [sx * b, a, 0]])
    m[0, 2] = to[0] * W - m[0, 0] * px - m[0, 1] * py
    m[1, 2] = to[1] * H - m[1, 0] * px - m[1, 1] * py
    if mask is not None:
        return np.clip(cv2.warpAffine(x, m, (W, H), flags=cv2.INTER_CUBIC), 0, 1)
    mode = {"edge": cv2.BORDER_REPLICATE, "turned": cv2.BORDER_REFLECT_101}.get(beyond, cv2.BORDER_CONSTANT)
    y = cv2.warpAffine(x, m, (W, H), flags=cv2.INTER_LANCZOS4 if s > 1 else cv2.INTER_AREA, borderMode=mode)
    inside = cv2.warpAffine(np.ones((h, w), np.float32), m, (W, H), flags=cv2.INTER_LINEAR)
    if inside.min() < .5 and beyond != "turned":
        if beyond == "edge":                                     # the edge's own colour, its streaks smoothed away
            soft = blur(y, fade * .8)
            k = step(.35, 1.0, blur(inside, fade * .25))[..., None]
            y = soft * (1 - k) + y * k
        else:
            k = step(.5, 1.0, blur(inside, fade * .5))[..., None]
            y = y * k + (1.0 if beyond == "light" else 0.0) * (1 - k)
    return np.clip(y, 0, 1)


# ------------------------------------------------------------------ the reference's light and colour
def grades():
    return once("grades", lambda: {int(k): v for k, v in json.load(open(os.path.join(HERE, "grades.json"))).items()})


def grade_at(f):
    """The measured light and colour at a frame, or the nearest one before it."""
    g = grades()
    k = max((n for n in g if n <= int(f)), default=min(g))
    return g[k]


def curve(l, mid=.5, con=6.0):
    """Contrast as film has it: soft at both ends, steep in the middle. mid: what becomes middle grey."""
    a, b = 1 / (1 + math.exp(con * mid)), 1 / (1 + math.exp(-con * (1 - mid)))
    return (1 / (1 + np.exp(-con * (l - mid))) - a) / (b - a)


def tint(l, f):
    """A picture in one tone, 0 to 1, in the reference's own colours at that frame."""
    c = np.float32(grade_at(f)["c"]) / 255
    l = np.clip(l, 0, 1)
    return np.stack([np.interp(l, LEVELS, c[:, k]) for k in range(3)], -1).astype(np.float32)


def light(x, f, amount=.85, clear=.3, sharp=.5, film=PLAIN, steep=5.0, mid=.5, con=6.0, lift=0.0):
    """One tone of a picture, with the steps of light the reference has at that frame. amount: how closely; steep: how far a
    flat grey may be pulled apart; film: which colours the film sees."""
    l = (x @ film if x.ndim == 3 else x).astype(np.float32)
    l = np.maximum(0, l + clear * .5 * (l - blur(l, 36)) + clear * .5 * (l - blur(l, 9)) + sharp * (l - blur(l, 1.6)))     # black is black, wide or thin
    q = np.percentile(l[::3, ::3], QS)
    q = np.maximum.accumulate(q + np.arange(len(q)) * 1e-5)
    ref = np.float32(grade_at(f)["q"])
    dx, dy = np.diff(q) / max(1e-4, q[-2] - q[1]), np.diff(ref)
    dy = np.minimum(dy, steep * dx)
    y = np.concatenate([[0], np.cumsum(dy)])
    y = ref[0] + y * (ref[-1] - ref[0]) / max(1e-4, y[-1])
    own = curve(np.clip((l - q[2]) / max(1e-4, q[-3] - q[2]), 0, 1), mid, con)
    return np.clip(amount * np.interp(l, q, y) + (1 - amount) * own + lift, 0, 1).astype(np.float32)


def graded(x, f, keep=0.0, g=.012, **how):
    """A picture in the reference's look at that frame. keep: how much of its own colour stays."""
    l = light(x, f, **how)
    y = tint(np.clip(l + (grain(f, g) if g else 0), 0, 1), f)
    if keep and x.ndim == 3:
        y = y + keep * (x - (x @ PLAIN)[..., None]) * (.3 + l[..., None])
    return np.clip(y, 0, 1)


def their_ends(x, f):
    """A finished frame, its darkest dark and its whitest white set to the reference's own at that moment: a blue grey,
    (13, 14, 17), and (229, 244, 246), but at the end pure black and pure white."""
    q = lambda n: float(np.interp(n / 100, np.float32(QS) / 100, grade_at(f)["q"]))
    low, high = np.percentile(x[::4, ::4] @ PLAIN, (2, 98))
    want = min(.075, q(2))
    if low < want:
        a, b = tint(np.float32([[low, want]]), f)[0]
        x = x + (b - a) * (1 - x)
    if high > q(98) + .006 and q(98) > .55:
        l = np.clip((x @ PLAIN) / high, 0, 1)[..., None]
        s = x[::4, ::4].reshape(-1, 3)
        own = s[s @ PLAIN >= high - 1e-4].mean(0)                               # our white, in its own colour
        x = x * (1 - l + l * tint(np.float32([[q(98)]]), f)[0, 0] / own)
    return x


def over(ground, figure, mask):
    return ground * (1 - mask[..., None]) + figure * mask[..., None]


def screen(a, b):
    """Light added to light, as two films printed together."""
    return 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b, 0, 1))


def polygon(points, h, w, soft=1.5):
    """A shape drawn by hand round a figure, its points in parts of the picture's width and height."""
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.int32([(x * w * 16, y * h * 16) for x, y in points])], 255, cv2.LINE_AA, 4)
    return blur(m.astype(np.float32) / 255, soft)


def lit(x, at, reach, much=1.0, squash=1.0, fall=1.6, puff=0.0, seed=5):
    """White light from outside the picture, as a window or a low sun gives it: at (x, y) of the frame, `reach` wide.
    puff: how far cloud or smoke breaks its edge, so that it is never a round ball of light."""
    r = np.hypot((XX / W - at[0]), (YY / H - at[1]) * squash) / reach
    if puff:
        r = np.maximum(0, r * (1 + puff * (1.1 - 2.2 * cloud(seed, (3, 6, 13, 27, 56)))))
    k = (much * np.exp(-r ** fall))
    return x + k[..., None] if x.ndim == 3 else x + k


def dim(x, side, start, end, to=.1):
    """Darker toward one side of the frame: "left", "right", "top", "foot"; from `start` to `end` of the way across."""
    u = {"left": 1 - XX / W, "right": XX / W, "top": 1 - YY / H, "foot": YY / H}[side]
    k = 1 - (1 - to) * step(start, end, u)
    return x * (k[..., None] if x.ndim == 3 else k)


def save(x, path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=93)
