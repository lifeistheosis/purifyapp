#!/usr/bin/env python3
"""The church's door, cleaned and redrawn large, from the owner's own picture. One run makes everything:

    python3 make.py            master (PNG 2400 x 1793), the four web cuts, and the second version with its cuts
    python3 make.py --quick    the masters alone, and the decoding of the JPEG kept between runs (for work on it)

Source: docs/brand/art/mist/picked/discover-start.jpg, 1024 x 765, the only copy there is.
Needs: numpy, scipy, scikit-image, opencv-python-headless, pillow; node with the website's own sharp for the web cuts.

How it goes, all of it in floating point:
  1. decode    The JPEG is decoded again: among all the pictures that this file could stand for, the smoothest one.
               That takes the blocks and the stripes out of the dark and leaves what the file really says.
  2. plate     Everything soft (sky, trees, mist, wall, grass, path) comes from that, enlarged. The loose stones on the
               path are healed with the path's own ground beside them.
  3. redraw    What the eye rests on is drawn new at the large size, in tones read from his picture at the same place:
               the arch (its mouldings unrolled into a band, evened along their length, rolled up again), the two leaves,
               the slit of light, the three steps, the wall's two edges.
  4. tones     The church front is lifted a little over the page's ground (#101013), so that "lighten" leaves it standing.
  5. grain     A very fine even grain, then 8 bit.

All places are in the pixels of the 1024 wide source; K takes them to the master.
"""
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image
from scipy.fft import dctn, idctn
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, median_filter
from skimage.restoration import denoise_nl_means

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get("PURIFY_REPO", os.path.join(HERE, "../draw"))
SRC = os.path.join(REPO, "docs/brand/art/mist/picked/discover-start.jpg")
OUT = os.path.join(HERE, "out")
QUICK = "--quick" in sys.argv

W, H = 2400, 1793
K = W / 1024
cv2.setNumThreads(2)
rng = np.random.default_rng(1)


def seed(n):
    """Every drawn part has its own chance, so that a change to one leaves the others as they were."""
    global rng
    rng = np.random.default_rng(n)


# The master's pixels, as places in the source.
xs = (np.arange(W) + 0.5) / K - 0.5
ys = (np.arange(H) + 0.5) / K - 0.5
X, Y = np.meshgrid(xs, ys)
X, Y = X.astype(np.float32), Y.astype(np.float32)


# ---------------------------------------------------------------------------------------------- small tools

def ramp(a, b, v):
    """0 at a, 1 at b, soft at both ends."""
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def edge(d, w=0.42):
    """A drawn edge: 1 where d > 0. w is its half width in source pixels (one pixel of the master, about)."""
    return ramp(-w, w, d)


def mix(a, b, m):
    return a + (b - a) * m


def blur(a, sx, sy=None):
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), sigmaX=sx, sigmaY=sy or sx, borderType=cv2.BORDER_REPLICATE)


def large(a):
    """From the source's size to the master's."""
    return map_coordinates(a, [Y, X], order=3, mode="nearest").astype(np.float32)


def fill(a, ok):
    """The picture where ok is 1; where it is 0, what stands around it, carried in softly."""
    a, ok = a.astype(np.float32), ok.astype(np.float32)
    out = None
    for s in (96, 48, 24, 12, 6, 3, 1.5):
        w = blur(ok, s)
        near = blur(a * ok, s) / np.maximum(w, 1e-6)
        out = near if out is None else mix(out, near, ramp(0.02, 0.35, w))
    return mix(out, a, ok)


def noise(s, sy=None):
    """Even noise at the master's size, of grain s (in master pixels), standard deviation 1."""
    n = blur(rng.standard_normal((H, W)).astype(np.float32), s, sy or s)
    return n / n.std()


def smooth_line(n, s, amount):
    """A slow wander along a line, n long."""
    v = gaussian_filter1d(rng.standard_normal(n), s, mode="wrap")
    return (amount * v / v.std()).astype(np.float32)


# ---------------------------------------------------------------------------------------------- 1. decode

def decode():
    """The smoothest picture whose JPEG numbers are those of the file."""
    kept = os.path.join(HERE, "w", "decoded.npy")
    if QUICK and os.path.exists(kept):
        return np.load(kept)
    im = Image.open(SRC)
    q = np.array(im.quantization[0], dtype=np.float64).reshape(8, 8)
    im.draft("L", im.size)
    y = np.asarray(im.convert("L")).astype(np.float64)
    h, w = y.shape
    hh, ww = -(-h // 8) * 8, -(-w // 8) * 8
    y = np.pad(y, ((0, hh - h), (0, ww - w)), mode="edge")
    cut = lambda a: a.reshape(hh // 8, 8, ww // 8, 8).transpose(0, 2, 1, 3)
    join = lambda b: b.transpose(0, 2, 1, 3).reshape(hh, ww)
    step = np.round(dctn(cut(y - 128), axes=(2, 3), norm="ortho") / q)
    lo, hi = (step - 0.5) * q, (step + 0.5) * q

    def allowed(u):
        c = np.clip(dctn(cut(u - 128), axes=(2, 3), norm="ortho"), lo, hi)
        return join(idctn(c, axes=(2, 3), norm="ortho")) + 128

    def d(u):
        gx, gy = np.zeros_like(u), np.zeros_like(u)
        gx[:, :-1] = u[:, 1:] - u[:, :-1]
        gy[:-1] = u[1:] - u[:-1]
        return gx, gy

    def dt(px, py):
        o = np.zeros_like(px)
        o[:, :-1] -= px[:, :-1]
        o[:, 1:] += px[:, :-1]
        o[:-1] -= py[:-1]
        o[1:] += py[:-1]
        return o

    e1, e2 = 0.6, 0.25

    def rough(u):
        gx, gy = d(u)
        n = np.sqrt(gx * gx + gy * gy + e1 * e1)
        (xx, xy), (yx, yy) = d(gx), d(gy)
        m = np.sqrt(xx * xx + yy * yy + xy * xy + yx * yx + e2 * e2)
        return dt(gx / n, gy / n) + 2 * dt(dt(xx / m, xy / m), dt(yx / m, yy / m))

    u, v, t = y.copy(), y.copy(), 1.0
    pace = 7.6 / (8 / e1 + 128 / e2)
    for i in range(600):
        new = allowed(v - pace * rough(v))
        if i % 80 == 79:
            u, v, t = new, new.copy(), 1.0
            continue
        tn = (1 + np.sqrt(1 + 4 * t * t)) / 2
        v = new + (t - 1) / tn * (new - u)
        u, t = new, tn
    u = u[:h, :w].astype(np.float32)
    if QUICK:
        os.makedirs(os.path.dirname(kept), exist_ok=True)
        np.save(kept, u)
    return u


# ---------------------------------------------------------------------------------------------- the arch's own measure

CX, CY = 511.35, 288.4          # the middle of the arch, and the height where its round begins
R0 = 105.0                      # lengths along it are measured on this radius
QUARTER = np.pi / 2 * R0


def unroll(s, t):
    """Place in the picture of a point s along the arch (0 at its top, left is minus) and t from its middle."""
    a = np.clip(s / R0, -np.pi / 2, np.pi / 2)
    return CX + np.sin(a) * t, CY - np.cos(a) * t + np.maximum(np.abs(s) - QUARTER, 0)


up = np.minimum(Y - CY, 0)
T = np.where(Y < CY, np.hypot(X - CX, up), np.abs(X - CX)).astype(np.float32)
S = np.where(Y < CY, np.arctan2(X - CX, -up) * R0, np.sign(X - CX) * (QUARTER + Y - CY)).astype(np.float32)
ROUND = np.clip(np.cos(np.clip(S / R0, -np.pi / 2, np.pi / 2)), 0, 1)     # 1 at the arch's top, 0 on its straight sides


def arch_lines(u):
    """The mouldings' lines in his picture, followed along the arch: rough guesses, then the nearest true line.
    Then the same lines drawn clean: even on both sides, a hair taller at the top, as his arch is."""
    s = np.arange(-374, 374.01, 0.5)                       # to its feet on both sides
    t = np.arange(70, 146, 0.125)
    gs, gt = np.meshgrid(s, t)
    x, y = unroll(gs, gt)
    band = map_coordinates(u, [y, x], order=1, mode="nearest")
    soft = gaussian_filter(band, (4, 12))
    slope = np.gradient(soft, axis=0)
    guess = {
        "door": ([-374, -180, -130, -45, 0, 60, 134, 200, 374], [79.6, 79.4, 77.9, 79.4, 79.8, 79.2, 77.4, 78.6, 78.6], "edge"),
        "groove1": ([-374, -130, -45, 30, 134, 374], [86.6, 86, 88, 86.8, 85.6, 85.2], "dark"),
        "groove2": ([-374, -170, -45, 10, 98, 170, 374], [101.5, 101.2, 103.6, 104, 101.2, 100, 100], "dark"),
        "ridge": ([-374, -215, -150, -60, 0, 98, 170, 374], [120, 121, 120, 123, 122.7, 120, 117.8, 118.6], "light"),
        "rim": ([-374, -160, -80, 80, 134, 374], [131.6, 131.6, 134, 134.6, 131.8, 131.2], "none"),
    }
    was, clean = {}, {}
    top = np.cos(np.clip(s / R0, -np.pi / 2, np.pi / 2))
    for name, (gx, gy, how) in guess.items():
        line = PchipInterpolator(gx, gy)(s)
        if how != "none":
            near = np.abs(t[:, None] - line[None]) < 1.6
            score = {"edge": np.abs(slope), "dark": -soft, "light": soft}[how]
            hit = t[np.argmax(np.where(near, score, -1e9), axis=0)]
            if name == "door":                       # beside the light there is no edge to follow
                hit = np.where((s > -4) & (s < 62), line, hit)
            line = gaussian_filter1d(median_filter(hit, 41, mode="nearest"), 14, mode="nearest")
        was[name] = line
        inside = np.abs(s) < 300
        a = np.stack([np.ones(inside.sum()), top[inside] ** 2], 1)
        clean[name] = np.linalg.lstsq(a, line[inside], rcond=None)[0]
    clean["door"] = np.array([79.3, 0.2])
    return s, t, band, was, clean


def arch(u):
    """The arch as a band: his tones, each moulding brought onto its clean line and evened along its length."""
    s, t, _, was, clean = arch_lines(u)
    names = list(was)
    fine = np.arange(76, 140, 0.0625)
    const = [clean[n][0] for n in names]
    # for every s: the clean radius t is read at his own radius
    x_t = np.empty((len(fine), len(s)))
    for i in range(len(s)):
        own = [was[n][i] for n in names]
        x_t[:, i] = np.interp(fine, [const[0] - 20] + const + [const[-1] + 20], [own[0] - 20] + own + [own[-1] + 20])
    gs = np.broadcast_to(s[None], x_t.shape)
    x, y = unroll(gs, x_t)
    band = map_coordinates(u, [y, x], order=3, mode="nearest")
    # Crumbs go: first the middle value of a short stretch, then an even run. The soffit keeps the leaf's shadow edge.
    mid = median_filter(band, size=(1, 41), mode="nearest")
    long_ = gaussian_filter(mid, (1.6, 26), mode="nearest")
    short = gaussian_filter(mid, (1.6, 11), mode="nearest")
    m = ramp(const[1] + 1.5, const[1] - 1.5, fine)[:, None]
    even = mix(long_, short, m)
    # The edge of the opening and of the wall are drawn, not blurred: carry the stone's own tone out to them.
    i0, i1 = np.searchsorted(fine, const[0] + 1.3), np.searchsorted(fine, const[-1] - 1.8)
    even[:i0] = even[i0]
    even[i1:] = even[i1]
    # The mouldings a little rounder: what the run has taken off their relief across comes back.
    relief = even - gaussian_filter1d(even, 28, axis=0, mode="nearest")
    even = even + 0.35 * relief
    # Onto the master.
    lines = [(c[0] + c[1] * ROUND ** 2) for c in (clean[n] for n in names)]
    tt = np.zeros_like(T)
    lo_l, lo_c = lines[0] - 20, const[0] - 20
    for ln, c in zip(lines + [lines[-1] + 20], const + [const[-1] + 20]):
        seg = (T >= lo_l) & (T <= ln)
        tt[seg] = (lo_c + (T - lo_l) / (ln - lo_l) * (c - lo_c))[seg]
        lo_l, lo_c = ln, c
    tone = map_coordinates(even, [(tt - fine[0]) / 0.0625, (S - s[0]) / 0.5], order=1, mode="nearest").astype(np.float32)
    # Its outer line, with the small point at the top.
    point = 9.6 * np.exp(-(np.sqrt((X - CX) ** 2 + 0.5) / 6.6)) * (Y < CY)
    rim = lines[-1] + point
    return tone, lines[0], rim, tt, const


# ---------------------------------------------------------------------------------------------- 2. the plate

STEPS = [  # each tread: its back line, its front line, its two front tips, its two back corners
    dict(back=500.0, front=508.4, tips=(369.0, 656.4), corners=(377.5, 646.5)),
    dict(back=524.6, front=531.7, tips=(360.0, 665.3), corners=(367.5, 657.0)),
    dict(back=548.8, front=556.9, tips=(351.0, 674.0), corners=(358.5, 667.0)),
]


def ellipse(gx, gy, cx, cy, rx, ry, soft=0.35):
    return 1 - ramp(1 - soft, 1 + soft, np.hypot((gx - cx) / rx, (gy - cy) / ry))


def heal(a, spots):
    """The loose stones on the path: the ground's own tone across them, and its grain from beside them."""
    gy, gx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    ok = np.ones_like(a)
    for cx, cy, rx, ry, _, _ in spots:
        ok *= ellipse(gx, gy, cx, cy, rx, ry) < 0.02
    base = blur(fill(a, ok), 3.0, 1.6)
    grain = np.clip(a / np.maximum(base, 1), 0.86, 1.14)
    for cx, cy, rx, ry, dx, dy in spots:
        m = ellipse(gx, gy, cx, cy, rx, ry)
        beside = np.roll(grain, (-int(dy), -int(dx)), (0, 1))
        a = mix(a, base * beside, m)
    return a


def plate(u):
    return heal(u, [  # place, half size, and how far from it the grain is taken
        (466, 645, 45, 9.5, 0, 23), (487, 669, 17, 5.5, 45, 8), (652, 664.5, 42, 14, -92, 4), (637, 625.5, 38, 9.5, -95, 2),
        (668, 640, 24, 8, -95, 2), (396, 682, 46, 8.5, 85, 8), (456, 593.5, 38, 6.5, 12, 18),
    ])


def main():
    os.makedirs(OUT, exist_ok=True)
    u = decode()
    gy, gx = np.mgrid[0:u.shape[0], 0:u.shape[1]].astype(np.float32)

    # ------------------------------------------------------------ the soft parts
    a = plate(u)
    g = np.log(a + 9)                                  # weighed as the eye weighs them: a joint in the dark wall is a joint
    sure = dict(patch_size=5, patch_distance=7, fast_mode=True)
    calm = np.exp(denoise_nl_means(g, h=0.045, sigma=0.03, **sure)) - 9
    keep = ramp(575, 590, gy) * ramp(1, 0.4, np.abs(gx - 535) / 190)                 # the lit ground keeps its grain
    mist = ramp(13, 24, blur(u, 3)) * ramp(522, 498, gy)                              # mist and lit sky have no edges
    a = mix(mix(calm, blur(a, 2.4), mist), mix(a, blur(a, 0.6), 0.5), np.maximum(keep, ramp(505, 530, gy)))

    # The night beside the church, and the church: each carried out past the line between them, and that line drawn once.
    dark = blur(u, 0.8)
    roof = (dark < 10.5) & (gy < 140) & (gx > 190) & (gx < 836)
    church_ok = ((gx > 243) & (gx < 781) & (gy >= 128)) | (cv2.erode(roof.astype(np.uint8), np.ones((5, 5))) > 0) | (
        (gy < 128) & (gx > 300) & (gx < 724))
    night_ok = (((gx < 231) | (gx > 793)) & (gy >= 128)) | ((cv2.dilate(roof.astype(np.uint8), np.ones((5, 5))) == 0) & (
        gy < 128) & ((gx < 300) | (gx > 724)))

    def side(base):
        """The wall's edge in his picture, from top to foot, its bites made shallow."""
        rows = np.arange(130, 500)
        at = np.empty(len(rows))
        for i, y in enumerate(rows):
            x = np.arange(base - 9, base + 9)
            line = u[y - 1:y + 2, base - 9:base + 9].mean(0)
            at[i] = x[np.argmax(np.abs(np.diff(gaussian_filter1d(line, 0.8))))] + 0.5
        at = gaussian_filter1d(median_filter(at, 5), 1.6)
        slow = gaussian_filter1d(at, 26, mode="nearest")
        return rows, slow + 0.55 * (at - slow)

    # The arch, the opening and the treads are taken out of it: the wall and the mist run on behind them.
    gt = np.where(gy < CY, np.hypot(gx - CX, np.minimum(gy - CY, 0)), np.abs(gx - CX))
    tip = 13 * np.exp(-np.abs(gx - CX) / 7) * (gy < CY)
    clear = ~((gt < 137.5 + tip) & (gy < 501))
    for st in STEPS:
        clear &= ~((gy > st["back"] - 6) & (gy < st["front"] + 5) & (gx > st["tips"][0] - 10) & (gx < st["tips"][1] + 9))
    church = fill(a, church_ok & clear)
    night = fill(a, night_ok)
    night = mix(night, blur(night, 1.6), ramp(505, 480, gy))
    base = large(fill(a, clear))
    church_l, night_l = large(church), large(night)
    r, left = side(237)
    _, right = side(787)
    xl, xr = np.interp(ys, r, left)[:, None], np.interp(ys, r, right)[:, None]
    roof_l = ramp(12.6, 8.8, large(dark))

    # The wall's stones a little clearer, and with a grain of their own, or they lie blurred beside the drawn arch.
    stones = ramp(24, 12, blur(church_l, 6)) * ramp(505, 470, Y)
    fine = np.clip(church_l - blur(church_l, 4.5), -1.2, 1.2)
    seed(10)
    skin = 0.6 * noise(1.6) + 0.7 * noise(3.5)
    church_l = church_l + stones * (0.9 * fine + 0.022 * (church_l + 9) * skin)
    base = mix(base, church_l, stones * ramp(232, 246, X) * ramp(792, 778, X))

    def compose(night_l, is_wall, is_roof, far):
        is_church = mix(is_roof, is_wall, ramp(129, 134, Y))
        two = mix(night_l, church_l, is_church)
        sides = np.maximum(edge(xl - X), edge(X - xr))
        near = np.maximum(ramp(far + 5, far, np.abs(X - xl)), ramp(far + 5, far, np.abs(X - xr)))
        zone = np.maximum(ramp(330, 310, X), ramp(694, 714, X)) * np.maximum(ramp(134, 128, Y), near)
        pic = mix(base, two, ramp(499, 492, Y) * np.maximum(zone, sides))
        pic = draw_arch(u, pic)
        pic = draw_opening(u, pic)
        pic = draw_steps(u, a, pic)
        return ground(pic)

    # The picture for the page: the whole front of the church stands in the night.
    wall = edge(X - xl, 0.5) * edge(xr - X, 0.5)
    pic = compose(night_l, wall, roof_l, 9)
    lift = PchipInterpolator([-20, 0, 3, 6, 10, 20, 30, 50, 80, 120, 260], [3, 11, 16.8, 22, 27, 34, 41, 57, 83.5, 121.5, 260])
    finish("door", lift(pic).astype(np.float32))

    # The second version: the sky is taken away into the dark, and the mist runs on across the wall's edge.
    low = ramp(395, 485, Y)
    deep = mix(6.0, night_l, low)
    w = 0.5 + 26 * ramp(380, 440, Y)
    wall = ramp(-1, 1, (X - xl) / w) * ramp(-1, 1, (xr - X) / w)
    pic = compose(deep, wall, roof_l, 30)
    foot = ramp(485, 500, Y) * ramp(560, 530, Y) * np.maximum(ramp(205, 216, X) * ramp(252, 236, X), ramp(775, 788, X) * ramp(816, 806, X))
    pic = mix(pic, blur(pic, 30, 8), foot)                # and the corner of the plinth, which would stand there alone
    sink = PchipInterpolator([-20, 0, 8, 14, 20, 30, 50, 80, 120, 260], [0, 6, 10.5, 14.5, 20, 30, 50, 80, 120, 260])
    finish("door-night", sink(pic).astype(np.float32))


# ---------------------------------------------------------------------------------------------- 3. what is drawn new

def draw_arch(u, pic):
    seed(11)
    tone, door, rim, tt, const = arch(u)
    # Quiet stone: a fine even grain with a little body, lit from the opening, stronger on the two rounds than on the
    # smooth work between them.
    n = blur(0.5 * noise(1.3) + 0.8 * noise(2.6) + 0.5 * noise(6), 0.7)
    dy, dx = np.gradient(n)
    rx = np.where(Y < CY, (X - CX) / np.maximum(T, 1), np.sign(X - CX))
    ry = np.where(Y < CY, (Y - CY) / np.maximum(T, 1), 0)
    lit = -(dx * rx + dy * ry) * 0.8 - (dy * rx - dx * ry) * 0.45
    lit = lit / lit.std() + 0.5 * n / n.std()
    g1, g2, g3 = const[1], const[2], const[3]
    rounds = np.maximum(ramp(g1 - 1, g1 + 4, tt) * ramp(g2 + 1, g2 - 4, tt), ramp(g2 + 2, g2 + 7, tt) * ramp(g3 + 1, g3 - 3, tt))
    worn = 0.014 * noise(14) + 0.016 * noise(36)
    tone = tone * (1 + (0.007 + 0.012 * rounds) * lit + worn)
    # Where the mist lies over its feet the outer line is lost in it; at the top it stands clear.
    low = ramp(330, 470, Y)
    w = 0.45 + low * np.where(X > CX, 11.0, 7.0)
    m = ramp(-0.45, 1, (rim - T) / w) * (Y < 501.5)
    return mix(pic, tone, m)


def draw_opening(u, pic):
    seed(12)
    gy, gx = np.mgrid[0:u.shape[0], 0:u.shape[1]].astype(np.float32)
    lines = arch_lines(u)[4]
    door = lines["door"][0] + lines["door"][1] * ROUND ** 2
    inside = edge(door - T, 0.45)

    # The slit of light: his own fall of light from top to foot, even across.
    fall = np.median(u[:, 515:535], axis=1)
    fall[:216], fall[496:] = fall[216], fall[495]
    fall = gaussian_filter1d(fall, 1.0)
    fall = mix(gaussian_filter1d(fall, 9), fall, ramp(330, 420, np.arange(len(fall))))
    light = np.interp(ys, np.arange(len(fall)), fall)[:, None] * np.ones((1, W), np.float32)

    # The left leaf: the boards evened downwards, the ironwork taken out, then drawn again.
    def leaf(x0, x1, iron, y0, y1):
        ok = ((gx > x0 + 1.2) & (gx < x1 - 1.2) & (gy > y0) & (gy < y1)).astype(np.float32)
        gup = np.minimum(gy - CY, 0)
        ok *= np.where(gy < CY, np.hypot(gx - CX, gup), np.abs(gx - CX)) < 76.5
        for ix0, ix1, iy0, iy1 in iron:
            ok *= 1 - ((gx > ix0) & (gx < ix1) & (gy > iy0) & (gy < iy1))
        # down each board, from what is there of it
        w = cv2.GaussianBlur(ok, (0, 0), sigmaX=0.35, sigmaY=9)
        v = cv2.GaussianBlur(u * ok, (0, 0), sigmaX=0.35, sigmaY=9) / np.maximum(w, 1e-4)
        w2 = cv2.GaussianBlur(ok, (0, 0), sigmaX=0.35, sigmaY=40)
        v2 = cv2.GaussianBlur(u * ok, (0, 0), sigmaX=0.35, sigmaY=40) / np.maximum(w2, 1e-4)
        v = mix(v2, v, ramp(0.05, 0.4, w))
        return fill(v, ((w2 > 0.02) & (gx > x0 + 1.2) & (gx < x1 - 1.2)).astype(np.float32))

    dark = leaf(432, 511.4, [(431, 500, 288, 303), (431, 507, 427, 443), (490, 508, 356, 384)], 200, 494)
    pale = leaf(538.3, 590.6, [(542, 592, 289, 305), (542, 592, 426, 442), (538, 550, 354, 384)], 224, 487)
    dark_l, pale_l = large(dark), large(pale)
    dark_p, pale_p = large(blur(dark, 7, 0.5)), large(blur(pale, 7, 0.5))

    grainy = noise(0.9, 26)                                       # the wood's grain, down the boards
    grainy = grainy / grainy.std()

    def joints(tone, places, deep, bright):
        for x in places:
            tone = tone * (1 - deep * np.exp(-((X - x) / 0.55) ** 2)) * (1 + bright * np.exp(-((X - x - 1.25) / 0.6) ** 2))
        return tone

    def strap(tone, plain, xa, xb, ya0, ya1, yb0, yb1, depth):
        """An iron strap from xa to xb: its top and foot at xa, its top and foot at xb."""
        v = (X - xa) / (xb - xa)
        top, foot = ya0 + (yb0 - ya0) * v, ya1 + (yb1 - ya1) * v
        m = edge(Y - top) * edge(foot - Y) * edge(X - xa) * edge(xb - X)
        shade = np.exp(-np.clip(Y - foot, 0, None) / 1.3) * edge(Y - foot) * edge(X - xa) * edge(xb - X)
        rim_ = np.exp(-((Y - top - 0.7) / 0.6) ** 2) * m
        iron = plain * (1 - depth) * (1 + 0.10 * rim_)                       # it lies over the joints of the boards
        return mix(tone * (1 - 0.10 * shade), iron, m)

    def ring(tone, cx, plate_y, ring_y, rx, ry, thick, depth):
        """The handle: a small plate and the ring that hangs from it."""
        p = edge(1 - np.hypot((X - cx) / (rx * 0.62), (Y - plate_y) / (ry * 0.80)), 0.20)
        q = np.hypot((X - cx) / rx, (Y - ring_y) / ry)
        o = edge(thick - np.abs(q - 1), 0.13)
        m = np.maximum(p, o) * (0.78 + 0.22 * ramp(0.8, -0.8, (X - cx) / rx))         # the light comes from the slit
        gleam = np.exp(-((q - 1.0) / 0.10) ** 2) * ramp(0.2, 1.0, (Y - ring_y) / ry) * ramp(-0.2, 0.9, (X - cx) / rx)
        return tone * (1 - depth * m + 0.25 * depth * gleam)

    dark_l = joints(dark_l, (450.7, 472.1, 492.7), 0.30, 0.05)
    dark_l = dark_l * (1 + 0.025 * grainy)
    dark_l = strap(dark_l, dark_p, 433.5, 497.5, 291.6, 298.6, 292.2, 296.2, 0.62)
    dark_l = strap(dark_l, dark_p, 432.0, 503.0, 430.4, 438.6, 432.0, 436.0, 0.30)
    dark_l = ring(dark_l, 500.0, 363.4, 372.8, 5.0, 6.3, 0.23, 0.68)
    pale_l = joints(pale_l, (548.7, 560.9, 575.4, 585.9), 0.035, 0.02)
    pale_l = pale_l * (1 + 0.007 * grainy)
    pale_l = strap(pale_l, pale_p, 545.2, 590.6, 298.9, 302.2, 291.6, 302.4, 0.15)
    pale_l = strap(pale_l, pale_p, 545.2, 590.6, 430.8, 433.6, 430.8, 438.8, 0.13)
    pale_l = ring(pale_l, 543.6, 363.2, 373.4, 3.0, 6.3, 0.27, 0.27)

    # The right leaf stands open inwards: its top goes down a little towards the light, its foot rises.
    head = np.interp(xs, [538.3, 546, 553], [221.4, 220.2, 220.2])[None]
    foot = (489.0 + (X - 538.3) * (495.2 - 489.0) / (590.6 - 538.3))
    is_pale = edge(X - 538.3) * edge(Y - head) * edge(foot - Y)
    is_dark = edge(511.4 - X, 0.38)
    # floor of the threshold seen under the open leaf
    room = mix(light, pale_l, is_pale)
    room = mix(room, dark_l, is_dark)
    is_open = edge(X - 511.4) * np.maximum(edge(538.3 - X), edge(head - Y))
    # the soffit's own shade lies on the leaves just under the arch
    room = room * (1 - 0.12 * np.exp(-(door - T).clip(0) / 1.6) * (1 - is_open))
    return mix(pic, room, inside * edge(495.6 - Y, 0.4))


def draw_steps(u, a, pic):
    seed(13)
    cols = np.arange(u.shape[1])
    run = lambda v, s: gaussian_filter1d(median_filter(v, 9, mode="nearest"), s, mode="nearest")
    tread, nose = [], []
    in_door = (cols > 433) & (cols < 589)                  # there the threshold runs in; beside it stand the arch's feet
    tread.append(np.where(in_door, np.median(u[497:502], 0), u[501:503].mean(0)))
    nose.append(np.sort(u[504:509], 0)[-2:].mean(0))
    tread.append(np.minimum(np.median(u[526:529], 0), 0.70 * u[526:534].max(0)))
    nose.append(np.sort(u[526:534], 0)[-2:].mean(0))
    tread.append(np.median(u[550:553], 0))
    nose.append(np.sort(u[552:560], 0)[-2:].mean(0))
    # past the tips the light runs on evenly, so that the ends are cut by the drawn line and not by a fading tone
    ends = [(376, 641), (366, 655), (352, 666)]
    for k in range(3):
        for v in (tread, nose):
            lo, hi = ends[k]
            v[k] = v[k].copy()
            v[k][hi:] = np.median(v[k][hi - 6:hi])
            v[k][:lo] = np.median(v[k][lo:lo + 6])
    tread = [run(v, 6) for v in tread]
    nose = [run(v, 6) for v in nose]

    # The upright faces: what is between the treads, evened along them; under each edge its own thin shadow.
    faces = [(511, 523), (536, 547), (561, 577)]
    out = pic
    fade_l = ramp(350, 392, X)                             # on the left they are lost in the mist, as they are now
    stone = 0.020 * noise(2.2, 1.6) + 0.018 * noise(22, 7) + 0.012 * noise(5, 3)
    grit = noise(0.9, 0.7)
    for k, st in enumerate(STEPS):
        y0, y1 = faces[k]
        block = gaussian_filter(u[y0:y1 + 1], (1.5, 13 if k < 2 else 16), mode="nearest")
        yy = np.clip(Y, y0, y1) - y0
        face = map_coordinates(block, [yy, X], order=1, mode="nearest").astype(np.float32)
        below = STEPS[k + 1]["back"] if k < 2 else 582.4
        x_end = st["tips"][1] - 0.9                             # it stands under the whole edge, to its right end
        m = edge(Y - st["front"] + 1.0) * edge(below - Y, 0.5 if k < 2 else 1.6) * fade_l
        m = m * (edge(x_end - X, 0.9) if k < 2 else ramp(x_end + 0.6, x_end - 0.6, X) * np.maximum(ramp(628, 612, X), ramp(572, 560, Y)))
        face = np.minimum(face, mix(face, pic * 0.88, ramp(x_end - 24, x_end - 2, X)))
        d = np.clip(Y - st["front"], 0, None)
        face = face * (1 - 0.42 * np.exp(-d / 1.5) - 0.12 * np.exp(-d / 6)) * (1 + stone)
        out = mix(out, face, m)
    for k, st in enumerate(STEPS):
        worn = np.interp(xs, np.linspace(330, 690, 720), smooth_line(720, 40, 0.30) + smooth_line(720, 13, 0.10))[None]
        front = st["front"] + worn.astype(np.float32)
        (tl, tr), (cl, cr) = st["tips"], st["corners"]
        back = np.full_like(X, st["back"])
        if k == 0:                                          # in the doorway the threshold runs in to the leaves
            back = np.interp(xs, [380.0, 431.8, 432.2, 590.4, 590.8, 643.0], [500.0, 496.0, 495.6, 495.6, 496.0, 500.0])[None] * np.ones_like(X)
        v = np.clip((Y - st["back"]) / (st["front"] - st["back"]), 0, 1)
        xl, xr = cl + (tl - cl) * v, cr + (tr - cr) * v
        # the front corners are worn round
        rnd = 1.6
        corner = np.maximum(X - (xr - rnd), (xl + rnd) - X).clip(0) / rnd
        front = front - 1.5 * corner ** 2
        m = edge(Y - back, 0.45) * edge(front - Y, 0.40) * edge(X - xl, 0.5) * edge(xr - X, 0.5) * fade_l
        flat = np.interp(xs, cols, tread[k])[None]
        lip = np.interp(xs, cols, nose[k])[None]
        slow = np.interp(xs, np.linspace(330, 690, 720), smooth_line(720, 24, 0.022))[None]
        # the light catches on the worn edge: a band that is now a little wider, now narrower, soft towards the tread
        wide = 1 + np.interp(xs, np.linspace(330, 690, 720), smooth_line(720, 34, 0.11))[None]
        if k == 0:
            tone = flat * (1 - 0.07 * ramp(0.25, 0.75, v))
            tone = mix(tone, lip * 1.02, ramp(front - 3.6 * wide, front - 1.5, Y))
        else:
            tone = flat * (1 - 0.06 * ramp(st["back"] + 1.4, st["back"], Y))
            tone = mix(tone, lip * 1.04, ramp(front - 5.8 * wide, front - 2.4, Y))
        tone = tone * (1 - 0.16 * ramp(front - 0.9, front + 0.2, Y)) * (1 + 0.5 * stone + 0.010 * grit + slow)
        out = mix(out, tone, m)
    # The mist at the right lies a little over their ends.
    out = mix(out, pic, 0.32 * ramp(632, 672, X) * ramp(494, 502, Y))
    return tuft(u, out)


def tuft(u, pic):
    """The tuft of grass at the right of the lowest step: its blades drawn again where they stood, thin and soft."""
    rnd = np.random.default_rng(7)
    x0, y0, x1, y1 = 610, 545, 692, 592
    f = 4                                                   # drawn four times as large, then brought down
    tall, wide = int((y1 - y0) * K * f), int((x1 - x0) * K * f)
    m = np.zeros((tall, wide), np.float32)
    for i in range(62):
        bx = 624 + 54 * (i + rnd.uniform(-0.6, 0.6)) / 61
        middle = 1 - abs(bx - 650) / 30
        by = 583.5 + rnd.uniform(-2, 2)
        high = (7 + 9 * max(middle, 0) ** 0.6) * rnd.uniform(0.65, 1.12)
        lean = (bx - 650) / 26 * 3.4 + rnd.uniform(-2.6, 2.6)
        t = np.linspace(0, 1, 30)
        px = bx + lean * t ** 1.8
        py = by - high * t
        force = rnd.uniform(0.45, 1.0)
        layer = np.zeros_like(m)
        for j in range(29):
            p = lambda q: (int(((px[q] - x0 + 0.5) * K) * f), int(((py[q] - y0 + 0.5) * K) * f))
            cv2.line(layer, p(j), p(j + 1), force * (0.35 + 0.65 * t[j]), max(1, int(round((1 - t[j]) ** 0.7 * 2.1 * f))), cv2.LINE_AA)
        m = np.maximum(m, layer)
    m = cv2.resize(m, (wide // f, tall // f), interpolation=cv2.INTER_AREA)
    m = blur(m, 0.6)
    X0, Y0 = int(round(x0 * K)), int(round(y0 * K))
    part = pic[Y0:Y0 + m.shape[0], X0:X0 + m.shape[1]]
    lit = np.interp(xs[X0:X0 + m.shape[1]], [615, 632, 650, 668, 685], [104, 146, 158, 160, 132])[None]
    m = m * ramp(588, 580, ys[Y0:Y0 + m.shape[0]])[:, None]
    pic = pic.copy()
    pic[Y0:Y0 + m.shape[0], X0:X0 + m.shape[1]] = mix(part, np.maximum(part, lit * (0.9 + 0.1 * m)), 0.85 * m)
    return pic


def ground(pic):
    """The lit path: a fine grain laid flat with the ground, finer far off."""
    seed(14)
    lay = 0.6 * noise(3.2, 0.9) + 0.4 * noise(8, 1.8) + 0.5 * noise(1.5, 0.8)
    m = ramp(584, 592, Y) * ramp(300, 440, X) * ramp(760, 640, X)
    return pic * (1 + 0.042 * lay * m)


# ---------------------------------------------------------------------------------------------- 5. grain, and the files

def finish(name, v):
    """The master and, from the same tones, the small one; each with its own fine grain, so that nothing steps in the dark.
    Then the four web cuts of it."""
    seed(15)
    small = cv2.resize(v, (1200, 897), interpolation=cv2.INTER_AREA)
    files = []
    for part, a in ((f"{name}-master.png", v), (f"{name}-1200.png", small)):
        g = blur(rng.standard_normal(a.shape).astype(np.float32), 1.2)
        a = a + GRAIN * g / g.std() + (rng.random(a.shape) - 0.5)
        file = os.path.join(OUT, part)
        Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).save(file, optimize=True)
        files.append(file)
    print(name, "master", v.shape[1], "x", v.shape[0])
    if QUICK:
        return
    subprocess.run(["node", "-e", CUT, REPO, OUT, name, *files], check=True)
    os.remove(files[1])


GRAIN = 0.9                      # in greys of 255: not seen, and just coarse enough that the AVIF keeps it
CUT = """
const { createRequire } = require("node:module"); const fs = require("node:fs"); const path = require("node:path");
const [repo, out, name, large, small] = process.argv.slice(1);
const sharp = createRequire(path.resolve(repo, "package.json"))("sharp"); sharp.concurrency(2);
(async () => {
  for (const [file, end, avif, webp] of [[large, "2400", AVIF_L, WEBP_L], [small, "1200", AVIF_S, WEBP_S]]) {
    const at = path.join(out, `${name}-${end}`);
    await sharp(file).avif({ quality: avif, effort: 7, chromaSubsampling: "4:2:0" }).toFile(at + ".avif");
    await sharp(file).webp({ quality: webp, effort: 6 }).toFile(at + ".webp");
    for (const e of ["avif", "webp"]) console.log(path.basename(at) + "." + e, (fs.statSync(at + "." + e).size / 1024).toFixed(1) + " KB");
  }
})();
""".replace("AVIF_L", "86").replace("WEBP_L", "88").replace("AVIF_S", "88").replace("WEBP_S", "90")


if __name__ == "__main__":
    main()
