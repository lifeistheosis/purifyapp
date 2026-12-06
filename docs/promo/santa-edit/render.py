"""Purify: the Santa edit, third version. Santa in the snow says it is not who he is; then St Nicholas.

His notes on the second version (2026-12-06): "getting better but still a lot of issues with the edit
itself. movement is too static. there isn't motion effects. there isn't good transitions. images are
cropped are bugged in certain frames. there should be more overlay effects. and saint Nicholas should be
revealed AFTER the "that's not who I am" line is finished".

So: the whole line plays over Santa, in five cuts on the beat, closer each time; St Nicholas is revealed on
the drop, out of the white. Every shot punches in on its cut (fast, with a turn), drifts, and is hit on
every beat (a push, a shake, a split of its colours); fast moves carry real motion blur. Every cut is a
transition: a zoom through, a whip, a spin, a glitch, a white flash or a negative (the reference's, on
its frames). Over it all: light leaks, soft bokeh, snow or dust in depth, film dust and grain. The
figures are cut from their icons and stand before their own blurred ground; no figure is enlarged past
about twice its source, no edge of a picture is ever seen, and a figure cut by its picture's edge fades.

  python fetch.py && python cutouts.py
  python render.py --stills 120,300,...  --out DIR
  python render.py --video OUT.mp4            silent master (sound is muxed after)
  Everything it reads and writes is under .promo/santa-edit/ (SANTA_WORK moves it).
"""
import argparse, json, math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor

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
CACHE = os.path.join(ROOT, "cache-v3-1")
MOTION = json.load(open(os.path.join(HERE, "motion_ref.json")))
GRADE = json.load(open(os.path.join(HERE, "grade_ref.json")))
BEATS = [t * 60 for t in json.load(open(os.path.join(HERE, "beats.json")))["beats_s"]]
HALF = [(a + b) / 2 for a, b in zip(BEATS, BEATS[1:])]

W = H = 1080
FPS = 60
N = 1387

# ---------------------------------------------------------------- the timeline
# The intro, Santa, in five cuts on the beat; then the reference's own cuts from the drop.
INTRO = [("S1", 0, 94), ("S2", 95, 187), ("S3", 188, 280), ("S4", 281, 370), ("S5", 371, 434)]
TIMELINE = INTRO + [(s["name"], s["from"], s["to"]) for s in MOTION["shots"]
                    if s["name"] not in ("intro_santa", "intro_nicholas")]
SPAN = {n: (a, b) for n, a, b in TIMELINE}
ORDER = [n for n, _, _ in TIMELINE]
# the transition into each shot, at its first frame (the reference's white flashes and negatives are kept
# on their own frames as well)
TRANS = {95: "zoom", 188: "whip-l", 281: "spin", 371: "zoom",
         435: "reveal", 481: "zoom", 508: "whip-l", 523: "flash", 554: "spin", 570: "whip-u", 575: "zoom",
         627: "glitch", 679: "flash", 693: "zoom", 719: "flash", 763: "glitch", 823: "whip-r", 850: "zoom",
         869: "flash", 913: "spin", 931: "whip-d", 937: "zoom", 959: "flash", 983: "zoom", 1004: "flash",
         1028: "whip-l", 1044: "glitch", 1074: "zoom", 1101: "whip-u", 1121: "spin", 1147: "whip-d",
         1169: "zoom", 1194: "whip-r", 1221: "glitch", 1240: "zoom", 1266: "whip-l", 1284: "dip"}

# ---------------------------------------------------------------- the figures, cut from their icons
# name: (picture, alpha file, the alpha's offset in the picture, face centre, face radius, halo or None)
SUBJECTS = {
    "nast": ("nast_1881.jpg", "cutout_nast_alpha.png", (0, 0), (740, 390), 175, None),
    "sinai13": ("wikiart_868807.jpg", "cut_sinai13.png", (0, 0), (440, 385), 150, None),
    "novg": ("wikiart_868823.jpg", "cut_novg.png", (0, 0), (600, 640), 150, None),
    "sinai11": ("wikiart_868812.jpg", "cut_sinai11.png", (0, 0), (305, 300), 72, None),
    "owczary": ("sanok_owczary.jpg", "cut_owczary.png", (0, 0), (900, 350), 85, None),
    "rusmuseum": ("rusmuseum_14c.jpg", "cut_rusmuseum.png", (0, 0), (585, 455), 55, None),
    "zaraysk": ("zaraysk_1513.jpg", "cut_zaraysk.png", (0, 0), (622, 528), 45, None),
    "khol": ("kholmogorets_1685.jpg", "cut_khol.png", (0, 0), (1000, 705), 50, None),
    "oslo": ("oslo_zaraysk.jpg", "cutout_oslo_alpha.png", (780, 780), (1610, 1090), 105, (1600, 1062, 212)),
}
OSLO_SCENES = {
    "nativity": (100, 243, 571, 843), "sword": (2614, 2043, 3086, 2629), "storm": (100, 3243, 571, 3843),
    "tree": (100, 1443, 586, 2043), "bishop": (2614, 851, 3086, 1443), "relics": (2614, 3243, 3086, 3843),
}

# ---------------------------------------------------------------- the shots
# kind santa: Santa in the market (r: his face's radius in px, at: where it is). kind layer: a figure over
# its icon's ground, by its face (r) or whole (h px tall). kind card: a picture floating over its own blur.
# The camera: zin, the scale it punches in from, settling over `entry` frames (expo); rin, the turn it
# settles from; drift, the scale it reaches by its end; pan, how far it travels; every beat a hit.
SPEC = {
    "S1": dict(kind="santa", r=92, at=(0.56, 0.44), zin=1.35, entry=34, drift=1.06, pan=(-0.02, 0)),
    "S2": dict(kind="santa", r=140, at=(0.58, 0.40), zin=1.3, rin=-4, drift=1.08, pan=(0.015, 0)),
    "S3": dict(kind="santa", r=215, at=(0.52, 0.42), zin=0.8, rin=3, drift=1.07, pan=(0, -0.01)),
    "S4": dict(kind="santa", r=170, at=(0.42, 0.40), zin=1.3, rin=-6, roll=-3, drift=1.08, pan=(0.02, 0)),
    "S5": dict(kind="santa", r=250, at=(0.5, 0.43), zin=1.25, rin=4, drift=1.75, drift_in=True, pan=(0, 0)),
    "A": dict(kind="layer", sub="sinai13", frame="face", r=200, at=(0.5, 0.42), zin=1.9, entry=18, rin=-8,
              drift=1.08, pan=(0, 0)),
    "B": dict(kind="layer", sub="novg", frame="face", r=190, at=(0.5, 0.38), zin=1.35, rin=5, drift=1.08, pan=(0.02, 0)),
    "C": dict(kind="layer", sub="sinai11", frame="face", r=120, at=(0.5, 0.40), zin=0.8, rin=-4, drift=1.06, pan=(0, 0)),
    "D": dict(kind="layer", sub="oslo", frame="full", h=1000, at=(0.5, 0.53), zin=1.3, rin=4, drift=1.08, pan=(0, 0.01)),
    "E": dict(kind="layer", sub="owczary", frame="full", h=1000, at=(0.5, 0.52), zin=1.3, rin=-6, drift=1.06, pan=(0, 0)),
    "F": dict(kind="layer", sub="khol", frame="full", h=960, at=(0.5, 0.52), zin=1.25, rin=5, drift=1.03, pan=(0, 0)),
    "G": dict(kind="layer", sub="zaraysk", frame="full", h=940, at=(0.5, 0.53), zin=0.8, rin=-5, drift=1.12, pan=(-0.03, 0)),
    "H": dict(kind="card", pic="executioner.jpg", crop=(0, 0, 1920, 1846), rot=-2.0, w=0.92, at=(0.5, 0.5), zin=1.3,
              rin=4, drift=1.12, pan=(0.02, -0.02)),
    "I": dict(kind="card", pic="storm_16c.jpg", crop=(130, 150, 1150, 1250), rot=1.5, w=0.9, at=(0.5, 0.5), zin=1.3,
              rin=-5, drift=1.08, pan=(0, 0)),
    "J": dict(kind="layer", sub="owczary", frame="face", r=150, at=(0.5, 0.36), zin=1.3, rin=5, drift=1.07, pan=(0.01, 0)),
    "K": dict(kind="layer", sub="novg", frame="face", r=140, at=(0.5, 0.17), zin=1.25, rin=-4, drift=1.1, pan=(-0.02, -0.02)),
    "K2": dict(kind="layer", sub="sinai13", frame="face", r=260, at=(0.5, 0.47), zin=0.8, rin=4, drift=1.08, pan=(0, 0)),
    "L": dict(kind="card", pic="storm_16c.jpg", crop=(380, 300, 980, 900), rot=-1.5, w=1.02, at=(0.5, 0.5), zin=1.3,
              rin=5, drift=1.1, pan=(-0.03, 0)),
    "M": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(1050, 1350, 2050, 2600), rot=2.0, w=1.0, at=(0.5, 0.5),
              zin=1.3, rin=-5, drift=1.08, pan=(0, 0.02)),
    "N": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(150, 300, 2700, 2950), rot=-1.0, w=1.0, at=(0.5, 0.5),
              zin=0.85, drift=1.5, pan=(0.03, 0.02)),
    "O": dict(kind="layer", sub="khol", frame="full", h=1020, at=(0.5, 0.54), zin=1.3, rin=5, drift=1.08, pan=(0, 0)),
    "P": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(600, 2200, 1300, 2900), rot=1.0, w=1.0, at=(0.5, 0.5),
              zin=1.2, drift=1.1, pan=(0.05, 0)),
    "Q": dict(kind="layer", sub="owczary", frame="face", r=160, at=(0.5, 0.36), zin=0.8, rin=-5, drift=1.07, pan=(0, 0)),
    "R": dict(kind="collage", sub="oslo", frame="full", h=980, at=(0.5, 0.53), zin=1.3, rin=4, drift=1.08, pan=(0, 0),
              cards=["nativity", "sword", "storm"]),
    "R2": dict(kind="layer", sub="oslo", frame="face", r=150, at=(0.5, 0.38), zin=1.3, rin=-5, drift=1.07, pan=(0, 0)),
    "S": dict(kind="layer", sub="zaraysk", frame="full", h=980, at=(0.5, 0.53), zin=0.82, rin=4, drift=1.1, pan=(0.01, 0)),
    "T": dict(kind="layer", sub="rusmuseum", frame="full", h=1000, at=(0.5, 0.52), zin=1.3, rin=-5, drift=1.06, pan=(0, 0)),
    "U": dict(kind="card", pic="executioner.jpg", crop=(1150, 0, 1920, 1100), rot=-2.0, w=1.0, at=(0.5, 0.5), zin=1.3,
              rin=5, drift=1.1, pan=(-0.03, 0.02)),
    "V": dict(kind="layer", sub="novg", frame="face", r=280, at=(0.5, 0.52), zin=0.82, rin=-4, drift=1.08, pan=(-0.02, 0)),
    "W": dict(kind="layer", sub="novg", frame="face", r=170, at=(0.5, 0.36), zin=1.3, rin=5, drift=1.06, pan=(0, 0)),
    "X": dict(kind="collage", sub="oslo", frame="face", r=135, at=(0.5, 0.36), zin=1.3, rin=-5, drift=1.07, pan=(0, 0.02),
              cards=["bishop", "tree", "relics"]),
    "Y": dict(kind="card", pic="oslo_zaraysk.jpg", crop=(600, 857, 1157, 1428), rot=1.5, w=0.82, at=(0.5, 0.5), zin=1.3,
              rin=4, drift=1.08, pan=(0, 0)),
    "Z": dict(kind="layer", sub="oslo", frame="full", h=1000, at=(0.5, 0.53), zin=0.82, rin=-4, drift=1.08, pan=(0, 0)),
    "Z2": dict(kind="layer", sub="oslo", frame="face", r=150, at=(0.5, 0.37), zin=1.3, rin=5, drift=1.07, pan=(0, 0)),
    "AA": dict(kind="layer", sub="oslo", frame="face", r=85, at=(0.66, 0.28), zin=1.3, rin=-5, drift=1.08, pan=(0.02, 0)),
    "AB": dict(kind="layer", sub="sinai13", frame="face", r=230, at=(0.45, 0.44), zin=1.35, rin=6, drift=1.07, pan=(0, 0)),
    "AC": dict(kind="two", at=(0.33, 0.44), zin=1.3, rin=-4, drift=1.06, pan=(-0.02, 0)),
    "END": dict(kind="end"),
    "OUT": dict(kind="out"),
}
WARM = {"Z", "Z2", "AA", "AB", "AC"}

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
    """The shots either side of the cut at frame c."""
    nxt = shot_at(c)
    prev = shot_at(c - 1)
    return prev, nxt


def tint_of(shot):
    """The shot's colour, from the reference shot it stands in for: its mean a* and b*."""
    key = shot if shot in GRADE else ("intro_santa" if shot.startswith("S") and len(shot) == 2 else "A")
    g = GRADE.get(key) or GRADE["A"]
    return float(g["a"][0]), float(g["b"][0])


def warp(img, M, flags=cv2.INTER_LINEAR, border=cv2.BORDER_CONSTANT):
    return cv2.warpAffine(img, M[:2], (W, H), flags=flags, borderMode=border)


def affine(scale, tx, ty, rot=0.0, cx=0.0, cy=0.0):
    """Scale and turn about (cx, cy) of the source, then put that point at (tx, ty)."""
    c, s = math.cos(math.radians(rot)) * scale, math.sin(math.radians(rot)) * scale
    return np.array([[c, -s, tx - c * cx + s * cy], [s, c, ty - s * cx - c * cy], [0, 0, 1.0]])


def about(img, scale=1.0, rot=0.0, dx=0.0, dy=0.0, centre=(0.5, 0.5), border=cv2.BORDER_REPLICATE):
    cx, cy = centre[0] * W, centre[1] * H
    return warp(img, affine(scale, cx + dx, cy + dy, rot, cx, cy), border=border)


# ---------------------------------------------------------------- the camera: punches, drift, beat hits

def hit(t, a, beats, amp, decay):
    return sum(amp * math.exp(-(t - b) / decay) for b in beats if a + 2 < b <= t)


def shake(t, a):
    """A shake on every beat: in at once, gone over a quarter of a second."""
    sx = sy = sr = 0.0
    for i, b in enumerate(BEATS):
        if a + 2 < b <= t:
            k = t - b
            env = math.exp(-k / 4.5)
            sx += 0.011 * env * math.sin(2 * math.pi * k / 6 + i * 1.7)
            sy += 0.008 * env * math.sin(2 * math.pi * k / 5 + i * 2.3)
            sr += 0.9 * env * math.sin(2 * math.pi * k / 7 + i * 0.9)
    return sx, sy, sr


def camera(shot, t):
    """Scale, pan (frame widths) and roll of the shot's subject at time t (frames, fractional)."""
    a, b = SPAN[shot]
    sp = SPEC[shot]
    u = clamp01((t - a) / max(1, b - a))
    e = ease_out_expo((t - a) / sp.get("entry", 9))
    zin = sp.get("zin", 1.3)
    du = ease_in(u) if sp.get("drift_in") else smooth(u)
    z = (zin + (1 - zin) * e) * (1 + (sp.get("drift", 1.08) - 1) * du)
    z *= 1 + hit(t, a, BEATS, 0.055, 4.0) + hit(t, a, HALF, 0.02, 3.0)
    roll = sp.get("rin", 0.0) * (1 - e) + sp.get("roll", 0.0)
    px, py = sp.get("pan", (0, 0))
    sx, sy, sr = shake(t, a)
    return z, px * smooth(u) + sx, py * smooth(u) + sy, roll + sr


def cam_matrix(shot, t, depth=1.0):
    """The camera for a layer at this depth (1 the figure, under 1 the ground, over 1 the air)."""
    z, px, py, r = camera(shot, t)
    z = 1 + (z - 1) * depth
    ax, ay = SPEC.get(shot, {}).get("at", (0.5, 0.5))
    return affine(z, ax * W + px * depth * W, ay * H + py * depth * H, r * depth, ax * W, ay * H)


# ---------------------------------------------------------------- the grade: the figure lit, its ground dark

def grade_subject(rgb, alpha, shot, face=None):
    """The figure made clear: its face lifted to a readable level (or its middle tones), local contrast,
    the gold of halos and grounds tempered (no gold), its colour cooled or warmed with the shot."""
    lab = cv2.cvtColor(np.clip(rgb, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    L = lab[..., 0]
    m = alpha > 0.5
    target = 52.0
    if face is not None:
        fx, fy, fr = face
        yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]
        fm = (np.hypot(xx - fx, yy - fy) < 0.7 * fr) & m
        if fm.sum() > 50:
            m, target = fm, 47.0
    med = float(np.median(L[m])) if m.any() else 50.0
    g = math.log(target / 100) / math.log(max(5.0, min(95.0, med)) / 100)
    g = max(0.55, min(1.6, g))
    L = 100 * np.clip(L / 100, 0, 1) ** g
    u8 = np.clip(L * 2.55, 0, 255).astype(np.uint8)
    cl = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8)).apply(u8).astype(np.float32) / 2.55
    L = 0.5 * L + 0.5 * cl
    a, bb = lab[..., 1], lab[..., 2]
    C = np.hypot(a, bb)
    hue = np.degrees(np.arctan2(bb, a))
    gold = LK.smoothstep(18, 35, C) * (1 - LK.smoothstep(18, 38, np.abs(hue - 80)))
    k = 0.88 * (1 - 0.5 * gold)
    ta, tb = tint_of(shot)
    a = a * k + 0.35 * ta
    bb = bb * k + 0.35 * tb - 3.0 * (1 - LK.smoothstep(20, 60, L))
    out = cv2.cvtColor(np.dstack([L, a, bb]).astype(np.float32), cv2.COLOR_LAB2RGB)
    bl = cv2.GaussianBlur(out, (0, 0), 1.2)
    return np.clip(out + 0.4 * (out - bl), 0, 1)


def grade_ground(rgb, shot, dark=0.42, sat=0.16):
    """The ground: dark, cool or warm with the shot, little colour of its own."""
    lab = cv2.cvtColor(np.clip(rgb, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    ta, tb = tint_of(shot)
    lab[..., 0] = 100 * (np.clip(lab[..., 0] / 100, 0, 1) ** 1.25) * dark
    lab[..., 1] = lab[..., 1] * sat + 1.6 * ta
    lab[..., 2] = lab[..., 2] * sat + 1.6 * tb - 4
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)


def cache(name, build):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name + ".npz")
    if os.path.exists(path):
        z = np.load(path)
        return {k: (z[k].astype(np.float32) if z[k].dtype == np.float16 else z[k]) for k in z.files}
    d = build()
    np.savez(path, **{k: (v.astype(np.float16) if isinstance(v, np.ndarray) and v.dtype in (np.float32, np.float64)
                         else v) for k, v in d.items()})
    return d


def feather_edges(alpha, frac=0.12):
    """Where a figure runs off its picture (a bust cut at the panel's foot), fade it out towards that edge,
    so the cut is never a hard line in the frame."""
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


def subject(name, shot):
    """The figure cut from its icon (cropped to it, faded where its picture cuts it), graded for this shot,
    and its ground: the icon with the figure painted out, blurred and darkened."""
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
            patch[240:360, 590:670] = True          # a scrap of the paper left by his hair
            alpha[paper & patch] = 0
        alpha = feather_edges(alpha)
        ys, xs = np.where(alpha > 0.05)
        m = int(0.04 * max(h, w))
        x0, y0 = max(0, xs.min() - m), max(0, ys.min() - m)
        x1, y1 = min(w, xs.max() + m), min(h, ys.max() + m)
        if name == "nast":
            lab = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_RGB2LAB)
            lab[..., 0] = np.clip(lab[..., 0] * 0.95, 0, 100)
            lab[..., 2] = lab[..., 2] - 3
            rgb = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
            return {"rgb": rgb, "a": alpha[y0:y1, x0:x1], "off": np.array([x0, y0]), "ground": rgb[:8, :8],
                    "size": np.array([w, h])}
        rgb = grade_subject(img[y0:y1, x0:x1], alpha[y0:y1, x0:x1], shot, (face[0] - x0, face[1] - y0, fr))
        k = min(1.0, 900 / max(h, w))
        sm = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        hole = (cv2.resize(alpha, (sm.shape[1], sm.shape[0])) > 0.05).astype(np.uint8) * 255
        hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
        filled = cv2.inpaint((sm * 255).astype(np.uint8), hole, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
        ground = grade_ground(cv2.GaussianBlur(filled, (0, 0), 9 * k * max(h, w) / 1000 + 4), shot)
        return {"rgb": rgb, "a": alpha[y0:y1, x0:x1], "off": np.array([x0, y0]), "ground": ground,
                "size": np.array([w, h])}
    return cache(f"sub_{name}_{shot if name != 'nast' else 'all'}", build)


def place(name, shot):
    """Source pixels of the figure to frame pixels, before the camera: by its face or by its whole height."""
    sp = SPEC[shot]
    pic, afile, off, (fx, fy), fr, halo = SUBJECTS[name]
    ax, ay = sp["at"]
    if sp.get("frame", "face") == "face":
        return affine(sp["r"] / fr, ax * W, ay * H, 0, fx, fy)
    d = subject(name, shot)
    a = d["a"]
    ys, xs = np.where(a > 0.5)
    ox, oy = d["off"]
    cy = oy + (ys.min() + ys.max()) / 2
    cx = ox + (xs.min() + xs.max()) / 2
    return affine(sp["h"] / (ys.max() - ys.min()), ax * W, ay * H, 0, cx, cy)


_HALF = {}


def composite(ground, fig, al):
    """A soft shadow under the figure, a cool glow round it, then the figure (the soft parts at half size)."""
    small = cv2.resize(al, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    sh = cv2.resize(cv2.GaussianBlur(np.roll(small, 7, axis=0), (0, 0), 9), (W, H))
    glow = cv2.resize(cv2.GaussianBlur(small, (0, 0), 11), (W, H)) * (1 - al)
    ground = ground * (1 - 0.45 * sh[..., None])
    ground = LK.screen(ground, np.clip(glow * 0.6, 0, 1)[..., None] * np.array([0.80, 0.88, 1.0], np.float32))
    return ground * (1 - al[..., None]) + fig * al[..., None]


# ---------------------------------------------------------------- the shots, drawn at a time t

def santa_ground():
    img = load("kustodiev_1918.jpg")
    img = cv2.GaussianBlur(img, (0, 0), 2.5)
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB)
    lab[..., 0] = lab[..., 0] * 0.66
    lab[..., 1] = lab[..., 1] * 0.55
    lab[..., 2] = lab[..., 2] * 0.45 - 9
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)


SNOW_FAR = None   # set after Flakes is defined


def santa_shot(shot, t):
    """Nast's Santa before Kustodiev's Christmas tree market (1918), the market soft behind him, the far
    snow between them."""
    sp = SPEC[shot]
    bg = cache("santa_bg", lambda: {"bg": santa_ground()})["bg"]
    gh, gw = bg.shape[:2]
    cover = max(W / gw, H / gh) * 1.35
    out = warp(bg, cam_matrix(shot, t, 0.3) @ affine(cover, W / 2, H / 2, 0, gw / 2, gh / 2),
               border=cv2.BORDER_REPLICATE)
    out = add_flakes(out, SNOW_FAR, int(t), 1.0, camera(shot, t)[1:3])
    d = subject("nast", shot)
    ox, oy = d["off"]
    M = cam_matrix(shot, t, 1.0) @ place("nast", shot) @ affine(1, ox, oy)
    fig = warp(d["rgb"], M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(d["a"], M), 0, 1)
    return composite(out, fig, al)


def layer_shot(shot, t):
    sp = SPEC[shot]
    name = sp["sub"]
    d = subject(name, shot)
    g = d["ground"]
    gh, gw = g.shape[:2]
    cover = max(W / gw, H / gh) * 1.35
    out = warp(g, cam_matrix(shot, t, 0.3) @ affine(cover, W / 2, H / 2, 0, gw / 2, gh / 2),
               border=cv2.BORDER_REPLICATE)
    if sp["kind"] == "collage":
        out = cards_behind(out, shot, t, sp["cards"])
    ox, oy = d["off"]
    M = cam_matrix(shot, t, 1.0) @ place(name, shot) @ affine(1, ox, oy)
    fig = warp(d["rgb"], M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(d["a"], M), 0, 1)
    return composite(out, fig, al)


def card_image(pic, crop, shot):
    def build():
        img = load(pic)
        x0, y0, x1, y1 = crop
        c = img[y0:y1, x0:x1]
        a = np.ones(c.shape[:2], np.float32)
        return {"rgb": grade_subject(c, a, shot), "ground": grade_ground(cv2.GaussianBlur(
            cv2.resize(c, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA), (0, 0), 14), shot, dark=0.38)}
    return cache(f"card_{os.path.splitext(pic)[0]}_{crop[0]}_{crop[1]}_{shot}", build)


def card_shot(shot, t):
    """A picture as a card floating over its own blurred, darkened self: two layers, two speeds."""
    sp = SPEC[shot]
    d = card_image(sp["pic"], sp["crop"], shot)
    c, g = d["rgb"], d["ground"]
    ch, cw = c.shape[:2]
    gh, gw = g.shape[:2]
    cover = max(W / gw, H / gh) * 1.4
    out = warp(g, cam_matrix(shot, t, 0.3) @ affine(cover, W / 2, H / 2, 0, gw / 2, gh / 2), border=cv2.BORDER_REPLICATE)
    s = sp["w"] * 0.84 * W / max(cw, ch * 0.9)
    M = cam_matrix(shot, t, 1.0) @ affine(s, sp["at"][0] * W, sp["at"][1] * H, sp.get("rot", 0.0), cw / 2, ch / 2)
    fig = warp(c, M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(np.ones((ch, cw), np.float32), M), 0, 1)
    return composite(out, fig, al)


def cards_behind(out, shot, t, names):
    """Three of the Oslo icon's scenes floating behind him, at three depths, the far ones softer."""
    for i, nm in enumerate(names):
        d = card_image("oslo_zaraysk.jpg", OSLO_SCENES[nm], shot)
        c = d["rgb"]
        ch, cw = c.shape[:2]
        depth = (0.5, 0.65, 0.8)[i]
        px, py = ((0.2, 0.28), (0.8, 0.3), (0.5, 0.8))[i]
        s = (0.33 + 0.05 * i) * W / cw
        M = cam_matrix(shot, t, depth) @ affine(s, px * W, py * H, (-6, 5, -3)[i], cw / 2, ch / 2)
        blur = (2.5, 1.6, 0.8)[i]
        fig = cv2.GaussianBlur(warp(c * (0.55 + 0.15 * i), M), (0, 0), blur)
        al = cv2.GaussianBlur(np.clip(warp(np.ones((ch, cw), np.float32), M), 0, 1), (0, 0), blur)
        out = composite(out, fig, al)
    return out


def two_shot(t):
    """St Nicholas in front, Santa behind him to the right, out of focus: the name that haunts him."""
    d = subject("sinai13", "AC")
    s = subject("nast", "AC")
    z, px, py, r = camera("AC", t)
    out = np.zeros((H, W, 3), np.float32) + np.array([0.03, 0.035, 0.05], np.float32)
    sox, soy = s["off"]
    Ms = affine(z * 0.95 * 300 / 350, 0.76 * W + px * 0.5 * W, 0.40 * H, r * 0.5, 740, 390) @ affine(1, sox, soy)
    fig_s = cv2.GaussianBlur(warp(s["rgb"], Ms), (0, 0), 5) * 0.62
    al_s = cv2.GaussianBlur(np.clip(warp(s["a"], Ms), 0, 1), (0, 0), 5)
    out = out * (1 - al_s[..., None]) + fig_s * al_s[..., None]
    ox, oy = d["off"]
    M = affine(z * 330 / 300, 0.33 * W + px * W, 0.44 * H + py * H, r, 440, 385) @ affine(1, ox, oy)
    fig = warp(d["rgb"], M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(d["a"], M), 0, 1)
    return composite(out, fig, al)


_CUT = {}


def end_figure(f):
    """The end: St Nicholas standing on black (the Oslo figure, cut from his gold), placed and grown as
    the reference's figure walks toward the camera, three jumps closer."""
    if "fig" not in _CUT:
        d = subject("oslo", "END")
        a = d["a"]
        ys, xs = np.where(a > 0.5)
        _CUT["fig"] = (d["rgb"], a, (xs.min(), ys.min(), xs.max(), ys.max()), d["off"])
    rgb, a, (bx0, by0, bx1, by1), (ox, oy) = _CUT["fig"]
    keys = sorted(int(k) for k in MOTION["end"])
    fk = min(keys, key=lambda k: abs(k - f))
    x0, y0, x1, y1 = MOTION["end"][str(fk)]
    s = ((x1 - x0) * W / 1.3) / 700.0
    # each jump lands with a small push that settles
    jump = max([j for j in (1284, 1288, 1299) if j <= f] or [1284])
    s *= 1 + 0.06 * (1 - ease_out_expo((f - jump) / 8))
    tx = (x0 + x1) / 2 * W - s * (1600 - ox)
    ty = y0 * H - s * by0
    M = np.float32([[s, 0, tx], [0, s, ty]])
    fg = cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    al = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)
    glow = cv2.GaussianBlur(al, (0, 0), 26) * (1 - al)
    ground = np.clip(glow * 0.35, 0, 1)[..., None] * np.array([0.7, 0.8, 1.0], np.float32)
    return ground * (1 - al[..., None]) + fg * al[..., None]


def render_shot(shot, t):
    kind = SPEC[shot]["kind"]
    if kind == "santa":
        return santa_shot(shot, t)
    if kind in ("layer", "collage"):
        return layer_shot(shot, t)
    if kind == "card":
        return card_shot(shot, t)
    if kind == "two":
        return two_shot(t)
    if kind == "end":
        return end_figure(int(round(min(t, 1310))))
    return np.zeros((H, W, 3), np.float32)


def travel(shot, t0, t1):
    if SPEC[shot]["kind"] in ("end", "out"):
        return 0.0
    corners = np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1], [W / 2, H / 2, 1]], float).T
    a, b = cam_matrix(shot, t0), cam_matrix(shot, t1)
    q = np.linalg.inv(b) @ corners
    return float(np.abs((a @ q - corners)[:2]).max())


def render_mb(shot, f):
    """The shot at frame f with motion blur: one sample for each 6 px its corners travel in the frame
    before, up to seven."""
    tr = travel(shot, f - 1, f)
    n = int(min(7, max(1, math.ceil(tr / 6))))
    if n == 1:
        return render_shot(shot, f), tr
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(n):
        acc += render_shot(shot, f - 1 + (i + 1) / n)
    return acc / n, tr


# ---------------------------------------------------------------- snow, dust, bokeh: round, soft, in depth

class Flakes:
    """Round flakes in three depths; the near ones large, fast and out of focus. Never a star."""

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
                if streak > 0:   # flying past the camera: short lines outward from the centre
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


def add_flakes(img, flakes, f, density=1.0, pan=(0, 0), speed=1.0, streak=0.0, colour=(0.94, 0.96, 1.0),
               centre=(0.5, 0.5)):
    a = flakes.draw(f, density, pan, speed, streak, centre)
    return img * (1 - a[..., None]) + np.array(colour, np.float32) * a[..., None]


# ---------------------------------------------------------------- effects

def radial_blur(img, strength, centre=(0.5, 0.5), n=8):
    """A zoom blur: the frame averaged over n slightly larger copies of itself about the centre."""
    if strength <= 0.002:
        return img
    acc = np.zeros_like(img)
    for i in range(n):
        acc += about(img, 1 + strength * i / (n - 1), centre=centre)
    return acc / n


def dir_blur(img, dx, dy):
    """A blur along a line (dx, dy) px: the whip's smear."""
    L = int(max(abs(dx), abs(dy)))
    if L < 2:
        return img
    k = np.zeros((2 * L + 1, 2 * L + 1), np.float32)
    cv2.line(k, (L - int(dx / 2), L - int(dy / 2)), (L + int(dx / 2), L + int(dy / 2)), 1.0, 1)
    k /= k.sum()
    return cv2.filter2D(img, -1, k, borderType=cv2.BORDER_REPLICATE)


def spin_blur(img, angle, spread, n=6):
    acc = np.zeros_like(img)
    for i in range(n):
        acc += about(img, 1.0 + abs(angle) / 300, angle + spread * (i / (n - 1) - 0.5))
    return acc / n


def rgb_split(img, d, dy=0.0):
    if d < 0.6:
        return img
    out = img.copy()
    out[..., 0] = about(img[..., 0], dx=d, dy=dy)
    out[..., 2] = about(img[..., 2], dx=-d, dy=-dy)
    return out


def glitch(img, f, strength):
    """Bands of the frame shoved sideways and its colours split: a two-frame glitch on a cut."""
    rng = np.random.default_rng(f * 7 + 3)
    out = rgb_split(img, 18 * strength, 3 * strength)
    y = 0
    while y < H:
        h = int(rng.integers(12, 90))
        if rng.random() < 0.5:
            s = int(rng.integers(-60, 60) * strength)
            out[y:y + h] = np.roll(out[y:y + h], s, axis=1)
        y += h
    return out


def beat_split(f):
    """The colour split of a beat hit: 7 px at the beat, gone in a tenth of a second."""
    d = 0.0
    for b in BEATS:
        if b <= f < b + 12:
            d = max(d, 7 * math.exp(-(f - b) / 3))
    return d


# ---------------------------------------------------------------- transitions

def transition(f):
    """If f lies in a transition (from three frames before a cut to three after), its kind and offset."""
    for c, kind in TRANS.items():
        if kind in ("flash",):
            continue
        k = f - c
        lo = -10 if kind == "reveal" else -3
        hi = 18 if kind == "reveal" else 3
        if lo <= k <= hi:
            return c, kind, k
    return None


def compose_transition(c, kind, k, f):
    prev, nxt = neighbours(c)
    if kind == "reveal":
        if k < 0:   # into Santa's eyes, faster and faster, the snow streaking past
            q = ease_in((k + 11) / 11)
            img, _ = render_mb(prev, f)
            img = radial_blur(about(img, 1 + 0.35 * q, centre=SPEC[prev]["at"]), 0.22 * q, SPEC[prev]["at"])
            img = add_flakes(img, SNOW_NEAR, f, streak=0.9 * q, centre=SPEC[prev]["at"])
            return img
        img, _ = render_mb(nxt, f)   # St Nicholas out of the white, snow bursting out from him
        q = 1 - ease_out((k + 1) / 16)
        img = radial_blur(img, 0.18 * q, SPEC[nxt]["at"])
        return add_flakes(img, SNOW_LIGHT, f, density=1.0, streak=1.2 * q, centre=SPEC[nxt]["at"])
    if k < 0:
        q = ease_in((k + 4) / 4)
        img, tr = render_mb(prev, f)
    else:
        q = 1 - ease_out((k + 1) / 4)
        img, tr = render_mb(nxt, f)
    sign = -1 if k < 0 else 1
    if kind == "zoom":
        c0 = SPEC.get(prev if k < 0 else nxt, {}).get("at", (0.5, 0.5))
        img = radial_blur(about(img, 1 + 0.55 * q, centre=c0), 0.28 * q, c0)
    elif kind.startswith("whip"):
        d = {"whip-l": (-1, 0), "whip-r": (1, 0), "whip-u": (0, -1), "whip-d": (0, 1)}[kind]
        off = 0.6 * q * (1 if k < 0 else -1)
        img = about(img, dx=d[0] * off * W, dy=d[1] * off * H)
        img = dir_blur(img, d[0] * 140 * q, d[1] * 140 * q)
    elif kind == "spin":
        ang = 75 * q * (1 if k < 0 else -1)
        img = spin_blur(img, ang, 18 * q)
    elif kind == "glitch":
        if -2 <= k <= 1:
            img = glitch(img, f, 1.0 if k in (-1, 0) else 0.55)
    elif kind == "dip":
        if k < 0:   # St Nicholas rushed into, then black
            img = radial_blur(about(img, 1 + 0.4 * q, centre=(0.33, 0.44)), 0.2 * q, (0.33, 0.44)) * (1 - 0.95 * q)
    return img


# ---------------------------------------------------------------- the overlays

def light_leak(img, f, shot, boost=0.0):
    """Two soft washes of coloured light drifting at the edges, brighter through a transition. Pools, not rays."""
    warm = shot in WARM
    cols = ((1.0, 0.45, 0.38), (0.62, 0.52, 0.86)) if warm else ((0.42, 0.68, 1.0), (0.56, 0.58, 0.95))
    yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
    acc = np.zeros((H // 4, W // 4, 3), np.float32)
    for i, col in enumerate(cols):
        cx = (0.12 + 0.76 * (0.5 + 0.5 * math.sin(f * 0.011 + i * 2.4))) * W / 4
        cy = (0.1 + 0.8 * (0.5 + 0.5 * math.sin(f * 0.008 + i * 1.3))) * H / 4
        r = 0.42 * W / 4
        g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * r * r))
        acc += g[..., None] * np.array(col, np.float32)
    acc = cv2.resize(acc, (W, H), interpolation=cv2.INTER_LINEAR)
    return LK.screen(img, np.clip(acc * (0.10 + boost), 0, 1))


def film_dust(img, f):
    """Film's own specks and a stray hair, changing every two frames, faint."""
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
        _VIG["v"] = (1 - 0.34 * LK.smoothstep(0.45, 1.0, r))[..., None]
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

def flash(img, f):
    for fl in MOTION["flash"]:
        if fl["from"] <= f <= fl["to"]:
            al = fl["alpha"][f - fl["from"]]
            return img * (1 - al) + al
    return img


def invert(img, f):
    v = MOTION["invert"].get(str(f))
    if not v:
        return img
    o = 1 - img
    L = LK.lum(o)
    o = (o - L.mean()) * (v["std"] / max(L.std(), 1e-4)) + v["mean"]
    return np.clip(o, 0, 1)


def streak(img, f):
    """The vertical smear that carries X into Y, as a share of its own sharp frames'."""
    t = MOTION["streak"].get(str(f))
    if t is None:
        return img
    sharp = np.median([MOTION["streak"][str(k)] for k in (1124, 1125, 1126, 1153, 1154, 1155)])
    rel = t / sharp
    if rel >= 0.92:
        return img
    return dir_blur(img, 0, int(220 * (1 - rel)))


def burst(img, f):
    """The muzzle flash of shot H, as a soft swell of white light where the reference's is."""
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
    if f in CAPTION_SMEAR:   # the reference's caption smears up and down for a frame as a word lands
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
    back = cv2.GaussianBlur(cv2.dilate(al, np.ones((7, 7), np.uint8)), (0, 0), 4.0)
    img = img * (1 - np.clip(back * 1.6, 0, 0.92)[..., None])
    glow = cv2.GaussianBlur(al, (0, 0), 3.0) * 0.85
    img = LK.screen(img, np.clip(glow, 0, 1)[..., None] * 0.55)
    return img * (1 - al[..., None]) + 0.94 * al[..., None]


# ---------------------------------------------------------------- the frame

def frame(f):
    shot = shot_at(f)
    tr = transition(f)
    boost = 0.0
    if tr:
        c, kind, k = tr
        img = compose_transition(c, kind, k, f)
        boost = 0.22 * (1 - abs(k) / (18 if kind == "reveal" else 4))
        speed = 1.0
    elif shot == "OUT":
        img, speed = np.zeros((H, W, 3), np.float32), 0.0
    else:
        img, speed = render_mb(shot, f)
    if shot != "OUT":
        if shot.startswith("S") and len(shot) == 2:      # Santa's snow, near, streaking when the camera rushes
            img = add_flakes(img, SNOW_NEAR, f, 1.0, camera(shot, f)[1:3] if not tr else (0, 0),
                             streak=clamp01((speed - 30) / 150.0) * 0.5, centre=SPEC[shot]["at"])
        elif shot not in ("END",):
            img = add_flakes(img, DUST, f, 0.8, camera(shot, f)[1:3] if not tr else (0, 0), speed=0.5)
            img = add_flakes(img, SNOW_LIGHT, f, 0.35, (0, 0), speed=0.5)
            if shot == "H":
                img = burst(img, f)
            if shot in ("X", "Y"):
                img = streak(img, f)
        img = add_flakes(img, BOKEH, f, 1.0, (0, 0), colour=(0.85, 0.9, 1.0))
        img = light_leak(img, f, shot, boost)
        img = film_dust(img, f)
        img = finish(img, f)
        img = rgb_split(img, beat_split(f))
    img = draw_caption(img, f)
    img = draw_subtitle(img, f)
    img = invert(img, f)
    img = flash(img, f)
    return np.clip(img, 0, 1)


def to_u8(img):
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


def render_one(f):
    return f, to_u8(frame(f))


def warm():
    """Build every shot's layers once, before the frames are shared out."""
    cache("santa_bg", lambda: {"bg": santa_ground()})
    subject("nast", "S1")
    for n in ORDER:
        sp = SPEC.get(n, {})
        if sp.get("kind") in ("layer", "collage"):
            subject(sp["sub"], n)
            if sp["kind"] == "collage":
                for c in sp["cards"]:
                    card_image("oslo_zaraysk.jpg", OSLO_SCENES[c], n)
        elif sp.get("kind") == "card":
            card_image(sp["pic"], sp["crop"], n)
    subject("sinai13", "AC")
    subject("oslo", "END")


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
