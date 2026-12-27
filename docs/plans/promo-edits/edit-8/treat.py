"""Promo edit 8, "Facing East": what the reference does to a frame, one small tool each.

Every tool takes a picture in one tone or in colour, 0 to 1, and gives one back. drop.py says which frame gets which.
None of them leaves a trail of copies, and none carries one picture sideways into the next: rows are shifted, never drawn out.
"""
import math

import cv2
import numpy as np

from look import *


def grey3(l):
    return np.repeat(l[..., None], 3, -1).astype(np.float32) if l.ndim == 2 else l


def at_map(x, mx, my, edge=cv2.BORDER_REPLICATE):
    return cv2.remap(x.astype(np.float32), mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=edge)


# ------------------------------------------------------------------ rows and columns
def rows_shifted(x, far, seed, top=0.0, foot=1.0, thick=(2, 5), hold=.0):
    """Rows of the picture moved aside, each a little, crisp at their edges. hold: how much of the last row's move stays."""
    r, y, a, s = rng(seed), x.copy(), int(top * H), 0.0
    while a < foot * H:
        n = int(r.integers(thick[0], thick[1] + 1))
        s = hold * s + r.normal(0, far)
        y[a:a + n] = np.roll(x[a:a + n], int(round(s)), 1)
        a += n
    return y


def moved(x, cuts):
    """Whole bands moved aside: (from, to, how far), in parts of the frame."""
    y = x.copy()
    for a, b, dx in cuts:
        y[int(a * H):int(b * H)] = np.roll(x[int(a * H):int(b * H)], int(dx * W), 1)
    return y


def stretched(x, a, b, row, hard_=1.0):
    """A band filled with one row of the picture, as a tape does when it sticks: upright bars."""
    y = x.copy()
    line = x[int(row * H)][None]
    line = np.clip(.5 + (line - .5) * hard_, 0, 1)
    y[int(a * H):int(b * H)] = line
    return y


def static(x, a, b, seed, level=.55, cell=(9, 2), bright=.8):
    """A band of noise, as a tape shows at its foot."""
    r = rng(seed)
    a, b = int(a * H), int(b * H)
    n = r.random(((b - a) // cell[1] + 1, W // cell[0] + 1)).astype(np.float32)
    n = cv2.resize((n > level).astype(np.float32) * (.4 + .6 * r.random(n.shape).astype(np.float32)), (W, b - a), interpolation=cv2.INTER_NEAREST) * bright
    y = x.copy()
    y[a:b] = n if x.ndim == 2 else n[..., None]
    return y


def falling(l, seed, cut=.45, wide=(2, 9)):
    """The bright parts run down in upright bars, each as long as chance has it."""
    r = rng(seed)
    y, a = l.copy(), 0
    yy = np.arange(H, dtype=np.float32)
    while a < W:
        n = int(r.integers(wide[0], wide[1] + 1))
        c = l[:, a:a + n].mean(1)
        d = r.uniform(.0012, .012)
        long_ = np.maximum.accumulate(np.where(c > cut, c, 0) + d * yy) - d * yy
        y[:, a:a + n] = np.maximum(c * .6, np.where(long_ > cut * .8, long_, 0))[:, None]
        a += n
    return np.clip(y, 0, 1)


def wavy(x, amp=3.0, long_=9.0, where=None):
    """Fine upright ripples."""
    a = amp if where is None else amp * where
    return at_map(x, XX + a * np.sin(YY * 2 * math.pi / long_), YY)


# ------------------------------------------------------------------ the whole picture bent
def burst(x, reach=.2, part=.010, at_=(.5, .5), n=22):
    """Out from one point, the colours parting toward the edge. Short, so that the picture is still seen in it."""
    x = grey3(x)
    acc, cx, cy, total = np.zeros_like(x), at_[0] * W, at_[1] * H, 0.0
    for i in range(n):
        t = i / (n - 1)
        for c in range(3):
            z = (1 + reach * t) * (1 + part * (c - 1) * (1 + 2 * t))
            m = np.float32([[z, 0, cx - z * cx], [0, z, cy - z * cy]])
            acc[..., c] += cv2.warpAffine(x[..., c], m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * (1.2 - .6 * t)
        total += 1.2 - .6 * t
    return np.clip(acc / total, 0, 1)


def fringe(x, px, py=0):
    """Red to one side, blue to the other."""
    x = grey3(x).astype(np.float32)
    go = lambda l, a, b: cv2.warpAffine(l, np.float32([[1, 0, a], [0, 1, b]]), (l.shape[1], l.shape[0]), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
    return np.stack([go(x[..., 0], px, py), x[..., 1], go(x[..., 2], -px, -py)], -1)


def swirled(x, at_, reach, turn):
    """The picture turned about a point, most at its middle."""
    dx, dy = XX - at_[0] * W, YY - at_[1] * H
    r = np.hypot(dx, dy) / (reach * W)
    t = turn * np.clip(1 - r, 0, 1) ** 2
    c, s = np.cos(t), np.sin(t)
    return at_map(x, at_[0] * W + c * dx - s * dy, at_[1] * H + s * dx + c * dy)


def pulled(x, at_, reach, power):
    """The picture drawn toward a point (power above 1) or pushed off it."""
    dx, dy = XX - at_[0] * W, YY - at_[1] * H
    r = np.maximum(1e-3, np.hypot(dx, dy) / (reach * W))
    k = np.where(r < 1, r ** (power - 1), 1)
    return at_map(x, at_[0] * W + dx * k, at_[1] * H + dy * k)


def liquid(x, seed, far, cells=(3, 6), part=.0):
    """The picture as if under moving water: smooth, wide bends. part: how far the colours go their own way."""
    a, b = cloud(seed, cells) - .5, cloud(seed + 1, cells) - .5
    if not part:
        return at_map(x, XX + a * far, YY + b * far)
    x = grey3(x)
    return np.stack([at_map(x[..., c], XX + a * far * (1 + part * (c - 1)), YY + b * far * (1 + part * (c - 1))) for c in range(3)], -1)


def coarse(x, n):
    """In squares of n points."""
    return cv2.resize(cv2.resize(x, (W // n, H // n), interpolation=cv2.INTER_AREA), (W, H), interpolation=cv2.INTER_NEAREST)


def turned(x, deg, zoom=1.0, at_=(.5, .5)):
    m = cv2.getRotationMatrix2D((at_[0] * W, at_[1] * H), -deg, zoom)
    return cv2.warpAffine(x, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


# ------------------------------------------------------------------ the picture turned to drawing
def hard(l, cut=.45, soft=.06):
    return step(cut - soft, cut + soft, l)


def relief(l, px=3, gain=2.4, base=.30, own=.45):
    """As if pressed in metal: lit from the upper left."""
    b = blur(l, 1.4)
    e = b - np.roll(np.roll(b, px, 0), px, 1)
    return np.clip(base + gain * e + own * (l - .4), 0, 1)


def edges(l, low=26, high=80, long_=60, thick=2):
    """Only the drawing, in thin white lines on black."""
    g = l.astype(np.float32)
    for _ in range(2):
        g = cv2.bilateralFilter(g, 9, .18, 6)
    e = cv2.Canny((np.clip(blur(g, 1.2), 0, 1) * 255).astype(np.uint8), low, high, L2gradient=True)
    n, lab, st, _ = cv2.connectedComponentsWithStats(e, connectivity=8)
    keep_ = st[:, cv2.CC_STAT_AREA] > long_
    keep_[0] = False
    e = (keep_[lab] * 255).astype(np.uint8)
    e = cv2.dilate(e, np.ones((thick, thick), np.uint8)) if thick > 1 else e
    return np.clip(blur(e.astype(np.float32) / 255, .7) * 1.3, 0, 1)


def engraved(l, gap=11, rise=26, soft=5):
    """White lines across the frame, lifted where the picture is bright, and missing where it is black."""
    s = blur(l, soft)
    im = np.zeros((H, W), np.uint8)
    xs = np.arange(0, W + 3, 3)
    for y0 in range(gap // 2, H + rise, gap):
        row = s[min(y0, H - 1), np.minimum(xs, W - 1)]
        pts = np.stack([xs * 16, (y0 - row * rise) * 16], -1).round().astype(np.int32)
        cv2.polylines(im, [pts[:, None]], False, 255, 4, cv2.LINE_AA, 4)
    return im.astype(np.float32) / 255 * step(.08, .30, s)


def dashes(l, seed, pitch=7, long_=(5, 22), much=1.0):
    """Rows of short dashes, more and brighter where the picture is bright."""
    r = rng(seed)
    y = np.zeros((H, W), np.float32)
    s = blur(l, 4)
    for row in range(0, H - pitch, pitch):
        a = int(r.integers(0, 20))
        while a < W:
            n = int(r.integers(*long_))
            v = s[row, min(a, W - 1)]
            if r.random() < .10 + .95 * v * much:
                y[row:row + max(2, pitch // 2 - 1), a:a + n] = np.clip(.25 + 1.0 * v + r.normal(0, .15), 0, 1)
            a += n + int(r.integers(3, 14))
    return y


# ------------------------------------------------------------------ plates, scratches, dust
def scratches(seed, many=60, slant=math.pi / 2, spread=.5, dots=14):
    def make():
        r = np.random.default_rng(seed)
        im = np.zeros((H * 2, W * 2), np.uint8)
        for _ in range(many):
            x, y, n, a = r.uniform(0, 2 * W), r.uniform(0, 2 * H), r.uniform(20, 700), r.normal(slant, spread)
            cv2.line(im, (int(x), int(y)), (int(x + n * math.cos(a)), int(y + n * math.sin(a))), int(r.uniform(60, 255)), 1, cv2.LINE_AA)
        for _ in range(many * dots):
            cv2.circle(im, (int(r.uniform(0, 2 * W)), int(r.uniform(0, 2 * H))), int(r.choice([1, 1, 1, 2, 3])), int(r.uniform(60, 255)), -1, cv2.LINE_AA)
        return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return once(("scratch", seed, many, slant, spread, dots), make)


def plate(seed, inset=14, round_=26, worn=9.0):
    """1 inside a film's frame, 0 outside, its edge worn."""
    def make():
        qx, qy = np.abs(XX - CX) - (CX - inset - round_), np.abs(YY - CY) - (CY - inset - round_)
        far = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - round_
        return step(2.5, -2.5, far + (cloud(seed, (60, 120, 240)) - .5) * worn)
    return once(("plate", seed, inset, round_, worn), make)


def rim(seed, inset=14, round_=26, worn=9.0):
    """The thin white line such a frame leaves on black."""
    e = plate(seed, inset, round_, worn)
    return np.clip(blur(e, 1.3) * (1 - blur(e, 1.3)) * 4, 0, 1) * step(.30, .60, cloud(seed + 1, (40, 90, 180)))


def negative(l, seed=17):
    """A pale negative on a scratched plate with a worn edge."""
    p = cloud(901, (3, 6, 90, 200)) - .5
    v = .70 - .62 * l + .26 * p + .34 * scratches(seed, 120) - .12 * step(.7, 1.35, RAD) + .10 * (cloud(903, (200, 380, 540)) - .5)
    return np.clip(v * plate(31, 9, 6, 12) + .03, 0, 1)


def strokes(l, seed, slant=-38, cut=.50):
    """The picture as a dry brush gives it, in slanted strokes on black."""
    n = cloud(seed, (24, 60, 130), (H * 2 // 9, W * 2))
    n = cv2.resize(n, (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)
    m = cv2.getRotationMatrix2D((W, H), slant, 1)
    n = cv2.warpAffine(n, m, (W * 2, H * 2), borderMode=cv2.BORDER_REFLECT_101)[H // 2:H // 2 + H, W // 2:W // 2 + W]
    return np.clip(l * 1.15, 0, 1) * step(cut - .10, cut + .10, n * .8 + l * .35)


def white_dust(seed, n, low=.0, small=.8, large=3.2):
    """White specks on a plate; low: how much thicker they lie toward the foot."""
    def make():
        r = np.random.default_rng(seed)
        im = np.zeros((H, W), np.uint8)
        for _ in range(n):
            y = r.random() if r.random() > low else 1 - abs(r.normal(0, .16))
            cv2.circle(im, (int(r.uniform(0, W) * 16), int(y * H * 16)), int((small + (large - small) * r.random() ** 5) * 16), int(r.uniform(70, 255)), -1, cv2.LINE_AA, 4)
        return blur(im.astype(np.float32) / 255, .5)
    return once(("dust", seed, n, low, small, large), make)


def fine(seed, s=2.0):
    """Even fine noise, without a grid, 0 to 1 about .5."""
    def make():
        n = blur(np.random.default_rng(seed).normal(0, 1, (H, W)).astype(np.float32), s)
        return np.clip(.5 + .17 * n / n.std(), 0, 1)
    return once(("fine", seed, s), make)


def flecks(seed, n, low=.0, long_=11):
    """Short bright splinters and grains on a plate; low: how much thicker they lie toward the foot."""
    def make():
        r = np.random.default_rng(seed)
        im = np.zeros((H * 2, W * 2), np.uint8)
        for _ in range(n):
            x, y = r.uniform(0, 2 * W), 2 * H * (r.random() if r.random() > low else 1 - abs(r.normal(0, .22)))
            a, d = r.uniform(0, math.pi), r.uniform(1, long_) * r.random()
            cv2.line(im, (int(x), int(y)), (int(x + 2 * d * math.cos(a)), int(y + 2 * d * math.sin(a))), int(r.uniform(90, 255)), int(r.choice([1, 2, 2, 3, 4])), cv2.LINE_AA)
        return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return once(("flecks", seed, n, low, long_), make)


def beads(seed, chains, frame=0, size=9, many=None):
    """Chains of white beads, each strung along a bent line: what is left of a bright edge. chains: lists of points. many: how
    many to a chain, when the chain moves and none may come or go."""
    r = rng(seed, frame)
    im = np.zeros((H, W), np.uint8)
    for pts in chains:
        p = np.float32(pts) * [W, H]
        t = np.linspace(0, 1, len(p))
        n = many or int(np.hypot(*np.diff(p, axis=0).T).sum() / (size * 1.7))
        for u in np.linspace(0, 1, n):
            x, y = np.interp(u, t, p[:, 0]) + r.normal(0, 2.5), np.interp(u, t, p[:, 1]) + r.normal(0, 2.5)
            a = (int(size * r.uniform(.5, 1.2)), int(size * r.uniform(.4, .9)))
            cv2.ellipse(im, (int(x * 16), int(y * 16)), (a[0] * 16, a[1] * 16), r.uniform(0, 180), 0, 360, 255, -1, cv2.LINE_AA, 4)
    return blur(im.astype(np.float32) / 255, 1.6)
