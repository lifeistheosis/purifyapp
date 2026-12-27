"""Promo edit 8, "Facing East": Adam's skull, in white paint on black cloth, with the Cross left dark on its brow.

It stands where the reference has its own painted mask, as large, as bright and in the same places, and nothing of that
mask is in it: the bone is a photograph of a real skull (art.json, "skullphoto"), and the Cross on the brow is how the
monks of Mount Athos mark the skulls of their dead. At the end it is smoke, and the red that takes it is the Blood of
Christ on Adam's skull, as the icons of the Crucifixion have it.
"""
import cv2
import numpy as np

from look import *
from words import set_on, words_at


def bone():
    """The skull alone, its light evened, 0 to 1; and its mask."""
    def make():
        x = still("art:skullphoto", 1)
        x = cv2.resize(x, None, fx=.55, fy=.55, interpolation=cv2.INTER_AREA)
        h, w = x.shape[:2]
        out = [(.455, .034), (.56, .042), (.66, .072), (.75, .122), (.81, .180), (.855, .262), (.882, .37), (.884, .45), (.866, .55), (.845, .625), (.815, .655), (.782, .64), (.775, .70), (.785, .79),
               (.755, .815), (.715, .862), (.62, .903), (.50, .915), (.38, .905), (.275, .872), (.215, .82), (.165, .80), (.185, .745), (.205, .72), (.203, .62), (.175, .56), (.140, .545), (.118, .50), (.135, .43),
               (.138, .36), (.150, .30), (.150, .22), (.185, .155), (.25, .10), (.34, .055)]
        m = polygon(out, h, w, 5)
        l = x @ PLAIN
        even = blur(l * m, 60) / np.maximum(.05, blur(m, 60))
        l = np.clip(.5 + .85 * (l - even) + .42 * (l - .45), 0, 1.1)
        l = l + .9 * (l - blur(l, 9)) + .5 * (l - blur(l, 2))
        return np.clip(l, 0, 1).astype(np.float32), m
    return once("bone", make)


def cross_mask():
    """The Cross on the brow: three bars, the lowest slanted, in a brush's own uneven edge. 1 where it is."""
    def make():
        k = 700
        im = np.zeros((k, k), np.uint8)
        for a, b, t in (((350, 20), (350, 690), 74), ((206, 196), (494, 196), 62), ((268, 74), (432, 74), 44), ((252, 446), (448, 528), 54)):
            cv2.line(im, a, b, 255, t)
        m = blur(im.astype(np.float32) / 255, 5)
        n = cloud(71, (16, 38, 90, 180), (k, k)) - .5
        return step(.42, .60, m + .95 * n * step(0, .5, 4 * m * (1 - m) + .3 * m))
    return once("cross", make)


def paint_skull(f):
    """The painted skull at a frame of the edit, one tone, 0 to 1, before the reference's light is laid on it."""
    l, m = bone()
    h, w = l.shape
    t = float(np.clip((f - 40) / 24, 0, 1))
    t = t * t * (3 - 2 * t)
    size = (.388 - .032 * t - .00005 * f) / .55                                    # a little smaller and higher from the second line on
    broad = 1.16                                                                  # as broad on the frame as theirs
    up = .480 - .016 * t                                                          # where the eyes stand
    a = np.float32([[size * broad, 0, .5 * W - size * broad * .462 * w], [0, size, up * H - size * .358 * h]])
    y = cv2.warpAffine(l, a, (W, H), flags=cv2.INTER_AREA)
    k = cv2.warpAffine(m, a, (W, H), flags=cv2.INTER_LINEAR)
    v = (YY / H - up) / (size * h / H) + .358                                      # each point's height in the photograph
    u = (XX / W - .5) / (size * broad * w / W) + .462
    # the brow is all that stands of the head: above it the paint gives out, as theirs does
    n = cloud(11, (7, 17, 40, 90, 190))
    y = y * step(.015, .105, v + .16 * (n - .5))
    # the eyes are night, and so is the bone at their outer side: the brow and the jaw hang together by the nose alone
    eyes = np.minimum(np.hypot((u - .255) / .128, (v - .362) / .098), np.hypot((u - .655) / .140, (v - .350) / .102))
    y = y * step(.80, 1.02, eyes + .20 * (n - .5))
    rim = np.maximum(step(.215, .150, u), step(.735, .800, u)) * step(.262, .315, v) * step(.500, .440, v)
    y = y * (1 - .78 * rim) * (1 - .80 * step(.765, .835, u + .10 * (n - .5)))
    # the Cross
    c = cross_mask()
    cs = .255 * size * h / c.shape[0]
    cm = cv2.warpAffine(c, np.float32([[cs, 0, .5 * W - cs * 350], [0, cs, up * H + (.196 - .358) * size * h - cs * 350]]), (W, H), flags=cv2.INTER_AREA)
    # white paint, put on with a dry brush: it breaks where the bone turns dark
    fine = cloud(12, (60, 130, 260, 420), fall=.8) - .5
    brush = cv2.resize(cloud(13, (30, 70, 160), (H, W // 4)), (W, H), interpolation=cv2.INTER_CUBIC) - .5
    p = step(.30, .62, y + .62 * fine + .22 * brush + .20 * (n - .5))
    y = p * (.34 + .74 * y) * np.clip(1 + 1.1 * fine, .2, 1.6)
    # the teeth: their gaps open slowly into long dark lines
    g = float(np.clip((f - 45) / 80, 0, 1))
    raw = cv2.warpAffine(l, a, (W, H), flags=cv2.INTER_AREA)
    gap = np.clip(cv2.morphologyEx(blur(raw, 1.5), cv2.MORPH_CLOSE, np.ones((5, 41), np.uint8)) - blur(raw, 1.5), 0, 1)
    gap = cv2.blur(gap, (3, 61)) * step(.56, .63, v) * step(.93, .82, v)
    long_ = step(.055, .13, gap + .06 * (cloud(14, (40, 90, 200)) - .5))
    y = y * (1 - (.25 + .75 * g) * long_)
    # its right brow comes last, out of the dark
    side = step(.50, .60, u) * step(.40, .30, v)
    y = y * (1 - side * (.80 - .62 * float(np.clip(f / 75, 0, 1))))
    # it is painted on from the top down in the first frames
    if f < 16:
        y = y * step(.02, -.05, v - (.60 + .030 * f) + .25 * (n - .5))
    # its outline is a brush's too: torn, and on the brow drawn out in upright strokes
    up_ = cv2.resize(cloud(16, (60, 140, 300), (H // 6, W)), (W, H), interpolation=cv2.INTER_CUBIC) - .5
    brow = step(.36, .24, v)
    tear = .42 * (n - .5) + .30 * fine + .55 * up_ * brow
    k = step(.60, .74, blur(k, 12) * (1 - brow) + blur(k, 30) * brow + tear) * k
    y = y * k * (1 - .96 * cm)
    # flicks of the brush at both sides, and dust in the air
    fl = cv2.resize(cloud(15, (12, 34, 90, 200), (H, W // 6)), (W, H), interpolation=cv2.INTER_CUBIC)
    far = np.abs(XX / W - .5)
    out = np.exp(-(((far - .33) / .11) ** 2 + ((YY / H - .735 - .10 * (far - .33) - .02 * np.sin(9 * far)) / (.062 - .09 * np.clip(far - .30, 0, .2))) ** 2)) * (1 - .8 * k)
    y = y + .50 * step(.55, .68, fl) * step(.44, .80, .5 + fine) * out
    if f < 12:                                                                    # and a rag of paint that leaves at the top
        y = y + .75 * step(.50, .66, .5 + fine * .9 + .5 * (n - .5)) * step(.075 - .006 * f, .02 - .006 * f, YY / H + .03 * n) * np.where(XX / W < .27, 1, step(.45, .60, XX / W) * .7)
    return np.clip(y, 0, 1).astype(np.float32)


def specks(f, n=26):
    """A few points of dust, drifting."""
    r = rng(91)
    im = np.zeros((H, W), np.uint8)
    for _ in range(n):
        x, y, dx, dy, z = r.uniform(0, W), r.uniform(0, H), r.normal(0, .5), r.normal(-.35, .4), r.random()
        cv2.circle(im, (int(((x + dx * f) % W) * 16), int(((y + dy * f) % H) * 16)), int((.9 + 1.5 * z) * 16), int(60 + 130 * r.random()), -1, cv2.LINE_AA, 4)
    return blur(im.astype(np.float32) / 255, .6)


def skull(f):
    """The opening: the skull in the reference's light of that moment, and the words on it."""
    l = paint_skull(f)
    soft = 3.4 * np.exp(-((f - 31) / 4.0) ** 2)                                     # their one breath out of focus
    if soft > .3:
        l = blur(l, soft)
    l = np.clip(l + specks(f) * (1 - blur(l, 6)), 0, 1)
    q = light(l, min(f, 162), amount=.88, clear=.0, sharp=.35, steep=12, con=6, mid=.45)
    q = set_on(q, words_at(f))
    return tint(np.clip(q + grain(f, .010), 0, 1), min(f, 162))
