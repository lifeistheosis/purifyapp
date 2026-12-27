"""Promo edit 8, "Facing East": the words, set as the reference sets its own: small ones far apart on one line in the very
middle, one heavy word over them that goes from solid to outline and back, and all of it flung to pieces at the end.
DM Sans alone. A priest reads the four lines before Edgar posts.
"""
import math
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from look import *

SMALL, HEAVY = 38, 108          # px: as tall on the frame as theirs


def font(weight, px):
    return once(("font", weight, px), lambda: ImageFont.truetype(os.path.join(WORK, "fonts", "DMSans-%d.ttf" % weight), px))


# (first frame, last frame, [(word, the frame it comes)], its height on the frame, and its height once a second line stands under it)
LINES = [
    (1, 42, [("when", 1), ("an", 8)], .505, .505),
    (21, 42, [("Christian", 21), ("dies", 24)], .537, .537),
    (47, 88, [("his", 47), ("body", 52), ("is", 56), ("laid", 63), ("facing", 69), ("east", 78)], .505, .505),
    (98, 143, [("so", 98), ("when", 99), ("the", 100), ("dead", 102), ("are", 107), ("raised", 110)], .505, .481),
    (116, 143, [("he", 116), ("rises", 120), ("facing", 124)], .521, .521),
    (152, 207, [("the", 152), ("cross", 154), ("in", 160), ("his", 163), ("hands", 169)], .505, .505),
]
HEAVIES = [(12, 43, "ORTHODOX", .74, .86), (132, 150, "CHRIST", .56, .64)]          # and how wide it stands, from its second frame to its last
SECOND = 116          # when the third line's second half begins


def row(words, y, gap=162):
    """Words far apart, the line centred on the frame as it stands: (text, x of its middle, baseline)."""
    f = font(500, SMALL)
    ws = [f.getlength(w) for w in words]
    gap = min(gap, (.80 * W - sum(ws)) / max(1, len(words) - 1))
    x, out = CX - (sum(ws) + gap * (len(words) - 1)) / 2, []
    for w, n in zip(words, ws):
        out.append((w, x + n / 2, y * H + 12))
        x += n + gap
    return out


def small(f):
    out = []
    for a, b, ws, y, y2 in LINES:
        if a <= f < b:
            out += row([w for w, t in ws if t <= f], y2 if f >= SECOND else y, 118 if y in (.537, .521) else 162)
    if 195 <= f <= 206:                                        # over the three figures the line rides higher, and not quite level
        up = -.100 if f < 197 else -.020
        out = [(w, x, y + H * (up + .008 * math.sin(1.7 * i + f))) for i, (w, x, y) in enumerate(out)]
    return out


def heavy(f):
    """The heavy word at a frame: its letters with their places, and whether it is an outline."""
    for a, b, word, first, last in HEAVIES:
        if a <= f < b:
            n, k = font(900, HEAVY), int(f) - a
            ws = [n.getlength(c) for c in word]
            wide = first + (last - first) * max(0, f - a - 1) / (b - a - 2)
            gap = -5.0 if k == 0 else (wide * W - sum(ws)) / (len(word) - 1)
            x, out = CX - (sum(ws) + gap * (len(word) - 1)) / 2, []
            for c, w in zip(word, ws):
                out.append((c, x + w / 2, .505 * H + HEAVY * .35))
                x += w + gap
            return out, (k // 3) % 2 == 1
    return [], False


def mask(items, weight, size, line=0, ss=2):
    """Words as a mask, solid or as a thin outline."""
    im = Image.new("L", (W * ss, H * ss), 0)
    d = ImageDraw.Draw(im)
    for t, x, y in items:
        d.text((x * ss, y * ss), t, font=font(weight, size * ss), fill=255, anchor="ms")
    a = np.asarray(im)
    if line:
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        a = cv2.subtract(cv2.dilate(a, k, iterations=int(line * ss) // 2 + 1), a)
    return cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def outlines(items, weight, size):
    """The letters' own edges, as lists of points."""
    out = []
    for t, x, y in items:
        im = Image.new("L", (W, H), 0)
        ImageDraw.Draw(im).text((x, y), t, font=font(weight, size), fill=255, anchor="ms")
        out.append(((x, y - size * .33), [c[:, 0].astype(np.float32) for c in cv2.findContours(np.asarray(im), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)[0]]))
    return out


def draw(lines, thick=1, closed=False):
    im = np.zeros((H * 2, W * 2), np.uint8)
    for p, v in lines:
        cv2.polylines(im, [np.int32(np.round(p * 2 * 8))], closed, int(v), thick * 2, cv2.LINE_AA, 3)
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def flung(items, seed, far, weight=500, size=SMALL):
    """A line of words in pieces: short bits of its letters' edges, thrown about."""
    r, out = rng(seed), []
    for (cx, cy), cs in outlines(items, weight, size):
        for c in cs:
            a = 0
            while a < len(c) - 6:
                n = int(r.integers(9, 26))
                p = c[a:a + n]
                a += n + int(r.integers(0, 8))
                if r.random() < .30:
                    continue
                t, m = r.normal(0, 1.2), p.mean(0)
                q = (p - m) @ np.float32([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]]) * r.uniform(.7, 1.5)
                q[:, 1] += 3 * np.sin(np.linspace(0, r.uniform(1, 5), len(q)))
                out.append((q + m + np.float32([r.normal(0, far), r.normal(0, far * .55)]), r.uniform(110, 255)))
    return draw(out, 1)


def tumbled(items, seed, solid=False):
    """The heavy word's letters turned, leaned and bent, each its own way."""
    r, im = rng(seed), np.zeros((H, W), np.float32)
    for (cx, cy), cs in outlines(items, 900, HEAVY):
        t, lean, s = r.normal(0, .55), r.normal(0, .5), r.uniform(.55, 1.15)
        m = np.float32([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]]) @ np.float32([[1, 0], [lean, 1]]) * s
        ps, d = [], np.float32([r.normal(0, 22), r.normal(0, 26)])
        for c in cs:
            q = (c - [cx, cy]) @ m
            q[:, 0] += 9 * np.sin(q[:, 1] / 19 + t)
            ps.append(np.float32(q + [cx, cy] + d))
        if solid:
            a = np.zeros((H, W), np.uint8)
            cv2.fillPoly(a, [np.int32(p * 8) for p in ps], 255, cv2.LINE_AA, 3)
            im = np.maximum(im, a.astype(np.float32) / 255)
        else:
            im = np.maximum(im, draw([(p, 230) for p in ps], 1, True))
    return im


def words_at(f):
    """Everything written on a frame, as one mask."""
    f = int(f)
    m = np.zeros((H, W), np.float32)
    s = small(f)
    if s:
        m = mask(s, 500, SMALL)
    h, line = heavy(f)
    if h and f not in (43, 150):
        big = mask(h, 900, HEAVY, 1.6 if line else 0)
        m = np.maximum(m * (1 - (mask(h, 900, HEAVY) if not line else 0)), big * (.80 if line else 1))
    # how each phrase goes: a few specks, then its letters in pieces, one frame dark between
    if f == 42:
        m = np.maximum(m * 0, flung(small(41), 42, 6))
    if f in (44, 46):
        m = np.maximum(tumbled(heavy(42)[0], f), flung(small(41), f, 70 if f == 44 else 150))
    if f in (89, 91):
        m = flung(small(87), f, 34 if f == 89 else 90)
    if f in (144, 146):
        m = np.maximum(m, flung(small(142), f, 40 if f == 144 else 100))
    if f in (151, 153):
        m = np.maximum(m, tumbled(heavy(149)[0], f, True))
    return m


def set_on(l, m, halo=.55):
    """Words on a picture in one tone: white, with a trace of dark round them so that they can be read on the bright bone."""
    if not m.max():
        return l
    h = np.clip(blur(m, 4) * 2.6, 0, 1) * halo
    return l * (1 - h * (1 - m)) * (1 - m) + m
