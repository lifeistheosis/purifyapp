"""Purify: the Santa edit, fourth version. Out of the shadow, in depth.

His notes on the third version (2026-12-06): "the intro is still too static. we need shadow revealing.
and the background for the clips after the beat drop need a background with depth and we need unique
shadowing and effects".

So:
  * Shadow reveals: the film opens on Santa as a black silhouette against the bright snow, and a band of
    light sweeps across him on the beat. On the drop St Nicholas appears as a black silhouette inside the
    white flash, and the light sweeps across him in the same way.
  * The intro moves in depth: seven shots on the beat, the market behind Santa moving through its own
    depth map (Depth Anything V2, depth.py) as the camera trucks and pushes, Santa turning a little in 3D,
    fir branches passing in front.
  * After the drop St Nicholas stands in three real Orthodox church interiors (Prokudin-Gorskii's colour
    photographs, 1911 and 1912), each moved through in depth with its own depth map: near parts move
    faster than far ones, the far haze deeper, the focus soft.
  * Each shot has its own light: a sweep, a hard side light with a cool rim, candlelight with embers,
    a backlight that strobes him to silhouette on the beat, a pulse with the beat, moonlight, a shadow
    passing over; a key light shaped by his figure's depth, casting his shadow behind him; incense drifting
    in front and behind.
  * Wipes in shadow: an out-of-focus pillar passes before the camera on some cuts, a fir branch in the
    intro; the zooms, whips, spins, glitches, the reference's white flashes and negatives remain.

  python fetch.py && python cutouts.py && python depth.py
  python render.py --stills 120,300,...  --out DIR
  python render.py --video OUT.mp4            silent master (sound is muxed after)
  Everything it reads and writes is under .promo/santa-edit/ (SANTA_WORK moves it).
"""
import argparse, json, math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "meek-edit"))
import look as LK  # noqa: E402

REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
ROOT = os.environ.get("SANTA_WORK") or os.path.join(REPO, ".promo", "santa-edit")
SRC = os.path.join(ROOT, "src")
FONTS = os.path.join(ROOT, "fonts")
CACHE = os.path.join(ROOT, "cache-v4-2")   # (the caches hold places, figures and cards; unchanged)
MOTION = json.load(open(os.path.join(HERE, "motion_ref.json")))
BEATS = [t * 60 for t in json.load(open(os.path.join(HERE, "beats.json")))["beats_s"]]
HALF = [(a + b) / 2 for a, b in zip(BEATS, BEATS[1:])]

W = H = 1080
FPS = 60
N = 1387

# ---------------------------------------------------------------- the timeline
# His word on the fourth version (2026-12-06): "the 360 spin effect at 0:05 is trash and keep the intro slow and
# the revealing slow. only make the crazy edits at the drop". So the intro is three long, slow shots of Santa
# (cuts on the beats at 188 and 311, a fir branch drifting across, a slow dissolve), no beat hits, no shake;
# the reveal on the drop takes its time (A runs on to 507, the reference's next cut but one); the fast edits
# begin at 508. No spin anywhere.
INTRO = [("I1", 0, 187), ("I2", 188, 310), ("I3", 311, 434)]
CRAZY_FROM = 508
TIMELINE = INTRO + [(s["name"], s["from"], 507 if s["name"] == "A" else s["to"]) for s in MOTION["shots"]
                    if s["name"] not in ("intro_santa", "intro_nicholas", "B")]
SPAN = {n: (a, b) for n, a, b in TIMELINE}
ORDER = [n for n, _, _ in TIMELINE]
# the transition into each shot at its first frame (the reference's white flashes and negatives stay too)
TRANS = {188: "branch-slow", 311: "dissolve",
         435: "reveal", 508: "whip-l", 554: "pillar", 570: "whip-u", 575: "zoom", 627: "glitch",
         693: "pillar", 763: "glitch", 823: "whip-r", 850: "zoom", 913: "whip-r", 931: "whip-d", 937: "pillar",
         983: "zoom", 1028: "whip-l", 1044: "glitch", 1074: "zoom", 1101: "pillar", 1121: "zoom", 1147: "whip-d",
         1169: "zoom", 1194: "whip-r", 1221: "glitch", 1240: "zoom", 1266: "pillar", 1284: "dip"}

# ---------------------------------------------------------------- the figures and the places
# name: (picture, alpha file, the alpha's offset in the picture, face centre, face radius, halo or None)
SUBJECTS = {   # every outline from matte.py (BiRefNet, the necks and halos made whole)
    "nast": ("nast_1881.jpg", "cut_nast.png", (0, 0), (740, 390), 175, None),
    "sinai13": ("wikiart_868807.jpg", "cut_sinai13.png", (0, 0), (440, 385), 150, None),
    "novg": ("wikiart_868823.jpg", "cut_novg.png", (0, 0), (600, 640), 150, None),
    "sinai11": ("wikiart_868812.jpg", "cut_sinai11.png", (0, 0), (305, 300), 72, None),
    "owczary": ("sanok_owczary.jpg", "cut_owczary.png", (0, 0), (900, 350), 85, None),
    "zaraysk": ("zaraysk_1513.jpg", "cut_zaraysk.png", (0, 0), (622, 528), 45, None),
    "khol": ("kholmogorets_1685.jpg", "cut_khol.png", (0, 0), (1000, 705), 50, None),
    "oslo": ("oslo_zaraysk.jpg", "cut_oslo.png", (0, 0), (1610, 1090), 105, None),
}
OSLO_SCENES = {
    "nativity": (100, 243, 571, 843), "sword": (2614, 2043, 3086, 2629), "storm": (100, 3243, 571, 3843),
    "tree": (100, 1443, 586, 2043), "bishop": (2614, 851, 3086, 1443), "relics": (2614, 3243, 3086, 3843),
}
ENVS = {  # the places, each with its depth map (depth.py)
    "fedorov": "pg_fedorov.jpg", "yalutorovsk": "pg_yalutorovsk.jpg", "rostov": "pg_rostov.jpg",
    "winter": "kustodiev_1918.jpg",
}
# the grade of each place, and the colour of its light. No gold: the gilding is quietened to a muted metal.
TINTS = {
    "cool": dict(dark=0.62, sat=0.30, a=-3.0, b=-13.0, haze=(0.035, 0.05, 0.085), fog=0.50, light=(0.80, 0.89, 1.00), fa=-1.0, fb=-3.0),
    "warm": dict(dark=0.60, sat=0.32, a=9.0, b=3.0, haze=(0.09, 0.045, 0.04), fog=0.45, light=(1.00, 0.68, 0.55), fa=2.5, fb=1.0),
    "violet": dict(dark=0.58, sat=0.30, a=9.0, b=-15.0, haze=(0.06, 0.04, 0.10), fog=0.50, light=(0.88, 0.80, 1.00), fa=2.0, fb=-3.0),
    "teal": dict(dark=0.62, sat=0.30, a=-9.0, b=-7.0, haze=(0.025, 0.07, 0.08), fog=0.50, light=(0.72, 0.95, 0.98), fa=-2.0, fb=-2.0),
    "snow": dict(dark=0.95, sat=0.55, a=-1.0, b=-8.0, haze=(0.74, 0.79, 0.88), fog=0.30, light=(0.90, 0.94, 1.00), fa=0.0, fb=0.0),
    "night": dict(dark=0.42, sat=0.35, a=-2.0, b=-16.0, haze=(0.03, 0.045, 0.09), fog=0.45, light=(0.82, 0.89, 1.00), fa=-1.0, fb=-3.0),
}

# ---------------------------------------------------------------- the shots
# kind fig: a figure in a place; frame by its face (r), whole (h px tall) or a point (pt, sc; pt2 to crane).
# kind card: a scene floating in the place, turning in depth. Camera: zin (the punch it settles from over
# `entry` frames), rin (the turn it settles from), drift (its scale by the end), pan, truck (the camera
# moving sideways round him: the place moves through its depth), orbit (his own turn in depth, px).
# light: the shot's light (light_params). env, env_at, env_zoom, tint: its place.
I = dict(kind="fig", sub="nast", env="winter", tint="snow", ftint="none")
SPEC = {
    # the intro: slow. calm: no beat hits, no shake; long eased pushes; the market sliding through its depth.
    "I1": dict(I, frame="face", r=80, at=(0.55, 0.37), env_at=(0.5, 0.56), env_zoom=1.6, light="reveal", rev=(30, 110),
               calm=True, zin=1.0, drift=1.5, pan=(-0.02, 0.0), truck=-0.09, orbit=12),
    "I2": dict(I, frame="face", r=150, at=(0.58, 0.40), env_at=(0.42, 0.52), env_zoom=1.6, light="pass",
               calm=True, zin=1.0, drift=1.18, truck=0.09, orbit=-14),
    "I3": dict(I, frame="face", r=205, at=(0.5, 0.42), env_at=(0.55, 0.5), env_zoom=1.6, light="moon",
               calm=True, zin=1.0, drift=1.6, drift_in=True, truck=-0.06, orbit=10),
    # the reveal on the drop: slow. His black shape rises in the white and holds, the church comes up out of the
    # dark, the band of light takes most of a second to cross him.
    "A": dict(kind="fig", sub="sinai13", frame="face", r=200, at=(0.5, 0.42), env="fedorov", env_at=(0.5, 0.42), tint="cool",
              light="reveal", rev=(456, 48), dark_in=(444, 500), calm=True, zin=1.06, entry=70, drift=1.07, truck=0.05,
              orbit=-10),
    "C": dict(kind="fig", sub="sinai11", frame="face", r=150, at=(0.5, 0.40), env="yalutorovsk", env_at=(0.5, 0.55),
              tint="violet", light="candle", zin=0.88, rin=-4, drift=1.06, truck=0.06),
    "D": dict(kind="fig", sub="oslo", frame="full", h=1000, at=(0.5, 0.53), env="fedorov", env_at=(0.5, 0.5), tint="teal",
              light="reveal", rev=(530, 14), zin=1.3, rin=4, drift=1.08, truck=-0.06, orbit=8),
    "E": dict(kind="fig", sub="owczary", frame="full", h=1000, at=(0.5, 0.52), env="rostov", env_at=(0.55, 0.5),
              tint="cool", light="sweep", zin=1.3, rin=-6, drift=1.06, truck=0.08),
    "F": dict(kind="fig", sub="khol", frame="full", h=960, at=(0.5, 0.52), env="yalutorovsk", env_at=(0.5, 0.5),
              tint="warm", light="back", zin=1.25, rin=5, drift=1.03),
    "G": dict(kind="fig", sub="zaraysk", frame="full", h=940, at=(0.5, 0.53), env="fedorov", env_at=(0.45, 0.5),
              tint="violet", light="candle", zin=0.88, rin=-5, drift=1.12, pan=(-0.03, 0), truck=0.07, orbit=-8),
    "H": dict(kind="card", pic="executioner.jpg", crop=(0, 0, 1920, 1846), w=0.86, at=(0.5, 0.5), env="rostov",
              env_at=(0.5, 0.5), tint="warm", light="sweep", turn=(-12, 8), zin=1.3, rin=4, drift=1.12, truck=-0.06),
    "I": dict(kind="card", pic="storm_16c.jpg", crop=(130, 150, 1150, 1250), w=0.86, at=(0.5, 0.5), env="fedorov",
              env_at=(0.5, 0.45), tint="cool", light="moon", turn=(10, -6), zin=1.3, rin=-5, drift=1.08, truck=0.06),
    "J": dict(kind="fig", sub="owczary", frame="face", r=150, at=(0.5, 0.36), env="yalutorovsk", env_at=(0.5, 0.45),
              tint="cool", light="side", zin=1.3, rin=5, drift=1.07, truck=-0.07, orbit=10),
    "K": dict(kind="fig", sub="novg", frame="point", pt=(560, 1250), sc=1.22, at=(0.5, 0.5), env="fedorov", env_at=(0.5, 0.58), tint="warm",
              light="candle", zin=1.25, rin=-4, drift=1.1, pan=(-0.02, -0.02), truck=0.07, orbit=-10),
    "K2": dict(kind="fig", sub="sinai13", frame="face", r=260, at=(0.5, 0.47), env="rostov", env_at=(0.5, 0.45),
               tint="violet", light="pass", zin=0.88, rin=4, drift=1.08, truck=-0.06, orbit=12),
    "L": dict(kind="card", pic="storm_16c.jpg", crop=(380, 300, 980, 900), w=0.92, at=(0.5, 0.5), env="fedorov",
              env_at=(0.55, 0.5), tint="teal", light="sweep", turn=(-10, 10), zin=1.3, rin=5, drift=1.1, truck=0.07),
    "M": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(1050, 1350, 2050, 2600), w=0.86, at=(0.5, 0.5),
              env="yalutorovsk", env_at=(0.5, 0.5), tint="cool", light="moon", turn=(12, -4), zin=1.3, rin=-5,
              drift=1.08, truck=-0.06),
    "N": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(150, 300, 2700, 2950), w=0.9, at=(0.5, 0.5), env="rostov",
              env_at=(0.5, 0.5), tint="cool", light="sweep", turn=(-14, 14), zin=0.88, drift=1.4, truck=0.08),
    "O": dict(kind="fig", sub="khol", frame="full", h=1020, at=(0.5, 0.54), env="fedorov", env_at=(0.5, 0.5), tint="warm",
              light="back", zin=1.3, rin=5, drift=1.08, truck=-0.06),
    "P": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(600, 2200, 1300, 2900), w=0.9, at=(0.5, 0.5), env="rostov",
              env_at=(0.5, 0.5), tint="teal", light="moon", turn=(8, -8), zin=1.2, drift=1.1, truck=0.06),
    "Q": dict(kind="fig", sub="owczary", frame="face", r=160, at=(0.5, 0.36), env="yalutorovsk", env_at=(0.5, 0.5),
              tint="violet", light="pulse", zin=0.88, rin=-5, drift=1.07, truck=0.07, orbit=-10),
    "R": dict(kind="fig", sub="oslo", frame="full", h=980, at=(0.5, 0.53), env="fedorov", env_at=(0.5, 0.5), tint="cool",
              light="side", cards=["nativity", "sword", "storm"], zin=1.3, rin=4, drift=1.08, truck=-0.07),
    "R2": dict(kind="fig", sub="oslo", frame="face", r=150, at=(0.5, 0.38), env="rostov", env_at=(0.45, 0.5), tint="warm",
               light="candle", zin=1.3, rin=-5, drift=1.07, truck=0.07, orbit=10),
    "S": dict(kind="fig", sub="zaraysk", frame="full", h=980, at=(0.5, 0.53), env="yalutorovsk", env_at=(0.5, 0.5),
              tint="teal", light="sweep", zin=0.88, rin=4, drift=1.1, pan=(0.01, 0), truck=-0.06),
    "T": dict(kind="fig", sub="khol", frame="full", h=1000, at=(0.5, 0.52), env="fedorov", env_at=(0.5, 0.5),
              tint="violet", light="back", zin=1.3, rin=-5, drift=1.06, truck=0.07),
    "U": dict(kind="card", pic="executioner.jpg", crop=(1150, 0, 1920, 1100), w=0.9, at=(0.5, 0.5), env="rostov",
              env_at=(0.5, 0.5), tint="warm", light="side", turn=(12, -10), zin=1.3, rin=5, drift=1.1, truck=-0.07),
    "V": dict(kind="fig", sub="novg", frame="face", r=280, at=(0.5, 0.52), env="fedorov", env_at=(0.5, 0.45), tint="cool",
              light="side", zin=0.88, rin=-4, drift=1.08, pan=(-0.02, 0), truck=0.06, orbit=-12),
    "W": dict(kind="fig", sub="novg", frame="face", r=180, at=(0.5, 0.36), env="yalutorovsk", env_at=(0.5, 0.5),
              tint="warm", light="candle", zin=1.3, rin=5, drift=1.06, truck=-0.07, orbit=10),
    "X": dict(kind="fig", sub="oslo", frame="face", r=135, at=(0.5, 0.36), env="rostov", env_at=(0.5, 0.5), tint="violet",
              light="pulse", cards=["bishop", "tree", "relics"], zin=1.3, rin=-5, drift=1.07, pan=(0, 0.02), truck=0.06),
    "Y": dict(kind="card", pic="oslo_zaraysk.jpg", crop=(600, 857, 1157, 1428), w=0.8, at=(0.5, 0.5), env="fedorov",
              env_at=(0.5, 0.45), tint="teal", light="sweep", turn=(-10, 8), zin=1.3, rin=4, drift=1.08, truck=-0.06),
    "Z": dict(kind="fig", sub="oslo", frame="full", h=1000, at=(0.5, 0.53), env="yalutorovsk", env_at=(0.5, 0.5),
              tint="cool", light="reveal", rev=(1171, 16), zin=0.88, rin=-4, drift=1.08, truck=0.07),
    "Z2": dict(kind="fig", sub="oslo", frame="face", r=150, at=(0.5, 0.37), env="fedorov", env_at=(0.5, 0.5), tint="warm",
               light="sweep", zin=1.3, rin=5, drift=1.07, truck=-0.07, orbit=10),
    "AA": dict(kind="fig", sub="oslo", frame="face", r=85, at=(0.66, 0.28), env="rostov", env_at=(0.5, 0.5),
               tint="violet", light="side", zin=1.3, rin=-5, drift=1.08, pan=(0.02, 0), truck=0.06),
    "AB": dict(kind="fig", sub="sinai13", frame="face", r=230, at=(0.45, 0.44), env="fedorov", env_at=(0.5, 0.45),
               tint="cool", light="back", zin=1.35, rin=6, drift=1.07, truck=-0.06, orbit=-12),
    "AC": dict(kind="two", sub="sinai13", frame="face", r=165, at=(0.33, 0.44), env="winter", env_at=(0.6, 0.5),
               env_zoom=1.6, tint="night", light="side", zin=1.3, rin=-4, drift=1.06, pan=(-0.02, 0), truck=0.06),
    "END": dict(kind="end", light="reveal", rev=(1288, 14)),
    "OUT": dict(kind="out"),
}

# ---------------------------------------------------------------- the words
CAPTIONS = [  # first frame, words (the reference's own stages, "Santa" for its name; None clears)
    (93, "stand -"), (117, "stand down -"), (137, "stand down Sa-"), (149, "stand down Santa."),
    (163, "stand down Santa.."), (169, "stand down Santa..."), (176, "stand down Santa...."),
    (184, "stand down Santa....."), (189, "stand down Santa......"), (194, None),
    (200, "do-"), (216, "don't -"), (255, "don't call -"), (273, "don't call me -"),
    (289, "don't call me that-"), (321, "don't call me that."), (327, "don't call me that.."),
    (333, "don't call me that..."), (339, "don't call me that...."), (345, "don't call me that....."),
    (353, "don't call me that it's-"), (368, "don't call me that it's not -"),
    (379, "don't call me that it's not who -"), (395, "don't call me that it's not who I -"),
    (404, "don't call me that it's not who I am."), (435, None),
]
CAPTION_SMEAR = {93, 136, 149, 162, 193, 208, 255, 272, 273, 332, 333, 352, 353, 368, 379, 380, 394, 395, 402, 403}
CAP_FULL = "don't call me that it's not who I am."     # 686 px wide on the reference (198 to 884)
CAP_SPAN = (198, 884)
CAP_BASE = 1012
CAP_CAP = 49
CAP_BOX = (950, 1038)
CAP_INK = (236, 236, 236)
CAP_RED = (255, 122, 122)   # the reference's red is darker (about 172, 34, 34); this one holds 4.5 to 1
# The end: the troparion of St Nicholas (The Divine Liturgy of St John Chrysostom, London 1914,
# pp. 124-125), a phrase of it verbatim, under the figure as the reference's subtitle is.
SUBTITLE = "Troparion: thou didst by humility acquire greatness, and by poverty, riches."
# The reference's subtitle (a line of 76 characters) is 378 px wide (352 to 730): set in this face at
# its capital height, the same line needs narrowing to 0.5891 of its width. Ours takes that narrowing.
SUB_SX = 0.5891
SUB_BASE, SUB_CAP = 962, 15
SUB_FRAMES = (1288, 1310)

# ---------------------------------------------------------------- small helpers

def clamp01(x):
    return max(0.0, min(1.0, x))


def ease_out(x):
    x = clamp01(x)
    return 1 - (1 - x) ** 3


def ease_in(x):
    x = clamp01(x)
    return x ** 3


def ease_out_expo(x):
    x = clamp01(x)
    return 1.0 if x >= 1 else 1 - 2 ** (-10 * x)


def smooth(x):
    x = clamp01(x)
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


def load(name):
    im = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_COLOR)
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0


def shot_at(f):
    for n in ORDER:
        a, b = SPAN[n]
        if a <= f <= b:
            return n
    return "OUT"


def neighbours(c):
    return shot_at(c - 1), shot_at(c)


def warp(img, M, flags=cv2.INTER_LINEAR, border=cv2.BORDER_CONSTANT):
    return cv2.warpAffine(img, M[:2], (W, H), flags=flags, borderMode=border)


def affine(scale, tx, ty, rot=0.0, cx=0.0, cy=0.0):
    """Scale and turn about (cx, cy) of the source, then put that point at (tx, ty)."""
    c, s = math.cos(math.radians(rot)) * scale, math.sin(math.radians(rot)) * scale
    return np.array([[c, -s, tx - c * cx + s * cy], [s, c, ty - s * cx - c * cy], [0, 0, 1.0]])


def about(img, scale=1.0, rot=0.0, dx=0.0, dy=0.0, centre=(0.5, 0.5), border=cv2.BORDER_REPLICATE):
    cx, cy = centre[0] * W, centre[1] * H
    return warp(img, affine(scale, cx + dx, cy + dy, rot, cx, cy), border=border)


_GRID = {}


def grid(scale=1):
    if scale not in _GRID:
        yy, xx = np.mgrid[0:H // scale, 0:W // scale].astype(np.float32)
        _GRID[scale] = (xx * scale, yy * scale)
    return _GRID[scale]


def disk_cache(name, build):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name + ".npz")
    if os.path.exists(path):
        z = np.load(path)
        return {k: (z[k].astype(np.float32) if z[k].dtype == np.float16 else z[k]) for k in z.files}
    d = build()
    np.savez(path, **{k: (v.astype(np.float16) if isinstance(v, np.ndarray) and v.dtype in (np.float32, np.float64)
                         else v) for k, v in d.items()})
    return d


# ---------------------------------------------------------------- the camera: punches, drift, beat hits

def hit(t, a, beats, amp, decay):
    return sum(amp * math.exp(-(t - b) / decay) for b in beats if a + 2 < b <= t)


def beat_env(t, a=-99):
    """1 on each beat, gone over a sixth of a second."""
    return min(1.0, sum(math.exp(-(t - b) / 4.0) for b in BEATS if a + 2 < b <= t))


def shake(t, a):
    sx = sy = sr = 0.0
    for i, b in enumerate(BEATS):
        if a + 2 < b <= t:
            k = t - b
            env = math.exp(-k / 4.5)
            sx += 0.010 * env * math.sin(2 * math.pi * k / 6 + i * 1.7)
            sy += 0.007 * env * math.sin(2 * math.pi * k / 5 + i * 2.3)
            sr += 0.8 * env * math.sin(2 * math.pi * k / 7 + i * 0.9)
    return sx, sy, sr


def camera(shot, t):
    """zoom, pan x, pan y (frame widths), roll (degrees), truck (frame widths), orbit (px) at time t."""
    a, b = SPAN[shot]
    sp = SPEC[shot]
    u = clamp01((t - a) / max(1, b - a))
    e = ease_out_expo((t - a) / sp.get("entry", 9))
    zin = sp.get("zin", 1.3)
    du = ease_in(u) if sp.get("drift_in") else smooth(u)
    z = (zin + (1 - zin) * e) * (1 + (sp.get("drift", 1.08) - 1) * du)
    calm = sp.get("calm", False)
    if not calm:
        z *= 1 + hit(t, a, BEATS, 0.05, 4.0) + hit(t, a, HALF, 0.018, 3.0)
    roll = sp.get("rin", 0.0) * (1 - e) + sp.get("roll", 0.0)
    px, py = sp.get("pan", (0, 0))
    sx, sy, sr = (0.0, 0.0, 0.0) if calm else shake(t, a)
    tr = sp.get("truck", 0.0) * (smooth(u) - 0.5)
    orb = sp.get("orbit", 0.0) * (smooth(u) - 0.5) * 2
    return z, px * smooth(u) + sx, py * smooth(u) + sy, roll + sr, tr, orb


def cam_matrix(shot, t, depth=1.0):
    z, px, py, r, tr, orb = camera(shot, t)
    z = 1 + (z - 1) * depth
    ax, ay = SPEC.get(shot, {}).get("at", (0.5, 0.5))
    return affine(z, ax * W + px * depth * W, ay * H + py * depth * H, r * depth, ax * W, ay * H)


# ---------------------------------------------------------------- the places, moved through in depth

def grade_env(img, tint):
    T = TINTS[tint]
    lab = cv2.cvtColor(np.clip(img, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    C = np.hypot(a, b)
    hue = np.degrees(np.arctan2(b, a))
    gold = LK.smoothstep(10, 30, C) * (1 - LK.smoothstep(25, 45, np.abs(hue - 80)))
    k = T["sat"] * (1 - 0.7 * gold)
    lab[..., 0] = 100 * np.clip(L / 100, 0, 1) ** 1.12 * T["dark"]
    lab[..., 1] = a * k + T["a"]
    lab[..., 2] = b * k + T["b"]
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)


@lru_cache(maxsize=3)
def env_data(env, tint):
    def build():
        img = load(ENVS[env])
        h, w = img.shape[:2]
        k = min(1.0, 2000 / max(h, w))
        if k < 1:
            img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        stem = os.path.splitext(ENVS[env])[0]
        d = cv2.imread(os.path.join(ROOT, f"depth_{stem}.png"), cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535
        d = cv2.resize(d, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_AREA)
        g = grade_env(img, tint)
        sharp = cv2.GaussianBlur(g, (0, 0), 0.8)
        blur = cv2.GaussianBlur(g, (0, 0), 8)
        return {"sharp": (sharp * 255).astype(np.uint8), "blur": (blur * 255).astype(np.uint8), "depth": d}
    d = disk_cache(f"env_{env}_{tint}", build)
    return d["sharp"], d["blur"], d["depth"].astype(np.float32)


def render_env(shot, t):
    """The shot's place at time t: every pixel moved by the camera as its depth says (near parts more than
    far), the far haze deeper, the focus soft except at the far plane."""
    sp = SPEC[shot]
    sharp, blur, depth = env_data(sp["env"], sp["tint"])
    h, w = depth.shape
    z, px, py, roll, tr, orb = camera(shot, t)
    ex, ey = sp.get("env_at", (0.5, 0.5))
    c = max(W / w, H / h) * sp.get("env_zoom", 1.45)
    bx, by = W / 2 - c * ex * w, H / 2 - c * ey * h
    X, Y = grid(1)
    cx, cy = W / 2, H / 2
    d = np.full((H, W), 0.5, np.float32)
    ar = math.radians(roll)
    for it in range(3):
        s = 1 + (z - 1) * (0.25 + 0.75 * d)
        aa = ar * (0.5 + 0.5 * d)
        tx = (px * (0.25 + 0.75 * d) + tr * (d - 0.9)) * W
        ty = (py * (0.25 + 0.75 * d)) * H
        dx, dy = X - cx - tx, Y - cy - ty
        ca, sa = np.cos(aa), np.sin(aa)
        u = ((cx + (ca * dx + sa * dy) / s - bx) / c).astype(np.float32)
        v = ((cy + (-sa * dx + ca * dy) / s - by) / c).astype(np.float32)
        if it < 2:
            d = cv2.remap(depth, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    S_ = cv2.remap(sharp, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255
    B_ = cv2.remap(blur, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255
    wd = np.clip(sp.get("dof", 0.45) + 0.9 * np.abs(d - sp.get("focus", 0.15)), 0, 1)[..., None]
    img = S_ * (1 - wd) + B_ * wd
    T = TINTS[sp["tint"]]
    fog = (T["fog"] * (1 - d))[..., None]
    return img * (1 - fog) + np.array(T["haze"], np.float32) * fog


# ---------------------------------------------------------------- the figures: cut, graded, shaped in depth

def grade_subject(rgb, alpha, tint, face=None):
    """The figure made clear: its face lifted to a readable level, local contrast, the gold of halos and
    grounds tempered (no gold), its colour leaning a little to its place's."""
    u8 = (np.clip(rgb, 0, 1) * 255).astype(np.uint8)
    u8 = cv2.fastNlMeansDenoisingColored(u8, None, 5, 5, 7, 21)   # the paint's grain and the scan's noise, calmed
    lab = cv2.cvtColor(u8.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    L = lab[..., 0]
    m = alpha > 0.5
    target = 52.0
    if face is not None:
        fx, fy, fr = face
        yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]
        fm = (np.hypot(xx - fx, yy - fy) < 0.7 * fr) & m
        if fm.sum() > 50:
            m, target = fm, 49.0
    med = float(np.median(L[m])) if m.any() else 50.0
    g = math.log(target / 100) / math.log(max(5.0, min(95.0, med)) / 100)
    g = max(0.55, min(1.6, g))
    L = 100 * np.clip(L / 100, 0, 1) ** g
    u8 = np.clip(L * 2.55, 0, 255).astype(np.uint8)
    cl = cv2.createCLAHE(clipLimit=1.3, tileGridSize=(8, 8)).apply(u8).astype(np.float32) / 2.55
    L = 0.65 * L + 0.35 * cl
    a, bb = lab[..., 1], lab[..., 2]
    C = np.hypot(a, bb)
    hue = np.degrees(np.arctan2(bb, a))
    gold = LK.smoothstep(18, 35, C) * (1 - LK.smoothstep(18, 38, np.abs(hue - 80)))
    k = 0.88 * (1 - 0.5 * gold)
    T = TINTS.get(tint, {"fa": 0, "fb": 0})
    a = a * k + T["fa"]
    bb = bb * k + T["fb"] - 2.5 * (1 - LK.smoothstep(20, 60, L))
    out = cv2.cvtColor(np.dstack([L, a, bb]).astype(np.float32), cv2.COLOR_LAB2RGB)
    bl = cv2.GaussianBlur(out, (0, 0), 1.2)
    return np.clip(out + 0.15 * (out - bl), 0, 1)


def feather_edges(alpha, frac=0.12):
    """Where a figure runs off its picture, fade it toward that edge: never a hard line in the frame."""
    h, w = alpha.shape
    out = alpha.copy()
    ys, xs = np.where(alpha > 0.5)
    if len(ys) == 0:
        return out
    fh = max(8, int(frac * (ys.max() - ys.min())))
    fw = max(8, int(frac * (xs.max() - xs.min())))
    if alpha[-3:].max() > 0.5:
        out *= np.clip((h - 1 - np.arange(h)) / fh, 0, 1)[:, None]
    if alpha[:3].max() > 0.5:
        out *= np.clip(np.arange(h) / fh, 0, 1)[:, None]
    if alpha[:, -3:].max() > 0.5:
        out *= np.clip((w - 1 - np.arange(w)) / fw, 0, 1)[None, :]
    if alpha[:, :3].max() > 0.5:
        out *= np.clip(np.arange(w) / fw, 0, 1)[None, :]
    return out


@lru_cache(maxsize=4)
def fig_data(name, tint):
    """The figure cut from its picture, graded, with its shape in depth: a height made of its outline (a soft
    pillow) and the depth model's own reading of it; its normals for the light."""
    def build():
        pic, afile, (ox, oy), face, fr, halo = SUBJECTS[name]
        img = load(pic)
        h, w = img.shape[:2]
        a0 = cv2.imread(os.path.join(ROOT, afile), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        alpha = np.zeros((h, w), np.float32)
        alpha[oy:oy + a0.shape[0], ox:ox + a0.shape[1]] = a0[:h - oy, :w - ox]
        if halo:
            yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
            alpha = np.maximum(alpha, np.clip((halo[2] - np.hypot(xx - halo[0], yy - halo[1])) / 3, 0, 1))
        if name == "nast":
            lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB)
            paper = (lab[..., 0] > 86) & (np.hypot(lab[..., 1], lab[..., 2]) < 9)
            patch = np.zeros_like(paper)
            patch[240:360, 590:670] = True
            alpha[paper & patch] = 0
        alpha = feather_edges(alpha)
        ys, xs = np.where(alpha > 0.05)
        m = int(0.04 * max(h, w))
        x0, y0 = max(0, xs.min() - m), max(0, ys.min() - m)
        x1, y1 = min(w, xs.max() + m), min(h, ys.max() + m)
        a = alpha[y0:y1, x0:x1]
        if tint == "none":
            lab = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_RGB2LAB)
            lab[..., 0] = np.clip(lab[..., 0] * 0.95, 0, 100)
            lab[..., 2] = lab[..., 2] - 3
            rgb = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
        else:
            rgb = grade_subject(img[y0:y1, x0:x1], a, tint, (face[0] - x0, face[1] - y0, fr))
        dist = cv2.distanceTransform((a > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
        md = float(dist.max()) + 1e-6
        pillow = np.sqrt(dist / md)
        dm = cv2.imread(os.path.join(ROOT, "depth_" + os.path.splitext(pic)[0] + ".png"), cv2.IMREAD_UNCHANGED)
        dm = cv2.resize(dm.astype(np.float32) / 65535, (w, h))[y0:y1, x0:x1]
        inside = dm[a > 0.5]
        lo, hi = (np.percentile(inside, 5), np.percentile(inside, 95)) if inside.size else (0, 1)
        dmn = np.clip((dm - lo) / max(hi - lo, 1e-3), 0, 1) * (a > 0.5)
        hgt = cv2.GaussianBlur((0.65 * pillow + 0.35 * dmn).astype(np.float32), (0, 0), max(2.0, md * 0.03))
        gx = cv2.Sobel(hgt, cv2.CV_32F, 1, 0, ksize=3) / 8
        gy = cv2.Sobel(hgt, cv2.CV_32F, 0, 1, ksize=3) / 8
        k = md * 0.9
        nx, ny = -gx * k, -gy * k
        nn = np.sqrt(nx * nx + ny * ny + 1)
        ys2, xs2 = np.where(a > 0.5)
        return {"rgb": rgb, "a": a, "off": np.array([x0, y0]), "n": np.dstack([nx / nn, ny / nn]).astype(np.float32),
                "hgt": hgt, "bbox": np.array([xs2.min() + x0, ys2.min() + y0, xs2.max() + x0, ys2.max() + y0])}
    return disk_cache(f"fig_{name}_{tint}", build)


def place(name, shot, t):
    """Source pixels of the figure to frame pixels, before the camera: by its face, a point, or its height."""
    sp = SPEC[shot]
    pic, afile, off, (fx, fy), fr, halo = SUBJECTS[name]
    ax, ay = sp["at"]
    kind = sp.get("frame", "face")
    if kind == "face":
        return affine(sp["r"] / fr, ax * W, ay * H, 0, fx, fy)
    if kind == "point":
        a, b = SPAN[shot]
        u = smooth((t - a) / max(1, b - a))
        p = np.array(sp["pt"], float)
        if "pt2" in sp:
            p = p + (np.array(sp["pt2"], float) - p) * u
        return affine(sp["sc"], ax * W, ay * H, 0, p[0], p[1])
    d = fig_data(name, sp.get("ftint", sp.get("tint", "cool")))
    x0, y0, x1, y1 = d["bbox"]
    return affine(sp["h"] / (y1 - y0), ax * W, ay * H, 0, (x0 + x1) / 2, (y0 + y1) / 2)


# ---------------------------------------------------------------- the light of each shot

def flicker(t, seed=0.0):
    return 0.55 * math.sin(t * 0.9 + seed) + 0.3 * math.sin(t * 2.3 + 1.7 + seed) + 0.15 * math.sin(t * 5.1 + seed)


def light_params(shot, t):
    """The shot's light at time t: key light direction (theta: from where in the frame, 0 the right, 90 the
    foot, 180 the left, -90 the top; phi: how far in front), its strength, the ambient, the rim light, the
    cast shadow, the glow behind, how much he is a silhouette, and its smoke and embers."""
    sp = SPEC[shot]
    a, b = SPAN[shot]
    u = clamp01((t - a) / max(1, b - a))
    T = TINTS.get(sp.get("tint", "cool"), TINTS["cool"])
    col = T["light"]
    P = dict(theta=-60.0, phi=35.0, I=0.6, amb=0.52, rim=0.45, rim_theta=120.0, col=col, rim_col=(0.82, 0.9, 1.0),
             cast=0.0, cast_dist=70.0, glow=0.22, sil=0.0, smoke=0.0, embers=0.0, rev=None, rim_all=False,
             expo=1.0, c=0.7, g=0.25)
    L = sp.get("light", "moon")
    if L == "moon":
        P.update(theta=-120.0, phi=42.0, I=0.62, amb=0.56, rim=0.4, rim_theta=-50.0, cast=0.35, cast_dist=50.0,
                 glow=0.18, smoke=0.25, expo=1.02, c=0.6, g=0.22)
    elif L == "sweep":
        P.update(theta=200.0 - 220.0 * smooth(u), phi=28.0, I=0.85, amb=0.42, rim=0.5, cast=0.6, cast_dist=80.0,
                 glow=0.24, smoke=0.15, expo=1.03, c=0.8, g=0.38)
        P["rim_theta"] = P["theta"] + 180.0
    elif L == "side":
        P.update(theta=-12.0, phi=20.0, I=1.0, amb=0.30, rim=0.75, rim_theta=190.0, rim_col=(0.72, 0.86, 1.0),
                 cast=0.7, cast_dist=95.0, glow=0.16, smoke=0.35, expo=0.98, c=0.9, g=0.5)
    elif L == "candle":
        fl = flicker(t, a * 0.37)
        P.update(theta=128.0, phi=26.0, I=0.82 + 0.16 * fl, amb=0.36, col=(1.0, 0.66, 0.48), rim=0.32,
                 rim_theta=-50.0, cast=0.55, cast_dist=65.0 + 6 * fl, glow=0.2 + 0.05 * fl, smoke=0.3, embers=1.0,
                 expo=0.97 + 0.06 * fl, c=0.8, g=0.42)
    elif L == "back":
        P.update(theta=-90.0, phi=12.0, I=0.36, amb=0.36, rim=1.15, rim_all=True, rim_col=(0.88, 0.94, 1.0),
                 cast=0.0, glow=0.32, smoke=0.25, expo=0.68, c=0.3, g=0.0)
        for bt in BEATS:   # a strobe: on each beat a silhouette for three frames, coming back over three
            if a + 2 < bt <= t < bt + 6:
                P["sil"] = 1.0 if t < bt + 3 else 1.0 - (t - bt - 3) / 3
    elif L == "pulse":
        e = beat_env(t, a)
        P.update(theta=-55.0, phi=34.0, I=0.55 + 0.45 * e, amb=0.42, rim=0.45 + 0.5 * e, rim_theta=125.0, cast=0.5,
                 cast_dist=70.0, glow=0.2 + 0.18 * e, smoke=0.2, expo=0.9 + 0.22 * e, c=0.7, g=0.3)
    elif L == "pass":
        P.update(theta=-30.0, phi=30.0, I=0.85, amb=0.45, rim=0.5, rim_theta=150.0, cast=0.5, cast_dist=80.0,
                 glow=0.2, smoke=0.2, passing=True, expo=1.02, c=0.7, g=0.3)
    elif L == "reveal":
        r0, rl = sp["rev"]
        p = (t - r0) / rl
        P.update(theta=190.0 - 160.0 * smooth(p), phi=26.0, I=0.9, amb=0.44, rim=0.85, rim_theta=-40.0,
                 rim_col=(0.85, 0.92, 1.0), cast=0.6, cast_dist=85.0, glow=0.26, smoke=0.25, rev=p, expo=1.03, c=0.75,
                 g=0.35)
    if not sp.get("calm"):
        P["I"] *= 1 + 0.15 * beat_env(t, a)
        P["expo"] *= 1 + 0.08 * beat_env(t, a)
    return P


def light_fig(F, A, Nn, P, shot, t):
    """The figure under the shot's light: diffuse key light on its shape, ambient, a rim of light on its edges;
    as a silhouette, black but for the rim; in a reveal, a band of light crossing him from the left."""
    nx, ny = Nn[..., 0], Nn[..., 1]
    nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1))
    th, ph = math.radians(P["theta"]), math.radians(P["phi"])
    Lx, Ly, Lz = math.cos(ph) * math.cos(th), math.cos(ph) * math.sin(th), math.sin(ph)
    diff = np.clip(nx * Lx + ny * Ly + nz * Lz, 0, 1)
    # the flat front keeps the figure's own exposure; the edges toward the light brighten, those away darken;
    # a broad falloff across him along the light's direction puts his far side in shade
    shade = P["expo"] * (1 + P["c"] * (diff - Lz))
    if P.get("g", 0) > 0:
        ys, xs = np.nonzero(A[::6, ::6] > 0.5)
        if len(xs):
            X, Y = grid(1)
            cx, cy = xs.mean() * 6, ys.mean() * 6
            R = max(40.0, 0.5 * max(xs.max() - xs.min(), ys.max() - ys.min()) * 6)
            proj = np.clip(((X - cx) * math.cos(th) + (Y - cy) * math.sin(th)) / R, -1, 1)
            shade = shade * (1 + P["g"] * proj)
    col = np.array(P["col"], np.float32)
    col = 0.45 + 0.55 * col / max(1e-3, float(0.2126 * col[0] + 0.7152 * col[1] + 0.0722 * col[2]))
    lit = F * np.clip(shade, 0.12, 1.7)[..., None] * col
    edge = (1 - nz) ** 2
    if P.get("rim_all"):
        dirt = 1.0
    else:
        rt = math.radians(P["rim_theta"])
        dirt = np.clip(nx * math.cos(rt) + ny * math.sin(rt), 0, 1)
    rim = np.clip(P["rim"] * edge * dirt * A, 0, 1)[..., None] * np.array(P["rim_col"], np.float32)
    lit = LK.screen(np.clip(lit, 0, 1), np.clip(rim, 0, 1))
    sil = P.get("sil", 0.0)
    if P.get("rev") is not None:   # the shadow reveal: dark until the band of light crosses him, left to right
        p = P["rev"]
        ys, xs = np.nonzero(A[::6, ::6] > 0.5)
        if len(xs):
            x0, x1 = xs.min() * 6, xs.max() * 6
            X, Y = grid(1)
            proj = ((X - x0) / max(1, x1 - x0)) * 0.85 + (Y / H) * 0.15
            edge_pos = -0.25 + 1.5 * smooth(p)
            sil = np.clip(1 - np.clip((edge_pos - proj) / 0.18 + 0.5, 0, 1), 0, 1)
    if isinstance(sil, np.ndarray) or sil > 0:
        dark = LK.screen(F * 0.03, np.clip(rim * 1.4, 0, 1))
        s = sil[..., None] if isinstance(sil, np.ndarray) else sil
        lit = lit * (1 - s) + dark * s
    if P.get("passing"):   # a shadow passing over him, as if something crossed the light
        a, b = SPAN[shot]
        X, Y = grid(1)
        pos = -0.4 + 1.8 * smooth((t - a) / max(1, b - a))
        band = np.exp(-(((X / W) * 0.8 + (Y / H) * 0.6) - pos) ** 2 / (2 * 0.12 ** 2))
        lit = lit * (1 - 0.6 * band[..., None] * A[..., None])
    return lit


def render_figure(shot, t, name=None, tint=None):
    """The figure in frame: warped by its place and the camera, turned a little in depth."""
    sp = SPEC[shot]
    name = name or sp["sub"]
    d = fig_data(name, tint or sp.get("ftint", sp.get("tint", "cool")))
    ox, oy = d["off"]
    M = cam_matrix(shot, t, 1.0) @ place(name, shot, t) @ affine(1, ox, oy)
    F = warp(d["rgb"], M, flags=cv2.INTER_CUBIC)
    A = np.clip(warp(d["a"], M), 0, 1)
    Nn = warp(d["n"], M)
    orb = camera(shot, t)[5]
    if abs(orb) > 0.5:   # his turn in depth: the nearer parts of him move further than his edges
        Hg = warp(d["hgt"], M)
        X, Y = grid(1)
        mx = (X - orb * (Hg - 0.5)).astype(np.float32)
        F = cv2.remap(F, mx, Y, cv2.INTER_LINEAR)
        A = cv2.remap(A, mx, Y, cv2.INTER_LINEAR)
        Nn = cv2.remap(Nn, mx, Y, cv2.INTER_LINEAR)
    return F, A, Nn


def glow_at(img, A, P, scale=1.0):
    """A soft pool of light behind him, at his centre: a pool, not rays."""
    ys, xs = np.nonzero(A[::8, ::8] > 0.5)
    if not len(xs):
        return img
    cx, cy = xs.mean() * 8, ys.mean() * 8
    X, Y = grid(4)
    g = np.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * (0.36 * W * scale) ** 2)).astype(np.float32)
    g = cv2.resize(g, (W, H))
    return LK.screen(img, np.clip(g * P["glow"], 0, 1)[..., None] * np.array(P["col"], np.float32))


def warp_half(img, dx, dy):
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(img, M, (img.shape[1], img.shape[0]), borderMode=cv2.BORDER_CONSTANT)


def cast_shadow(env, A, P):
    """His shadow on the place behind him, thrown away from the key light, softer the further it falls."""
    if P["cast"] <= 0:
        return env
    th = math.radians(P["theta"])
    dx, dy = -math.cos(th) * P["cast_dist"], -math.sin(th) * P["cast_dist"]
    sm = cv2.resize(A, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    sm = cv2.GaussianBlur(warp_half(sm, dx / 2, dy / 2), (0, 0), 7 + P["cast_dist"] * 0.06)
    return env * (1 - P["cast"] * 0.6 * cv2.resize(sm, (W, H))[..., None])


# ---------------------------------------------------------------- smoke, embers, snow, bokeh

@lru_cache(maxsize=1)
def smoke_field():
    def build():
        rng = np.random.default_rng(5)
        S, acc, amp, tot = 1024, np.zeros((1024, 1024), np.float32), 1.0, 0.0
        for oc in range(5):
            n = 4 * 2 ** oc
            acc += amp * cv2.resize(rng.random((n, n)).astype(np.float32), (S, S), interpolation=cv2.INTER_CUBIC)
            tot += amp
            amp *= 0.55
        acc /= tot
        return {"n": ((acc - acc.min()) / (acc.max() - acc.min())).astype(np.float32)}
    return disk_cache("smoke_v1", build)["n"]


def smoke(img, t, amount, col, front=False):
    """Incense drifting: soft fractal haze, two depths moving at two speeds."""
    if amount <= 0:
        return img
    n = smoke_field()
    ox = int((t * (0.35 if front else 0.2)) % 300)
    oy = int((t * (0.12 if front else 0.08) + (150 if front else 0)) % 300)
    win = n[oy:oy + 700, ox:ox + 700]
    if front:
        win = win[::-1]
    win = cv2.resize(np.ascontiguousarray(win), (W, H), interpolation=cv2.INTER_LINEAR)
    m = np.clip((win - 0.5) * 2.6, 0, 1) ** 1.4 * amount * (0.45 if front else 1.0)
    return LK.screen(img, m[..., None] * np.array(col, np.float32) * 0.55)


class Flakes:
    """Round particles in three depths; the near ones large, fast and out of focus. Never a star."""

    def __init__(self, seed, counts=(220, 90, 26), sizes=(1.3, 2.6, 7.5), ops=(0.7, 0.9, 0.85),
                 blurs=(0.6, 1.0, 3.2), speeds=(0.0022, 0.0045, 0.0095)):
        rng = np.random.default_rng(seed)
        self.layers = []
        for i, n in enumerate(counts):
            self.layers.append(dict(
                x=rng.uniform(-0.1, 1.1, n), y=rng.uniform(-0.1, 1.1, n),
                v=rng.uniform(0.6, 1.2, n) * speeds[i], ph=rng.uniform(0, 6.28, n), sw=rng.uniform(0.002, 0.006, n),
                r=rng.uniform(0.7, 1.3, n) * sizes[i], blur=blurs[i], op=ops[i], depth=(0.4, 0.9, 1.8)[i]))

    def draw(self, f, density=1.0, pan=(0.0, 0.0), speed=1.0, streak=0.0, centre=(0.5, 0.5)):
        acc = np.zeros((H, W), np.float32)
        for L in self.layers:
            n = int(len(L["x"]) * density)
            if n == 0:
                continue
            canvas = np.zeros((H, W), np.float32)
            y = (L["y"][:n] + L["v"][:n] * f * speed) % 1.2 - 0.1 - pan[1] * L["depth"]
            x = (L["x"][:n] + L["sw"][:n] * np.sin(f * 0.04 + L["ph"][:n]) - pan[0] * L["depth"]) % 1.2 - 0.1
            for xi, yi, ri in zip(x, y, L["r"][:n]):
                p = (int(xi * W), int(yi * H))
                if streak > 0:
                    dx, dy = xi - centre[0], yi - centre[1]
                    q = (int((xi + dx * streak * L["depth"]) * W), int((yi + dy * streak * L["depth"]) * H))
                    cv2.line(canvas, p, q, 1.0, max(1, int(ri)), cv2.LINE_AA)
                else:
                    cv2.circle(canvas, p, max(1, int(round(ri))), 1.0, -1, cv2.LINE_AA)
            acc = np.maximum(acc, cv2.GaussianBlur(canvas, (0, 0), L["blur"]) * L["op"])
        return np.clip(acc, 0, 1)


SNOW_FAR = Flakes(3, counts=(340, 0, 0))
SNOW_NEAR = Flakes(5, counts=(0, 170, 42))
SNOW_LIGHT = Flakes(7, counts=(120, 60, 14))
DUST = Flakes(11, counts=(70, 28, 0), ops=(0.55, 0.6, 0), speeds=(0.0012, 0.002, 0))
BOKEH = Flakes(13, counts=(0, 0, 7), sizes=(0, 0, 46), ops=(0, 0, 0.16), blurs=(0, 0, 14), speeds=(0, 0, 0.0016))
EMBERS = Flakes(17, counts=(0, 46, 12), sizes=(0, 2.0, 4.2), ops=(0, 0.9, 0.75), blurs=(0, 0.8, 2.2),
                speeds=(0, 0.0045, 0.0075))


def add_flakes(img, flakes, f, density=1.0, pan=(0, 0), speed=1.0, streak=0.0, colour=(0.94, 0.96, 1.0),
               centre=(0.5, 0.5)):
    a = flakes.draw(f, density, pan, speed, streak, centre)
    return img * (1 - a[..., None]) + np.array(colour, np.float32) * a[..., None]


# ---------------------------------------------------------------- the shots, drawn at a time t

def render_fig_shot(shot, t):
    sp = SPEC[shot]
    P = light_params(shot, t)
    env = render_env(shot, t)
    if sp.get("dark_in"):   # the place comes up out of the dark after the reveal
        a0, a1 = sp["dark_in"]
        env = env * (0.12 + 0.88 * smooth((t - a0) / (a1 - a0)))
    F, A, Nn = render_figure(shot, t)
    env = glow_at(env, A, P)
    env = smoke(env, t, P["smoke"], P["col"])
    if sp.get("cards"):
        env = cards_behind(env, shot, t, sp["cards"])
    env = cast_shadow(env, A, P)
    lit = light_fig(F, A, Nn, P, shot, t)
    out = env * (1 - A[..., None]) + lit * A[..., None]
    out = smoke(out, t, P["smoke"], P["col"], front=True)
    if P["embers"] > 0:
        out = add_flakes(out, EMBERS, int(t), 1.0, (0, 0), speed=-1.0, colour=(1.0, 0.6, 0.38))
    return out, A


@lru_cache(maxsize=4)
def card_data(pic, crop, tint):
    def build():
        img = load(pic)
        x0, y0, x1, y1 = crop
        c = img[y0:y1, x0:x1]
        return {"rgb": grade_subject(c, np.ones(c.shape[:2], np.float32), tint)}
    return disk_cache(f"card_{os.path.splitext(pic)[0]}_{crop[0]}_{crop[1]}_{tint}", build)["rgb"]


def card_quad(shot, t, cw, ch):
    """The card's corners in the frame: turned in depth about its upright axis, then placed and moved."""
    sp = SPEC[shot]
    a, b = SPAN[shot]
    u = smooth((t - a) / max(1, b - a))
    t0, t1 = sp.get("turn", (8, -8))
    ang = math.radians(lerp(t0, t1, u))
    s = sp["w"] * W / max(cw, ch * 0.9)
    f = 2.4 * cw
    M = cam_matrix(shot, t, 1.0)
    ax, ay = sp["at"]
    out = []
    for x, y in ((-cw / 2, -ch / 2), (cw / 2, -ch / 2), (cw / 2, ch / 2), (-cw / 2, ch / 2)):
        X, Z = x * math.cos(ang), x * math.sin(ang)
        k = f / (f + Z)
        p = M @ np.array([ax * W + X * k * s, ay * H + y * k * s, 1.0])
        out.append((p[0], p[1]))
    return np.float32(out), math.degrees(ang)


def render_card_shot(shot, t):
    """A scene floating in the place, turning in depth: the side turned away darker, a sheen of light
    gliding over it, its shadow on the place behind."""
    sp = SPEC[shot]
    P = light_params(shot, t)
    env = render_env(shot, t)
    c = card_data(sp["pic"], tuple(sp["crop"]), sp["tint"])
    ch, cw = c.shape[:2]
    quad, ang = card_quad(shot, t, cw, ch)
    Hm = cv2.getPerspectiveTransform(np.float32([[0, 0], [cw, 0], [cw, ch], [0, ch]]), quad)
    xs = np.linspace(-1, 1, cw, dtype=np.float32)[None, :, None]
    shade = 1 - 0.28 * math.sin(math.radians(ang)) * xs
    a, b = SPAN[shot]
    u = clamp01((t - a) / max(1, b - a))
    yy = np.linspace(0, 1, ch, dtype=np.float32)[:, None, None]
    pos = -0.3 + 1.6 * u
    sheen = np.exp(-(((xs + 1) / 2) * 0.75 + yy * 0.25 - pos) ** 2 / (2 * 0.07 ** 2))
    cc = np.clip(c * shade * (P["amb"] + 0.6 * P["I"]), 0, 1)
    cc = LK.screen(cc, np.clip(sheen * 0.32, 0, 1) * np.array(P["col"], np.float32))
    F = cv2.warpPerspective(cc, Hm, (W, H), flags=cv2.INTER_CUBIC)
    A = np.clip(cv2.warpPerspective(np.ones((ch, cw), np.float32), Hm, (W, H)), 0, 1)
    A = cv2.GaussianBlur(A, (0, 0), 0.8)
    env = glow_at(env, A, P, 1.2)
    env = smoke(env, t, P["smoke"], P["col"])
    P2 = dict(P)
    P2["cast"] = max(P["cast"], 0.5)
    env = cast_shadow(env, A, P2)
    out = env * (1 - A[..., None]) + F * A[..., None]
    out = smoke(out, t, P["smoke"], P["col"], front=True)
    return out, A * 0


def cards_behind(out, shot, t, names):
    """Three of the Oslo icon's scenes floating behind him at three depths, the far ones softer."""
    for i, nm in enumerate(names):
        c = card_data("oslo_zaraysk.jpg", OSLO_SCENES[nm], SPEC[shot]["tint"])
        ch, cw = c.shape[:2]
        depth = (0.5, 0.65, 0.8)[i]
        px, py = ((0.2, 0.28), (0.8, 0.3), (0.5, 0.8))[i]
        s = (0.33 + 0.05 * i) * W / cw
        M = cam_matrix(shot, t, depth) @ affine(s, px * W, py * H, (-6, 5, -3)[i], cw / 2, ch / 2)
        blur = (2.5, 1.6, 0.8)[i]
        fig = cv2.GaussianBlur(warp(c * (0.5 + 0.15 * i), M), (0, 0), blur)
        al = cv2.GaussianBlur(np.clip(warp(np.ones((ch, cw), np.float32), M), 0, 1), (0, 0), blur)
        out = out * (1 - al[..., None]) + fig * al[..., None]
    return out


def render_santa_shot(shot, t):
    """Santa before Kustodiev's Christmas tree market, the market moving through its depth, far snow behind
    him, his light."""
    P = light_params(shot, t)
    env = render_env(shot, t)
    z, px, py, roll, tr, orb = camera(shot, t)
    env = add_flakes(env, SNOW_FAR, int(t), 1.0, (px + tr * 0.4, py))
    F, A, Nn = render_figure(shot, t)
    env = glow_at(env, A, P, 1.1)
    env = cast_shadow(env, A, P)
    lit = light_fig(F, A, Nn, P, shot, t)
    return env * (1 - A[..., None]) + lit * A[..., None], A


def render_two(t):
    """St Nicholas in front, lit; Santa behind him in the snowy market at night, out of focus."""
    shot = "AC"
    P = light_params(shot, t)
    env = render_env(shot, t)
    z, px, py, roll, tr, orb = camera(shot, t)
    s = fig_data("nast", "none")
    sox, soy = s["off"]
    Ms = affine(z * 0.95 * 300 / 350, 0.76 * W + px * 0.5 * W - tr * 0.3 * W, 0.40 * H, roll * 0.5, 740, 390) @ \
        affine(1, sox, soy)
    fs = cv2.GaussianBlur(warp(s["rgb"], Ms), (0, 0), 10) * 0.48
    als = cv2.GaussianBlur(np.clip(warp(s["a"], Ms), 0, 1), (0, 0), 10)
    env = env * (1 - als[..., None]) + fs * als[..., None]
    env = add_flakes(env, SNOW_FAR, int(t), 0.8, (px, py))
    F, A, Nn = render_figure(shot, t)
    env = glow_at(env, A, P)
    env = cast_shadow(env, A, P)
    lit = light_fig(F, A, Nn, P, shot, t)
    out = env * (1 - A[..., None]) + lit * A[..., None]
    return add_flakes(out, SNOW_NEAR, int(t), 0.6, (px, py)), A


def render_end(f):
    """The end: St Nicholas standing on black (the Oslo figure), placed and grown as the reference's figure
    walks toward the camera in three jumps; the light sweeps across him at the first."""
    d = fig_data("oslo", "cool")
    x0b, y0b, x1b, y1b = d["bbox"]
    keys = sorted(int(k) for k in MOTION["end"])
    fk = min(keys, key=lambda k: abs(k - f))
    x0, y0, x1, y1 = MOTION["end"][str(fk)]
    s = ((x1 - x0) * W / 1.3) / 700.0
    jump = max([j for j in (1284, 1288, 1299) if j <= f] or [1284])
    s *= 1 + 0.06 * (1 - ease_out_expo((f - jump) / 8))
    ox, oy = d["off"]
    M = np.array([[s, 0, (x0 + x1) / 2 * W - s * 1600], [0, s, y0 * H - s * y0b], [0, 0, 1.0]]) @ affine(1, ox, oy)
    F = warp(d["rgb"], M, flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    A = np.clip(warp(d["a"], M), 0, 1)
    Nn = warp(d["n"], M)
    P = light_params("END", f)
    lit = light_fig(F, A, Nn, P, "END", f)
    small = cv2.resize(A, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    glow = cv2.resize(cv2.GaussianBlur(small, (0, 0), 13), (W, H)) * (1 - A)
    ground = np.clip(glow * 0.35, 0, 1)[..., None] * np.array([0.7, 0.8, 1.0], np.float32)
    return ground * (1 - A[..., None]) + lit * A[..., None], A


def render_shot(shot, t):
    kind = SPEC[shot]["kind"]
    if kind == "fig":
        if SPEC[shot].get("sub") == "nast":
            return render_santa_shot(shot, t)
        return render_fig_shot(shot, t)
    if kind == "card":
        return render_card_shot(shot, t)
    if kind == "two":
        return render_two(t)
    if kind == "end":
        return render_end(int(round(min(t, 1310))))
    return np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)


def travel(shot, t0, t1):
    if SPEC[shot]["kind"] in ("end", "out"):
        return 0.0
    corners = np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1], [W / 2, H / 2, 1]], float).T
    a, b = cam_matrix(shot, t0), cam_matrix(shot, t1)
    q = np.linalg.inv(b) @ corners
    tr = abs(camera(shot, t1)[4] - camera(shot, t0)[4]) * W
    return float(np.abs((a @ q - corners)[:2]).max()) + tr


def render_mb(shot, f):
    """The shot at frame f with motion blur: one sample for each 7 px its corners travel in the frame
    before, up to five."""
    tr = travel(shot, f - 1, f)
    n = int(min(5, max(1, math.ceil(tr / 7))))
    if n == 1:
        img, A = render_shot(shot, f)
        return img, A, tr
    acc = np.zeros((H, W, 3), np.float32)
    accA = np.zeros((H, W), np.float32)
    for i in range(n):
        img, A = render_shot(shot, f - 1 + (i + 1) / n)
        acc += img
        accA += A
    return acc / n, accA / n, tr


# ---------------------------------------------------------------- effects

def radial_blur(img, strength, centre=(0.5, 0.5), n=8):
    if strength <= 0.002:
        return img
    acc = np.zeros_like(img)
    for i in range(n):
        acc += about(img, 1 + strength * i / (n - 1), centre=centre)
    return acc / n


def dir_blur(img, dx, dy):
    L = int(max(abs(dx), abs(dy)))
    if L < 2:
        return img
    k = np.zeros((2 * L + 1, 2 * L + 1), np.float32)
    cv2.line(k, (L - int(dx / 2), L - int(dy / 2)), (L + int(dx / 2), L + int(dy / 2)), 1.0, 1)
    k /= k.sum()
    return cv2.filter2D(img, -1, k, borderType=cv2.BORDER_REPLICATE)


def rgb_split(img, d, dy=0.0):
    if d < 0.6:
        return img
    out = img.copy()
    out[..., 0] = about(img[..., 0], dx=d, dy=dy)
    out[..., 2] = about(img[..., 2], dx=-d, dy=-dy)
    return out


def glitch(img, f, strength):
    rng = np.random.default_rng(f * 7 + 3)
    out = rgb_split(img, 18 * strength, 3 * strength)
    y = 0
    while y < H:
        h = int(rng.integers(12, 90))
        if rng.random() < 0.5:
            out[y:y + h] = np.roll(out[y:y + h], int(rng.integers(-60, 60) * strength), axis=1)
        y += h
    return out


def beat_split(f):
    d = 0.0
    for b in BEATS:
        if b <= f < b + 12:
            d = max(d, 7 * math.exp(-(f - b) / 3))
    return d


@lru_cache(maxsize=1)
def fir_branch():
    """An out-of-focus fir branch with snow on it, for the intro's wipes: drawn, then blurred."""
    def build():
        rng = np.random.default_rng(21)
        S = 1400
        m = np.zeros((S, S), np.float32)
        pts = [(-100 + i * 16, S + 50 - i * 13 - 30 * math.sin(i * 0.05)) for i in range(110)]
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            cv2.line(m, (int(x0), int(y0)), (int(x1), int(y1)), 1.0, 26, cv2.LINE_AA)
        for i in range(0, len(pts) - 5, 5):
            x0, y0 = pts[i]
            ang = math.atan2(pts[i + 1][1] - y0, pts[i + 1][0] - x0)
            for side in (-1, 1):
                a2 = ang + side * math.radians(rng.uniform(40, 65))
                L = rng.uniform(220, 420)
                tw = [(x0 + j / 20 * L * math.cos(a2), y0 + j / 20 * L * math.sin(a2)) for j in range(21)]
                for (xa, ya), (xb, yb) in zip(tw, tw[1:]):
                    cv2.line(m, (int(xa), int(ya)), (int(xb), int(yb)), 1.0, 9, cv2.LINE_AA)
                for j in range(2, 21):
                    xa, ya = tw[j]
                    for s2 in (-1, 1):
                        a3 = a2 + s2 * math.radians(rng.uniform(50, 75))
                        ln = rng.uniform(40, 75)
                        cv2.line(m, (int(xa), int(ya)), (int(xa + ln * math.cos(a3)), int(ya + ln * math.sin(a3))),
                                 1.0, 5, cv2.LINE_AA)
        snow = np.zeros_like(m)
        for _ in range(420):
            x, y = (int(v) for v in rng.integers(0, S, 2))
            if m[y, x] > 0.5:
                cv2.circle(snow, (x, max(0, y - 8)), int(rng.integers(10, 26)), 1.0, -1, cv2.LINE_AA)
        return {"m": cv2.GaussianBlur(m, (0, 0), 16), "snow": cv2.GaussianBlur(snow * m.clip(0, 1), (0, 0), 12)}
    d = disk_cache("fir_v1", build)
    return d["m"], d["snow"]


def occluder(kind, k):
    """What passes before the camera in a shadow wipe at offset k (-5 to 5) from the cut: its cover and colour."""
    if kind == "pillar":   # an out-of-focus column, dark, a faint light on its leading edge
        X, _ = grid(1)
        pos = (-0.45 + 1.9 * (k + 5) / 10) * W
        half = 0.42 * W
        cover = (LK.smoothstep(pos - half - 0.12 * W, pos - half + 0.04 * W, X) *
                 (1 - LK.smoothstep(pos + half - 0.04 * W, pos + half + 0.12 * W, X)))
        col = np.zeros((H, W, 3), np.float32) + np.array([0.018, 0.018, 0.024], np.float32)
        lip = np.exp(-((X - (pos + half - 0.02 * W)) / (0.025 * W)) ** 2) * 0.22
        col = col + lip[..., None] * np.array([0.8, 0.85, 1.0], np.float32)
        return cover.astype(np.float32), col
    m, snow = fir_branch()
    S = m.shape[0]
    p = (k + 5) / 10
    cx = lerp(-0.9, 1.9, p) * W
    cy = lerp(1.7, -0.7, p) * H
    M = affine(2.0, cx, cy, -25, S / 2, S / 2)
    cover = np.clip(warp(m, M) * 1.6, 0, 1)
    sn = np.clip(warp(snow, M), 0, 1)
    cover = np.maximum(cover, 0.9 * (1 - min(1, abs(k) / 1.5)))   # fully over the frame at the cut itself
    col = np.zeros((H, W, 3), np.float32) + np.array([0.02, 0.035, 0.04], np.float32)
    col = col * (1 - sn[..., None] * 0.8) + np.array([0.8, 0.85, 0.92], np.float32) * sn[..., None] * 0.8
    return cover.astype(np.float32), col


# ---------------------------------------------------------------- transitions

def transition(f):
    for c, kind in TRANS.items():
        k = f - c
        lo, hi = {"reveal": (-12, -1), "pillar": (-5, 5), "branch": (-5, 5), "branch-slow": (-13, 13),
                  "dissolve": (-10, 10)}.get(kind, (-3, 3))
        if lo <= k <= hi:
            return c, kind, k
    return None


def compose_transition(c, kind, k, f):
    prev, nxt = neighbours(c)
    if kind == "reveal":   # into Santa's eyes as the drop comes, gently, a little snow drawn past
        q = ease_in((k + 13) / 13)
        img, A, _ = render_mb(prev, f)
        cen = SPEC[prev]["at"]
        img = radial_blur(about(img, 1 + 0.16 * q, centre=cen), 0.08 * q, cen)
        img = add_flakes(img, SNOW_NEAR, f, streak=0.3 * q, centre=cen)
        return img, A * 0
    if kind == "dissolve":   # slow: the one shot melting into the next over a third of a second
        w = smooth((k + 10) / 20)
        a_img, a_A, _ = render_mb(prev, f)
        b_img, b_A, _ = render_mb(nxt, f)
        return a_img * (1 - w) + b_img * w, a_A * (1 - w) + b_A * w
    if kind == "branch-slow":   # a snowy fir branch drifting slowly across close to the camera
        img, A, _ = render_mb(prev if k < 0 else nxt, f)
        cover, col = occluder("branch", k * 5 / 13)
        return img * (1 - cover[..., None]) + col * cover[..., None], A * (1 - cover)
    if kind in ("pillar", "branch"):
        img, A, _ = render_mb(prev if k < 0 else nxt, f)
        cover, col = occluder(kind, k)
        return img * (1 - cover[..., None]) + col * cover[..., None], A * (1 - cover)
    if k < 0:
        q = ease_in((k + 4) / 4)
        img, A, _ = render_mb(prev, f)
    else:
        q = 1 - ease_out((k + 1) / 4)
        img, A, _ = render_mb(nxt, f)
    if kind == "zoom":
        c0 = SPEC.get(prev if k < 0 else nxt, {}).get("at", (0.5, 0.5))
        img = radial_blur(about(img, 1 + 0.55 * q, centre=c0), 0.28 * q, c0)
    elif kind.startswith("whip"):
        d = {"whip-l": (-1, 0), "whip-r": (1, 0), "whip-u": (0, -1), "whip-d": (0, 1)}[kind]
        off = 0.6 * q * (1 if k < 0 else -1)
        img = about(img, dx=d[0] * off * W, dy=d[1] * off * H)
        img = dir_blur(img, d[0] * 140 * q, d[1] * 140 * q)
    elif kind == "glitch":
        if -2 <= k <= 1:
            img = glitch(img, f, 1.0 if k in (-1, 0) else 0.55)
    elif kind == "dip":
        if k < 0:
            img = radial_blur(about(img, 1 + 0.4 * q, centre=(0.33, 0.44)), 0.2 * q, (0.33, 0.44)) * (1 - 0.95 * q)
    return img, A


# ---------------------------------------------------------------- the overlays and the finish

def light_leak(img, f, warm, boost=0.0):
    cols = ((1.0, 0.45, 0.38), (0.62, 0.52, 0.86)) if warm else ((0.42, 0.68, 1.0), (0.56, 0.58, 0.95))
    yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
    acc = np.zeros((H // 4, W // 4, 3), np.float32)
    for i, col in enumerate(cols):
        cx = (0.12 + 0.76 * (0.5 + 0.5 * math.sin(f * 0.011 + i * 2.4))) * W / 4
        cy = (0.1 + 0.8 * (0.5 + 0.5 * math.sin(f * 0.008 + i * 1.3))) * H / 4
        r = 0.42 * W / 4
        acc += np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * r * r))[..., None] * np.array(col, np.float32)
    acc = cv2.resize(acc, (W, H), interpolation=cv2.INTER_LINEAR)
    return LK.screen(img, np.clip(acc * (0.09 + boost), 0, 1))


def film_dust(img, f):
    rng = np.random.default_rng(f // 2 * 31 + 5)
    m = np.zeros((H, W), np.float32)
    for _ in range(14):
        cv2.circle(m, (int(rng.uniform(0, W)), int(rng.uniform(0, H))), int(rng.integers(1, 3)), 1.0, -1, cv2.LINE_AA)
    if rng.random() < 0.25:
        x0, y0 = rng.uniform(0, W), rng.uniform(0, H)
        pts = np.array([[x0 + 30 * math.sin(i * 0.5), y0 + i * 6] for i in range(12)], np.int32)
        cv2.polylines(m, [pts], False, 1.0, 1, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), 0.7) * 0.22
    return img * (1 - m[..., None]) + 0.92 * m[..., None]


_VIG = {}


def finish(img, f):
    if "v" not in _VIG:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.hypot(xx / W - 0.5, yy / H - 0.5) / 0.7071
        _VIG["v"] = (1 - 0.36 * LK.smoothstep(0.42, 1.0, r))[..., None]
    img = img * _VIG["v"]
    L = LK.lum(img)
    hl = img * LK.smoothstep(0.62, 0.98, L)[..., None]
    small = cv2.resize(hl, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    bloom = cv2.resize(cv2.GaussianBlur(small, (0, 0), 6) * 0.24 + cv2.GaussianBlur(small, (0, 0), 18) * 0.14, (W, H))
    img = LK.screen(np.clip(img, 0, 1), np.clip(bloom, 0, 1))
    rng = np.random.default_rng(f)
    img = img + rng.normal(0, 0.007, img.shape[:2])[..., None].astype(np.float32)
    return np.clip(img, 0, 1)


# ---------------------------------------------------------------- the reference's own, on its frames

def flash_alpha(f):
    for fl in MOTION["flash"]:
        if fl["from"] <= f <= fl["to"]:
            return fl["alpha"][f - fl["from"]]
    return 0.0


def invert(img, f):
    v = MOTION["invert"].get(str(f))
    if not v:
        return img
    o = 1 - img
    L = LK.lum(o)
    o = (o - L.mean()) * (v["std"] / max(L.std(), 1e-4)) + v["mean"]
    return np.clip(o, 0, 1)


def streak(img, f):
    t = MOTION["streak"].get(str(f))
    if t is None:
        return img
    sharp = np.median([MOTION["streak"][str(k)] for k in (1124, 1125, 1126, 1153, 1154, 1155)])
    rel = t / sharp
    if rel >= 0.92:
        return img
    return dir_blur(img, 0, int(220 * (1 - rel)))


def burst(img, f):
    b = MOTION["burst"].get(str(f))
    if not b:
        return img
    x, y, s = b
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d2 = (xx - x * W) ** 2 + (yy - y * H) ** 2
    core, halo = max(0.03, 0.70 * s) * W, max(0.06, 1.40 * s) * W
    g = 0.30 * np.exp(-d2 / (2 * core * core)) + 0.32 * np.exp(-d2 / (2 * halo * halo))
    return LK.screen(img, np.clip(g, 0, 1)[..., None] * np.ones(3, np.float32))


# ---------------------------------------------------------------- the words, drawn

_FONTS = {}


def font(name, px):
    key = (name, px)
    if key not in _FONTS:
        _FONTS[key] = ImageFont.truetype(os.path.join(FONTS, name), px)
    return _FONTS[key]


def cap_metrics():
    if "cap" not in _FONTS:
        fnt = font("Tinos-Italic.ttf", 80)
        capb = fnt.getbbox("I")
        px = int(round(80 * CAP_CAP / (capb[3] - capb[1])))
        fnt = font("Tinos-Italic.ttf", px)
        _FONTS["cap"] = (px, (CAP_SPAN[1] - CAP_SPAN[0]) / fnt.getlength(CAP_FULL))
    return _FONTS["cap"]


def caption_layer(text):
    """The words on their dark box, as (rgb, alpha, box) for the whole frame."""
    px, sx = cap_metrics()
    fnt = font("Tinos-Italic.ttf", px)
    full_w = int(math.ceil(fnt.getlength(text))) + 20
    asc = fnt.getmetrics()[0]
    tile = Image.new("RGBA", (full_w, px * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    x = 10
    parts = text.split(" ")
    for i, word in enumerate(parts):
        col = CAP_RED if word == "I" else CAP_INK
        d.text((x, 0), word, font=fnt, fill=col + (255,))
        x += fnt.getlength(word + (" " if i < len(parts) - 1 else ""))
    tw = int(round(full_w * sx))
    tile = tile.resize((tw, px * 2), Image.LANCZOS)
    arr = np.asarray(tile).astype(np.float32) / 255
    rgb, al = arr[..., :3], arr[..., 3:]
    ink = np.zeros((H, W, 3), np.float32)
    ina = np.zeros((H, W, 1), np.float32)
    x0 = int(round((CAP_SPAN[0] + CAP_SPAN[1]) / 2 - tw / 2))
    y0 = CAP_BASE - asc
    xs0, xs1 = max(0, x0), min(W, x0 + tw)
    ys0, ys1 = max(0, y0), min(H, y0 + px * 2)
    ink[ys0:ys1, xs0:xs1] = rgb[ys0 - y0:ys1 - y0, xs0 - x0:xs1 - x0]
    ina[ys0:ys1, xs0:xs1] = al[ys0 - y0:ys1 - y0, xs0 - x0:xs1 - x0]
    cols = np.where(ina[ys0:ys1].max(axis=(0, 2)) > 0.1)[0]
    box = np.zeros((H, W, 1), np.float32)
    if len(cols):
        bx0, bx1 = max(0, cols.min() - 10), min(W, cols.max() + 11)
        box[CAP_BOX[0]:CAP_BOX[1], bx0:bx1] = 0.80   # the reference's box is about 0.7 black; 0.8 keeps every word at 4.5 to 1
    return ink, ina, box


def caption_at(f):
    cur = None
    for a, t in CAPTIONS:
        if f >= a:
            cur = t
    return cur


def draw_caption(img, f):
    text = caption_at(f)
    if not text:
        return img
    ink, ina, box = caption_layer(text)
    if f in CAPTION_SMEAR:
        k = np.ones((15, 1), np.float32) / 15
        ink = cv2.filter2D(ink, -1, k)
        ina = cv2.filter2D(ina[..., 0], -1, k)[..., None]
    img = img * (1 - box)
    return img * (1 - ina) + ink * ina


def draw_subtitle(img, f):
    if not (SUB_FRAMES[0] <= f <= SUB_FRAMES[1]):
        return img
    fnt0 = font("RobotoCondensed-Bold.ttf", 80)
    cb = fnt0.getbbox("I")
    px = int(round(80 * SUB_CAP / (cb[3] - cb[1])))
    fnt = font("RobotoCondensed-Bold.ttf", px)
    w0 = int(math.ceil(fnt.getlength(SUBTITLE))) + 8
    tile = Image.new("L", (w0, px * 2), 0)
    ImageDraw.Draw(tile).text((4, 0), SUBTITLE, font=fnt, fill=255)
    tw = int(round(w0 * SUB_SX))
    tile = tile.resize((tw, px * 2), Image.LANCZOS)
    al = np.zeros((H, W), np.float32)
    x0 = int(round(541 - tw / 2))
    y0 = SUB_BASE - fnt.getmetrics()[0]
    al[y0:y0 + px * 2, x0:x0 + tw] = np.asarray(tile).astype(np.float32) / 255
    back = cv2.GaussianBlur(cv2.dilate(al, np.ones((9, 9), np.uint8)), (0, 0), 4.5)
    img = img * (1 - np.clip(back * 2.6, 0, 0.95)[..., None])   # holds 4.5 to 1 where the words cross his lit robe
    glow = cv2.GaussianBlur(al, (0, 0), 3.0) * 0.85
    img = LK.screen(img, np.clip(glow, 0, 1)[..., None] * 0.55)
    return img * (1 - al[..., None]) + 0.94 * al[..., None]


# ---------------------------------------------------------------- the frame

SILHOUETTE_IN_WHITE = {"A": (436, 446), "D": (522, 525)}   # his black shape rises inside the white: from, full


def frame(f):
    shot = shot_at(f)
    tr = transition(f)
    boost = 0.0
    if tr:
        c, kind, k = tr
        img, A = compose_transition(c, kind, k, f)
        boost = 0.2 * (1 - abs(k) / 6) if f >= CRAZY_FROM else 0.0
        speed = 1.0
    elif shot == "OUT":
        img, A, speed = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32), 0.0
    else:
        img, A, speed = render_mb(shot, f)
    if shot != "OUT":
        sp = SPEC[shot]
        if sp.get("sub") == "nast":     # Santa's near snow, streaking when the camera rushes
            z, px, py, roll, trk, orb = camera(shot, f)
            img = add_flakes(img, SNOW_NEAR, f, 1.0, (px + trk, py) if not tr else (0, 0),
                             streak=clamp01((speed - 30) / 150.0) * 0.5, centre=sp["at"])
        elif shot != "END":
            img = add_flakes(img, DUST, f, 0.8, camera(shot, f)[1:3] if not tr else (0, 0), speed=0.5)
            img = add_flakes(img, SNOW_LIGHT, f, 0.3, (0, 0), speed=0.5)
            if shot == "H":
                img = burst(img, f)
            if shot in ("X", "Y"):
                img = streak(img, f)
        img = add_flakes(img, BOKEH, f, 1.0, (0, 0), colour=(0.85, 0.9, 1.0))
        warm = sp.get("tint") in ("warm", "violet")
        img = light_leak(img, f, warm, boost)
        img = film_dust(img, f)
        img = finish(img, f)
        if f >= CRAZY_FROM:
            img = rgb_split(img, beat_split(f))
    if shot == "I1" and f < 30:         # the film opens slowly out of black
        img = img * smooth(f / 30)
    img = draw_caption(img, f)
    img = draw_subtitle(img, f)
    img = invert(img, f)
    fa = flash_alpha(f)
    if fa > 0:
        img = img * (1 - fa) + fa
        if shot in SILHOUETTE_IN_WHITE:   # the shadow reveal: his black shape inside the white
            s0, s1 = SILHOUETTE_IN_WHITE[shot]
            k = smooth((f - s0) / max(1, s1 - s0))
            img = img * (1 - 0.94 * k * A[..., None])
    return np.clip(img, 0, 1)


def to_u8(img):
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


def render_one(f):
    return f, to_u8(frame(f))


def warm():
    """Build every place, figure and card once, before the frames are shared out."""
    smoke_field()
    fir_branch()
    seen = set()
    for n in ORDER + ["END"]:
        sp = SPEC.get(n, {})
        if "env" in sp and (sp["env"], sp["tint"]) not in seen:
            env_data(sp["env"], sp["tint"])
            seen.add((sp["env"], sp["tint"]))
        if sp.get("kind") in ("fig", "two"):
            fig_data(sp["sub"], sp.get("ftint", sp.get("tint", "cool")))
        if sp.get("kind") == "card":
            card_data(sp["pic"], tuple(sp["crop"]), sp["tint"])
        for c in sp.get("cards", []):
            card_data("oslo_zaraysk.jpg", OSLO_SCENES[c], sp["tint"])
    fig_data("nast", "none")
    fig_data("oslo", "cool")
    env_data.cache_clear()
    fig_data.cache_clear()
    card_data.cache_clear()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", default="")
    ap.add_argument("--out", default=os.path.join(ROOT, "stills"))
    ap.add_argument("--video", default="")
    ap.add_argument("--jobs", type=int, default=4)
    args = ap.parse_args()
    warm()
    if args.stills:
        os.makedirs(args.out, exist_ok=True)
        fs = [int(x) for x in args.stills.split(",")]
        with ProcessPoolExecutor(args.jobs) as ex:
            for f, u8 in ex.map(render_one, fs):
                cv2.imwrite(os.path.join(args.out, f"f{f:04d}.png"), cv2.cvtColor(u8, cv2.COLOR_RGB2BGR))
                print("still", f, flush=True)
    if args.video:
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                              "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
                              "-crf", "16", "-pix_fmt", "yuv420p", args.video], stdin=subprocess.PIPE)
        with ProcessPoolExecutor(args.jobs) as ex:
            for f, u8 in ex.map(render_one, range(N), chunksize=4):
                p.stdin.write(u8.tobytes())
                if f % 60 == 0:
                    print("frame", f, flush=True)
        p.stdin.close()
        p.wait()


if __name__ == "__main__":
    main()
