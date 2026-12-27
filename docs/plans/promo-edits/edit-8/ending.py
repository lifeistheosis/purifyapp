"""Promo edit 8, "Facing East": the end, frames 523 to 572. The name blown to pieces, one white breath, and Adam's skull as
smoke, which the red takes: the Blood of Christ that falls on it in the icons of the Crucifixion. The white that stays to
the last is the brow with the Cross on it. The chain of beads that hangs there in the reference is a prayer rope here.
"""
import math

import cv2
import numpy as np

from look import *
from skull import bone, cross_mask
from treat import at_map, beads, fine, fringe
from words import font, outlines

NAME = "PURIFY"


# ------------------------------------------------------------------ smoke
def curls(seed, cells=(3, 7), fall=.5):
    """Which way smoke goes at each point: slow curls that never pile up."""
    def make():
        a = cloud(seed, cells, fall=fall)
        gx, gy = cv2.Sobel(a, cv2.CV_32F, 0, 1, ksize=7), -cv2.Sobel(a, cv2.CV_32F, 1, 0, ksize=7)
        s = float(np.sqrt((gx * gx + gy * gy).mean())) + 1e-9
        return blur(gx / s, 6), blur(gy / s, 6)
    return once(("curls", seed, cells, fall), make)


def drawn(x, flow, far, n=16):
    """A picture drawn out along the smoke's way, `far` points long: its lights become threads."""
    fx, fy = flow
    px, py, d = XX.copy(), YY.copy(), float(far) / n
    acc, total = x * 1.0, 1.0
    for i in range(1, n):
        ux, uy = cv2.remap(fx, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), cv2.remap(fy, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        px, py = px - ux * d, py - uy * d
        w = 1 - .6 * i / n
        acc = acc + w * cv2.remap(x, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        total += w
    return acc / total


def hair(seed, flow, far=46, s=1.0, key=None):
    """Fine threads along the smoke's way, 0 to 1 about .5."""
    def make():
        n = drawn(fine(seed, s), flow, far, 22)
        n = n - blur(n, 22)
        return np.clip(.5 + .24 * n / n.std(), 0, 1)
    return once(("hair", seed, far, s, key), make) if key else make()


def bent(x, seed, far, cells=(3, 6, 12, 25, 50)):
    """A picture bent by slow air: no point far from its neighbours."""
    a, b = cloud(seed, cells, fall=.55) - .5, cloud(seed + 1, cells, fall=.55) - .5
    return cv2.remap(x, XX + 2 * far * a, YY + 2 * far * b, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


def veils(seed, far=150.0, t=0.0):
    """Smoke with nothing in it but itself, 0 to 1: a cloud bent by a cloud that is bent by a third. t moves it on."""
    def make():
        c = cloud(seed, (3, 7, 15, 31, 63, 126, 250), fall=.58)
        q = bent(cloud(seed + 3, (3, 7, 15, 31, 63), fall=.55), seed + 5, far)
        r = bent(cloud(seed + 7, (3, 7, 15, 31, 63), fall=.55), seed + 9, far)
        return c, q - .5, r - .5
    c, q, r = once(("veils", seed, far), make)
    z = cv2.remap(c, XX + (2.4 * far + 6 * t) * q, YY + (2.4 * far + 6 * t) * r + 1.5 * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    z = z + 1.1 * (z - blur(z, 14)) + .8 * (z - blur(z, 4))
    lo, hi = np.percentile(z[::4, ::4], [2, 98])
    return np.clip((z - lo) / (hi - lo), 0, 1)


def fire(i, cx=.56, cy=.5, size=.92, turn=0.0, mirror=False):
    """The threads of a real fire (Andrei Rublev, the casting of the bell), its light evened, 0 to 1 about .5. Between two
    pictures of the film the one passes into the other, no paler on the way, so that the smoke flows and never steps."""
    part = i - int(i)
    if part > 1e-6:
        a, b = (fire(int(i) + n, cx, cy, size, turn, mirror) - .46 for n in (0, 1))
        alike = once(("alike", int(i), cx, cy, size, turn, mirror), lambda: float((a * b).mean() / np.sqrt((a * a).mean() * (b * b).mean())))
        return np.clip(.46 + (a * (1 - part) + b * part) / math.sqrt((1 - part) ** 2 + part ** 2 + 2 * part * (1 - part) * alike), 0, 1)
    i = int(i)

    def make():
        l = square("rflame", i, cx, cy, size, mirror, turn, beyond="turned") @ PLAIN
        l = cv2.bilateralFilter(blur(l, 2.0), 11, .06, 7)                        # its grain out: only the threads are wanted
        d = l - blur(l, 46)
        z = np.sqrt(blur(d * d, 60)) + .010
        return np.clip(.46 + .25 * d / z, 0, 1)
    return once(("fire", i, cx, cy, size, turn, mirror), make)


def round_fire(t):
    """Fire all round the head, so that its threads run up, out and down from the middle."""
    a = np.arctan2(YY - .52 * H, XX - CX)
    acc, total = 0, 0
    for at_, part in ((-90, fire(120 + t, .56, .5, .94, -38)), (0, fire(166 + t, .62, .45, .94, 42)), (90, fire(86 + t, .45, .42, .94, 150)), (180, fire(120 + t, .50, .52, .94, -128))):
        w = np.clip(np.cos(a - math.radians(at_)), 0, 1) ** 1.5 + .001
        acc, total = acc + w * part, total + w
    v = acc / total
    v = .45 * v + .55 * drawn(v, way(), 22, 8)                                      # half as it burned, half as silk
    return np.clip(.46 + 1.5 * (v - blur(v, 60)), 0, 1)


def puff(i, blobs, seed=520):
    """A cloud of real smoke in the shape of a few soft lumps (x, y, breadth, height, how thick): the fire's veils, its edges torn."""
    shape = sum(a * np.exp(-(((XX / W - x) / w) ** 2 + ((YY / H - y) / h) ** 2)) for x, y, w, h, a in blobs)
    air = curls(seed, (3, 7, 15), .7)
    v = drawn(.55 * fire(i, .52, .5, .94, -50) + .45 * fire(i + 9, .60, .48, .60, 30, True), air, 30, 10)
    v = np.clip(.46 + 1.7 * (v - blur(v, 50)) + .62 * (veils(seed + 60, 70.0) - .42), 0, 1)
    n = drawn(cloud(seed, (5, 11, 24, 50, 110), fall=.68), air, 12, 5)
    k = bent(np.clip(shape, 0, 1.3), seed + 21, 120)
    k = step(.24, .86, k + 1.15 * (n - .5) + .40 * (v - .46)) * step(.02, .20, k)
    lit_ = 1.6 * (blur(n, 3) - np.roll(np.roll(blur(n, 3), 14, 0), 14, 1))               # lit from the upper left, so that it has body
    return np.clip(k * (.20 + .50 * n + 1.25 * (v - .34) + lit_), 0, 1.2)


# ------------------------------------------------------------------ the bone
UP, TALL, BROAD = .462, .930, 1.27          # where the eyes stand, how tall the head is, how broad


def head():
    """The whole head, brow and all, one tone; the Cross that is dark on it; and its outline."""
    def make():
        l, m = bone()
        h, w = l.shape
        s = TALL * H / h
        a = np.float32([[s * BROAD, 0, .5 * W - s * BROAD * .462 * w], [0, s, UP * H - s * .358 * h]])
        y, k = cv2.warpAffine(l, a, (W, H), flags=cv2.INTER_CUBIC), cv2.warpAffine(m, a, (W, H), flags=cv2.INTER_LINEAR)
        v, u = (YY / H - UP) / TALL + .358, (XX / W - .5) / (s * BROAD * w / W) + .462
        n = cloud(11, (7, 17, 40, 90, 190))
        eyes = np.minimum(np.hypot((u - .262) / .122, (v - .366) / .092), np.hypot((u - .652) / .130, (v - .352) / .094))
        nose = np.hypot((u - .462) / .066, (v - .520) / .078)
        y = np.clip(y, 0, 1) * step(.86, 1.12, eyes + .16 * (n - .5)) * step(.80, 1.10, nose + .16 * (n - .5))
        c = cross_mask()
        cs = .262 * TALL * H / c.shape[0]
        cm = cv2.warpAffine(c, np.float32([[cs, 0, .5 * W - cs * 350], [0, cs, UP * H + (.186 - .358) * TALL * H - cs * 350]]), (W, H), flags=cv2.INTER_AREA)
        return y * k, cm, k, np.minimum(eyes, nose)
    return once("head", make)


def way():
    """The smoke's way over the bone, like fur: out from the eyes and the nose, and off the head's edges."""
    def make():
        y, _, k, holes = head()
        b = blur(np.clip(holes, 0, 2.6), 16)
        gx, gy = cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=7), cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=7)
        s = np.sqrt(gx * gx + gy * gy) + 1e-6
        near = np.exp(-np.clip(blur(holes, 8) - 1.0, 0, 9) * 1.1)
        cx, cy = curls(300, (3, 6), .5)
        ox, oy = (XX - CX) / CX, (YY - .5 * H) / CY
        far = np.hypot(ox, oy) + 1e-3
        fx, fy = gx / s * near * 1.0 + cx * .55 + ox / far * .75, gy / s * near * 1.0 + cy * .55 + oy / far * .75
        z = np.sqrt(fx * fx + fy * fy) + .25
        return blur(fx / z, 5), blur(fy / z, 5)
    return once("way", make)


# when the red reaches each part of the bone, read off the reference: (x, y, frame)
TIDE = [(.90, .62, 531), (.95, .48, 540), (.80, .68, 534), (.72, .80, 541), (.62, .74, 541), (.60, .62, 547), (.66, .92, 546), (.52, .74, 546), (.45, .82, 550), (.36, .79, 551), (.50, .60, 555),
        (.55, .52, 557), (.40, .64, 560), (.30, .65, 563), (.22, .67, 564), (.14, .60, 567), (.26, .88, 569), (.36, .95, 570), (.44, .93, 561), (.13, .42, 578), (.44, .47, 569), (.30, .36, 584), (.62, .42, 561),
        (.72, .36, 557), (.82, .36, 554), (.88, .28, 548), (.88, .18, 546), (.78, .12, 554), (.68, .10, 560), (.70, .24, 564), (.62, .30, 571), (.56, .16, 588), (.50, .28, 596), (.40, .22, 600), (.26, .20, 600),
        (.18, .30, 592), (.36, .08, 600), (.52, .06, 590)]


def tide():
    """The frame at which each point turns red."""
    def make():
        g = 72
        yy, xx = np.mgrid[0:g, 0:g].astype(np.float32) / (g - 1)
        a = b = 0
        for x, y, t in TIDE:
            w = 1 / (((xx - x) ** 2 + (yy - y) ** 2) ** 1.6 + 1e-5)
            a, b = a + w * t, b + w
        t = cv2.resize((a / b).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
        return bent(t, 322, 70) + 13 * (cloud(321, (5, 11, 24, 60)) - .5)
    return once("tide", make)


SHINE = [(531, 1.30), (532, 3.0), (533, 2.6), (534, 2.35), (536, 2.05), (539, 1.85), (543, 1.7), (548, 1.6), (556, 1.5), (564, 1.35), (572, 1.2)]


def smoke_head(f):
    """The bone as smoke at a frame: (its light where it is white, its light where it is red), one tone each."""
    y, cm, k, holes = head()
    flow, t = way(), f - 531
    v = round_fire(t)
    slow = .55 + .020 * t                                                            # how far the air has torn it
    ax, ay = (cloud(361, (4, 9, 20, 44), fall=.6) - .5) * 70 * slow, (cloud(362, (4, 9, 20, 44), fall=.6) - .5) * 70 * slow
    b = cv2.remap(np.clip(y * 1.30 - .16, 0, 1.05), XX + ax + 26 * (v - .46), YY + ay + 26 * (v - .46), cv2.INTER_LINEAR)
    # it is thick in some places and gone in others
    n = cloud(312, (4, 9, 21, 48), fall=.62)
    thick = step(.24 + .004 * t, .80 + .003 * t, .30 * v + .75 * n + .20 * (blur(y, 16) - .3))
    foot = step(1.05, .88, YY / H + .16 * (n - .5))                                  # the chin is lost in it
    edge = step(.20, .95, blur(k, 16) + .75 * (v - .5) + .55 * (n - .5))              # and so is the head's outline
    s = b * (.10 + 1.0 * thick) * np.clip(.28 + 2.2 * (v - .28), .04, 1.5) * foot * edge
    # over the brow it is only smoke: grey veils with black between them
    brow = step(.44, .34, YY / H + .03 * (n - .5))
    grey = puff(150 + t, [(.50, .22, .27, .13, 1.05), (.25, .27, .11, .11, .85), (.76, .27, .11, .11, .85), (.44, .09, .13, .05, .6), (.64, .11, .11, .05, .5)], 550)
    grey = np.clip(grey + 1.0 * (grey - blur(grey, 3)) + .7 * (grey - blur(grey, 10)), 0, 1.3)
    late = step(552, 572, f) * np.exp(-(((XX / W - .64) / .10) ** 2 + ((YY / H - .10) / .17) ** 2))       # by the end the smoke has left a gap there
    s = s * (1 - .52 * brow) + .36 * grey * brow * (1 - .92 * late)
    # and thin smoke stands all round the head
    s = s + .20 * puff(140 + t, [(.17, .48, .07, .20, .7), (.84, .46, .07, .20, .7), (.24, .86, .10, .10, .8), (.76, .84, .10, .10, .7), (.50, .97, .16, .05, .7)], 560) * step(.9, .3, blur(k, 10))
    # at the left cheek and the jaw, where it is brightest, it streams away in threads; elsewhere hardly
    here = .30 + 2.6 * np.exp(-(((XX / W - .20) / .14) ** 2 + ((YY / H - .60) / .19) ** 2)) + .35 * np.exp(-(((XX / W - .28) / .12) ** 2 + ((YY / H - .90) / .09) ** 2))
    lights = np.clip(s - .22, 0, 1) * np.clip(2.6 * (v - .34), 0, 1.4) * here * (1 - .8 * brow)
    far = .55 * drawn(lights, flow, 44 + .5 * t, 12) + .45 * drawn(lights, flow, 96 + .8 * t, 20)
    s = np.clip(s + 1.15 * far * np.clip(.4 + 1.6 * (v - .3), 0, 1.5), 0, 1.5)
    th = v
    # the Cross stays dark, and the smoke round it stays: it is read to the last
    c = cv2.remap(cm, XX + ax * .30, YY + ay * .30, cv2.INTER_LINEAR)
    halo = np.clip(blur(c, 16) * 2.4, 0, 1) * blur(k, 8)
    s = np.maximum(s, halo * (.22 + .80 * (v - .2) + .25 * n)) * (1 - .985 * step(.25, .75, blur(c, 1.2)))
    catch = 2.6 * np.exp(-(((XX / W - .22) / .15) ** 2 + ((YY / H - .60) / .19) ** 2)) + 1.1 * np.exp(-(((XX / W - .33) / .13) ** 2 + ((YY / H - .86) / .11) ** 2)) \
        + .8 * np.exp(-(((XX / W - .30) / .14) ** 2 + ((YY / H - .22) / .12) ** 2)) + .5 * np.exp(-(((XX / W - .60) / .11) ** 2 + ((YY / H - .86) / .10) ** 2))
    white = s * (.55 + catch) * np.interp(f, *zip(*SHINE))
    red = np.clip(s, 0, 2) ** .78 * (1.05 + .75 * np.exp(-(((XX / W - .56) / .19) ** 2 + ((YY / H - .66) / .17) ** 2)))
    return np.clip(white, 0, 3), np.clip(red, 0, 1.2)


# ------------------------------------------------------------------ the prayer rope, and what else is left of the letters
ROPE = [(.475, .262), (.400, .272), (.335, .315), (.290, .385), (.268, .465), (.283, .540), (.322, .600), (.342, .665), (.335, .730), (.300, .775), (.268, .800)]


def rope(f):
    """The prayer rope: knot after knot, coming out of the light from its middle, a small cross where its ends meet."""
    p = np.float32(ROPE) * [W, H]
    seg = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    a, b = np.interp(f, [536, 548, 560, 572], [.52, .44, .12, 0]), np.interp(f, [536, 548, 560], [.58, .80, 1.0])
    im = np.zeros((H, W), np.uint8)
    many = int(seg[-1] / 28)
    for i in range(many + 1):
        r = rng(77, i)
        u, far = i / many, r.normal(0, 1.6, 2)
        there = float(np.clip(min(u - a, b - u) * many / 2 + .5, 0, 1)) if 0 < u < 1 else float(a <= u <= b)      # each comes out of the light softly, none jumps in
        if there > 0:
            x, y = np.interp(u * seg[-1], seg, p[:, 0]) + far[0], np.interp(u * seg[-1], seg, p[:, 1]) + far[1]
            cv2.ellipse(im, (int(x * 16), int(y * 16)), (int(r.uniform(11, 15) * 16), int(r.uniform(8.5, 11.5) * 16)), r.uniform(0, 180), 0, 360, int(r.uniform(205, 255) * there), -1, cv2.LINE_AA, 4)
    if b >= 1:                                                                    # the cross at its end
        x, y, c_, s_ = p[-1][0] - 14, p[-1][1] + 52, math.cos(.30), math.sin(.30)
        for x0, y0, x1, y1, w in ((0, -42, 0, 44, 10), (-27, -16, 27, -16, 9), (-14, -31, 14, -31, 7), (-16, 14, 16, 26, 7)):
            q = [x + x0 * c_ - y0 * s_, y + x0 * s_ + y0 * c_, x + x1 * c_ - y1 * s_, y + x1 * s_ + y1 * c_]
            cv2.line(im, (int(q[0] * 16), int(q[1] * 16)), (int(q[2] * 16), int(q[3] * 16)), 255, w, cv2.LINE_AA, 4)
    return blur(im.astype(np.float32) / 255, 1.5)


def rest(f):
    """The bits of the letters that stay in the corners: they leave slowly."""
    t = np.interp(f, [525, 572], [0, 1])
    m = beads(41, [((.00 - .02 * t, .150 - .11 * t), (.09 - .05 * t, .085 - .07 * t), (.175 - .10 * t, .005 - .02 * t))], 1, 15, 7)
    m = np.maximum(m, beads(42, [((.745 + .03 * t, .865 + .04 * t), (.80 + .02 * t, .915 + .03 * t), (.865, .985 + .01 * t))], 1, 15, 6))
    return np.maximum(m, beads(43, [((.570 - .01 * t, .955 + .03 * t), (.545, 1.0 + .02 * t))], 1, 13, 2))


def branch():
    """The bright bits at the right: what is left of the last letter, drawn along itself."""
    def make():
        im = np.zeros((H, W), np.uint8)
        for a, b, t in (((.785, .470), (.850, .440), 16), ((.800, .505), (.880, .462), 13), ((.850, .440), (.930, .425), 15), ((.930, .425), (.995, .395), 13), ((.905, .520), (.985, .405), 11), ((.780, .440), (.800, .505), 12), ((.830, .430), (.845, .490), 12), ((.880, .462), (.945, .468), 9)):
            cv2.line(im, (int(a[0] * W), int(a[1] * H)), (int(b[0] * W), int(b[1] * H)), 255, t, cv2.LINE_AA)
        x = blur(im.astype(np.float32) / 255, 3)
        return step(.20, .75, drawn(x, curls(45, (6, 13)), 34) * (.55 + .9 * cloud(46, (14, 40, 90))))
    return once("branch", make)


def glyphs(f=0, scale=1.0):
    """The name as theirs is set: capitals large and small in turn, not quite level. (letter, middle, baseline, size, turn)"""
    sizes, turns, lift = (50, 38, 52, 38, 47, 42), (-5, 3, -3, 4, -4, 5), (0, 1, 3, -1, 2, -3)
    ws = [font(700, z).getlength(c) for c, z in zip(NAME, sizes)]
    x, out = CX - (sum(ws) + 5 * 1.5) / 2, []
    for c, z, w, t, u in zip(NAME, sizes, ws, turns, lift):
        out.append((c, x + w / 2, .507 * H + u + 12, z * scale, t))
        x += w + 1.5
    return out


def name(f=0, parts=NAME):
    """The name as a mask."""
    def make():
        im = np.zeros((H, W), np.float32)
        for (c, x, y, z, t), show in zip(glyphs(f), parts):
            if show == " ":
                continue
            polys = [q for _, q in outlines([(c, x, y)], 700, int(z))][0]
            a, m = np.zeros((H * 2, W * 2), np.uint8), cv2.getRotationMatrix2D((x, y - z * .35), t, 1)
            cv2.fillPoly(a, [np.int32((q @ m[:, :2].T + m[:, 2]) * 2 * 8) for q in polys], 255, cv2.LINE_AA, 3)
            im = np.maximum(im, cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255)
        return im
    return once(("name", parts), make)


def set_name(x, m, colour=INK, part=3):
    """The name on a frame, its colours a little apart, a trace of dark round it."""
    h = np.clip(blur(m, 5) * 2.4, 0, 1)[..., None] * .62
    k = np.clip(fringe(m, part, 1), 0, 1)
    return x * (1 - h * (1 - k)) * (1 - k) + np.float32(colour) * k


# ------------------------------------------------------------------ the eight frames before the smoke
PATH = [(.085, .845), (.150, .790), (.225, .740), (.262, .640), (.215, .530), (.160, .455), (.190, .335), (.290, .235), (.415, .225), (.520, .300), (.620, .395), (.715, .470), (.690, .560), (.730, .640),
        (.810, .600), (.870, .500), (.930, .420), (.975, .400)]


def smooth(p, n=600):
    """A path without corners through its points."""
    p = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    out = []
    for i in range(1, len(p) - 2):
        u = np.linspace(0, 1, n // (len(p) - 3), endpoint=False)[:, None]
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3))
    return np.concatenate(out)


SPAN = {"P": (.00, .17), "U": (.16, .34), "R": (.32, .70), "I": (.66, .78), "F": (.76, .88), "Y": (.86, 1.0)}      # where on the bow each letter lies


def blown():
    """The name's own letters drawn out along one great bow, as liquid: the third is the bow itself."""
    def make():
        p = smooth(np.float32(PATH) * [W, H])
        t = np.linspace(0, 1, len(p))
        im, full = np.zeros((H * 2, W * 2), np.uint8), np.zeros((H * 2, W * 2), np.uint8)
        for c in NAME:
            qs = outlines([(c, 300, 300)], 900, 160)[0][1]
            lo, hi = min(q[:, 0].min() for q in qs), max(q[:, 0].max() for q in qs)
            for q in qs:
                q = np.stack([np.convolve(np.pad(q[:, i], 12, mode="wrap"), np.ones(25) / 25, "valid") for i in (0, 1)], -1)
                u = SPAN[c][0] + (SPAN[c][1] - SPAN[c][0]) * (q[:, 0] - lo) / (hi - lo)
                x, y = np.interp(u, t, p[:, 0]), np.interp(u, t, p[:, 1])
                dx, dy = np.interp(u + .012, t, p[:, 0]) - np.interp(u - .012, t, p[:, 0]), np.interp(u + .012, t, p[:, 1]) - np.interp(u - .012, t, p[:, 1])
                m = np.hypot(dx, dy) + 1e-6
                v = (300 - 56 - q[:, 1]) * np.interp(u, [0, .15, .30, .42, .60, .72, .85, 1], [.80, .72, .50, .30, .62, .80, .85, .70])
                pts = np.int32(np.stack([x + dy / m * v, y - dx / m * v], -1) * 16)
                cv2.polylines(im, [pts], True, 255, 13, cv2.LINE_AA, 3)
                cv2.fillPoly(full, [pts], 255, cv2.LINE_AA, 3)
        a, b = (cv2.resize(z, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 for z in (im, full))
        x = np.maximum(a, b * step(.25, .7, np.exp(-(((XX / W - .23) / .12) ** 2 + ((YY / H - .32) / .12) ** 2))))          # the bow's left end is filled
        return step(.28, .72, blur(x, 4.2))
    return once("blown", make)


# where their puff of smoke has its lumps
SMOKE = [(.15, .50, .085, .13, 1.0), (.29, .56, .13, .14, 1.0), (.45, .60, .14, .15, .95), (.61, .62, .12, .15, .85), (.75, .73, .075, .09, .9), (.33, .81, .10, .11, 1.0), (.56, .82, .15, .11, .9), (.47, .99, .10, .10, .8),
         (.545, .44, .055, .06, .9), (.22, .36, .035, .06, .8), (.08, .42, .04, .05, .8)]


def before(f):
    f = int(f)
    if f == 523:
        s = .66 * puff(150, SMOKE[2:]) + .30 * puff(140, SMOKE[:1] + SMOKE[8:], 530)
        s = s * (1 + 1.5 * np.exp(-(((XX / W - .32) / .08) ** 2 + ((YY / H - .77) / .11) ** 2)))
        x = fringe(np.maximum(blur(s, 1.2), 0), 5, 2) * np.float32([.86, .95, 1.0])
        x = screen(x, fringe(blown(), 5, 3))
        return set_name(x, name(), part=4)
    if f == 524:
        s = .92 * puff(140, SMOKE)
        s = s * (1 + 1.0 * np.exp(-(((XX / W - .32) / .08) ** 2 + ((YY / H - .79) / .12) ** 2)) + .7 * np.exp(-(((XX / W - .15) / .05) ** 2 + ((YY / H - .50) / .12) ** 2)))
        s = s + .34 * np.exp(-(((XX / W - .47) / .085) ** 2 + ((YY / H - 1.0) / .16) ** 2)) * (.6 + .8 * cloud(531, (4, 9, 20)))
        m = at_map(name(), XX + 8 * np.sin(YY / 9), YY + 7 * np.sin(XX / 21))
        m[int(.492 * H):int(.500 * H)] = 0
        m = np.where(YY > .5 * H, np.roll(m, 26, 1), np.roll(m, -8, 1))
        return set_name(s[..., None] * np.float32([.84, .94, 1.0]), m, part=1)
    chains = [((.32, .36), (.36, .33), (.42, .31), (.50, .30)), ((.325, .43), (.30, .50), (.33, .58), (.345, .66), (.32, .74))]
    if f == 525:
        m = np.maximum(rest(f) * .7, beads(44, chains, 1, 7) * .85)
        m = np.maximum(m, branch() * .9)
        n = at_map(name(), XX, YY + 6 * np.sin(XX / 17))
        return set_name(fringe(m, 1), np.where(np.abs(YY / H - .505) < .010, n, n * .55), part=1)
    if f == 526:
        n = cloud(526, (9, 14), fall=.7) + .17 * (cloud(527, (27,)) - .5)
        return np.stack([step(.440, .475, at_map(n, XX + d, YY + d)) for d in (-7, 0, 7)], -1)
    if f == 527:
        n = drawn(cloud(528, (7, 13), fall=.7), curls(529, (3, 6)), 120)
        wide = .016 + .110 * cloud(530, (4, 8)) ** 2.2                                                    # a line of liquid, thick and thin
        away = step(.10, .34, np.hypot(XX / W - .47, (YY / H - .46) * 1.15))
        y = np.exp(-((n - .515) / wide) ** 2) + .8 * np.exp(-((n - .33) / (.7 * wide)) ** 2) * step(.55, .80, YY / H + .3 * XX / W)
        return set_name(fringe(np.clip(y, 0, 1) * away, 6, 4), name(parts="PU F "+" "), part=3)
    if f == 528:
        m = branch() * step(.76, .80, XX / W)
        m = np.maximum(m * .9, np.clip(at_map(branch(), XX + .72 * W, YY - .03 * H) * step(.17, .14, XX / W), 0, 1))
        return set_name(fringe(m, 3, 1), name(parts=" U IF "), part=1)
    # 529, 530: one white breath, everything on it in black and grey
    m = np.maximum(rest(f) * .5, beads(44, chains, 1, 9) * .6)
    m = np.maximum(m, blur(branch(), 3) * .55)
    m = blur(m, 1.5)
    x = 1 - fringe(m, 5 if f == 530 else 2, 2) * .8
    k = name()[..., None]
    return x * (1 - k) + NIGHT * k


# ------------------------------------------------------------------ the end
RED = [(0, (6, 5, 6)), (.18, (44, 9, 9)), (.45, (118, 28, 25)), (.75, (178, 49, 44)), (1.0, (214, 74, 66)), (1.2, (226, 96, 86))]


def blood(l):
    k, c = [a for a, _ in RED], np.float32([b for _, b in RED]) / 255
    return np.stack([np.interp(l, k, c[:, i]) for i in range(3)], -1).astype(np.float32)


def end(f):
    """A frame of the end, in colour. f may stand between two of the reference's frames once the smoke is there."""
    if f < 531:
        return np.clip(before(f) + grain(f, .008)[..., None], 0, 1)
    w, r = smoke_head(f)
    flow = way()
    t = drawn(tide(), flow, 30) + 7 * (hair(313, flow, 60, 1.6) - .5)
    k = step(1.8, -1.8, t - f)
    # the white: its colours part along its threads, blue where they end and amber where they begin
    px = float(np.interp(f, [531, 532, 540, 572], [8, 13, 10, 7]))
    q = np.clip(w, 0, 1.6)
    glow = drawn(blur(q, 2.6), flow, 4 * px, 8)
    c = np.stack([at_map(glow, XX + flow[0] * px, YY + flow[1] * px), glow, at_map(glow, XX - flow[0] * px, YY - flow[1] * px)], -1)
    cold = np.clip(.50 * c * np.float32([.80, .98, 1.12]) + .74 * q[..., None] * np.float32([.86, .955, 1.0]), 0, 1)
    veil = .23 * step(.55, .95, YY / H) * step(.62, .30, XX / W) * (.35 + .9 * cloud(330, (3, 7, 15))) * step(531, 533, f)
    late = float(np.clip((f - 556) / 16, 0, 1))
    under = veil[..., None] * (np.float32([.62, .78, .90]) * (1 - late) + np.float32([.55, .05, .05]) * late)
    x = np.clip(under + cold * (1 - k[..., None]) + blood(r) * k[..., None], 0, 1)
    more = np.maximum(rest(f), branch() * float(np.interp(f, [531, 533], [.5, 1])))
    more = np.maximum(more, rope(f)) if f >= 536 else more
    x = screen(x, fringe(more, 3, 1) * np.float32([.93, .99, 1.0]))
    return np.clip(set_name(x, name()) + grain(f, .009)[..., None], 0, 1)
