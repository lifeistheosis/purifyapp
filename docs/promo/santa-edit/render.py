"""Purify: the Santa edit, second version. Santa in the snow, then St Nicholas, in layers on the beat.

His notes on the first (2026-12-06, "its ok but 5/10"): the intro on a winter Christmas background with
falling snow; a quick transition from Santa to St Nicholas on "don't call me that"; St Nicholas always
visible ("a filter is fine but only if the subject is visible"); depth, layer upon layer, not one flat
picture; quick, smooth moves and transitions on the beat.

So every shot is built in layers: the picture's own ground behind, blurred and darkened (the filter);
St Nicholas cut from it, lit and sharp, with a soft glow and shadow; snow or dust in two or three
depths; the layers moving at different speeds. Each shot starts on the reference's cut (all on its
beats and half-beats, beats.json) with a quick eased push and gives a small push on every beat inside
it. The reference's white flashes, negative frames, black shape and closing boxes stay on its frames
(motion_ref.json). Pictures: art.json. Words: the reference's lines with "Santa" for its name, and
the troparion of St Nicholas, verbatim.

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
CACHE = os.path.join(ROOT, "cache-v2-2")
MOTION = json.load(open(os.path.join(HERE, "motion_ref.json")))
GRADE = json.load(open(os.path.join(HERE, "grade_ref.json")))
BEATS = [t * 60 for t in json.load(open(os.path.join(HERE, "beats.json")))["beats_s"]]

W = H = 1080
FPS = 60
N = 1387
SHOTS = {s["name"]: (s["from"], s["to"]) for s in MOTION["shots"]}
ORDER = [s["name"] for s in MOTION["shots"]]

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
# the Oslo icon's scenes, for the cards that float behind him (x0, y0, x1, y1 in the full picture)
OSLO_SCENES = {
    "nativity": (100, 243, 571, 843), "sword": (2614, 2043, 3086, 2629), "storm": (100, 3243, 571, 3843),
    "tree": (100, 1443, 586, 2043), "bishop": (2614, 851, 3086, 1443), "relics": (2614, 3243, 3086, 3843),
    "christ": (600, 857, 1157, 1428),
}

# ---------------------------------------------------------------- the shots
# kind "layer": a figure over its own icon's ground. frame: "face" puts the face (radius r px) at `at`;
# "full" puts the whole figure, h px tall, centred at `at`. push: the scale it starts at, settling to 1
# in its first frames; drift: the scale it reaches by its end; pan: how far it travels (frame widths).
# kind "card": a picture as a card over its own blurred self. kind "collage": a figure before cards.
SPEC = {
    "intro_santa": dict(kind="santa"),
    "intro_nicholas": dict(kind="layer", sub="sinai13", frame="face", r=150, at=(0.57, 0.40), push=1.0,
                           drift=1.08, pan=(-0.015, 0.0), snow=0.45),
    "A": dict(kind="layer", sub="rusmuseum", frame="full", h=980, at=(0.5, 0.52), push=1.18, drift=1.06, pan=(0, -0.02)),
    "B": dict(kind="layer", sub="novg", frame="face", r=190, at=(0.5, 0.38), push=0.86, drift=1.05, pan=(0.02, 0)),
    "C": dict(kind="layer", sub="sinai11", frame="face", r=170, at=(0.5, 0.40), push=1.15, drift=1.04, pan=(0, 0)),
    "D": dict(kind="layer", sub="oslo", frame="full", h=1000, at=(0.5, 0.53), push=1.2, drift=1.05, pan=(0, 0.01)),
    "E": dict(kind="layer", sub="owczary", frame="full", h=1000, at=(0.5, 0.52), push=0.88, drift=1.05, pan=(0, 0)),
    "F": dict(kind="layer", sub="khol", frame="full", h=960, at=(0.5, 0.52), push=1.1, drift=1.02, pan=(0, 0)),
    "G": dict(kind="layer", sub="zaraysk", frame="full", h=940, at=(0.5, 0.53), push=1.16, drift=1.07, pan=(-0.02, 0)),
    "H": dict(kind="card", pic="executioner.jpg", crop=(0, 0, 1920, 1846), rot=-2.0, w=0.92, at=(0.5, 0.5), push=1.15, drift=1.1,
              pan=(0.02, -0.02)),
    "I": dict(kind="card", pic="storm_16c.jpg", crop=(130, 150, 1150, 1250), rot=1.5, w=0.9, at=(0.5, 0.5), push=0.88, drift=1.05,
              pan=(0, 0)),
    "J": dict(kind="layer", sub="rusmuseum", frame="face", r=150, at=(0.5, 0.36), push=1.15, drift=1.05, pan=(0.01, 0)),
    "K": dict(kind="layer", sub="novg", frame="face", r=110, at=(0.5, 0.02), push=1.12, drift=1.08, pan=(-0.02, -0.03)),
    "K2": dict(kind="layer", sub="sinai13", frame="face", r=260, at=(0.5, 0.47), push=0.9, drift=1.06, pan=(0, 0)),
    "L": dict(kind="card", pic="storm_16c.jpg", crop=(380, 300, 980, 900), rot=-1.5, w=1.02, at=(0.5, 0.5), push=1.15, drift=1.08,
              pan=(-0.03, 0)),
    "M": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(1050, 1350, 2050, 2600), rot=2.0, w=1.0, at=(0.5, 0.5), push=1.12,
              drift=1.06, pan=(0, 0.02)),
    "N": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(150, 300, 2700, 2950), rot=-1.0, w=1.0, at=(0.5, 0.5), push=0.92,
              drift=1.45, pan=(0.03, 0.02)),
    "O": dict(kind="layer", sub="khol", frame="face", r=150, at=(0.5, 0.36), push=1.15, drift=1.05, pan=(0, 0)),
    "P": dict(kind="card", pic="kholmogorets_ship.jpg", crop=(600, 2200, 1300, 2900), rot=1.0, w=1.0, at=(0.5, 0.5), push=1.0,
              drift=1.1, pan=(0.05, 0)),
    "Q": dict(kind="layer", sub="owczary", frame="face", r=160, at=(0.5, 0.36), push=0.88, drift=1.05, pan=(0, 0)),
    "R": dict(kind="collage", sub="oslo", frame="full", h=980, at=(0.5, 0.53), push=1.15, drift=1.06, pan=(0, 0),
              cards=["nativity", "sword", "storm"]),
    "R2": dict(kind="layer", sub="oslo", frame="face", r=150, at=(0.5, 0.38), push=1.12, drift=1.05, pan=(0, 0)),
    "S": dict(kind="layer", sub="zaraysk", frame="face", r=150, at=(0.5, 0.36), push=0.88, drift=1.05, pan=(0.01, 0)),
    "T": dict(kind="layer", sub="rusmuseum", frame="full", h=1000, at=(0.5, 0.52), push=1.15, drift=1.04, pan=(0, 0)),
    "U": dict(kind="card", pic="executioner.jpg", crop=(1150, 0, 1920, 1100), rot=-2.0, w=1.0, at=(0.5, 0.5), push=1.12, drift=1.08,
              pan=(-0.03, 0.02)),
    "V": dict(kind="layer", sub="novg", frame="face", r=290, at=(0.5, 0.52), push=0.9, drift=1.06, pan=(-0.02, 0)),
    "W": dict(kind="layer", sub="novg", frame="face", r=170, at=(0.5, 0.36), push=1.12, drift=1.04, pan=(0, 0)),
    "X": dict(kind="collage", sub="oslo", frame="face", r=135, at=(0.5, 0.36), push=1.12, drift=1.05, pan=(0, 0.02),
              cards=["bishop", "tree", "relics"]),
    "Y": dict(kind="card", pic="oslo_zaraysk.jpg", crop=(600, 857, 1157, 1428), rot=1.5, w=0.82, at=(0.5, 0.5), push=1.14,
              drift=1.06, pan=(0, 0)),
    "Z": dict(kind="layer", sub="oslo", frame="full", h=1000, at=(0.5, 0.53), push=0.9, drift=1.05, pan=(0, 0)),
    "Z2": dict(kind="layer", sub="oslo", frame="face", r=150, at=(0.5, 0.37), push=1.14, drift=1.05, pan=(0, 0)),
    "AA": dict(kind="layer", sub="oslo", frame="face", r=85, at=(0.66, 0.28), push=1.1, drift=1.05, pan=(0.02, 0)),
    "AB": dict(kind="layer", sub="sinai13", frame="face", r=230, at=(0.45, 0.44), push=1.12, drift=1.05, pan=(0, 0)),
    "AC": dict(kind="two"),
    "END": dict(kind="end"),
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


def load(name):
    im = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_COLOR)
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0


def shot_at(f):
    for n in ORDER:
        a, b = SHOTS[n]
        if a <= f <= b:
            return n
    return "OUT"


def tint_of(shot):
    """The shot's colour, from the reference shot it stands in for: its mean a* and b*."""
    g = GRADE.get(shot) or GRADE["A"]
    return float(g["a"][0]), float(g["b"][0])


def warp(img, M, flags=cv2.INTER_LINEAR, border=cv2.BORDER_CONSTANT):
    return cv2.warpAffine(img, M[:2], (W, H), flags=flags, borderMode=border)


def affine(scale, tx, ty, rot=0.0, cx=0.0, cy=0.0):
    """Scale and turn about (cx, cy) of the source, then put that point at (tx, ty)."""
    c, s = math.cos(math.radians(rot)) * scale, math.sin(math.radians(rot)) * scale
    return np.array([[c, -s, tx - c * cx + s * cy], [s, c, ty - s * cx - c * cy], [0, 0, 1.0]])


# ---------------------------------------------------------------- the camera: eased, on the beat

def beat_pulse(f, start, amp=0.028):
    """A small push on every beat inside the shot: in at once, out over five frames."""
    p = 0.0
    for b in BEATS:
        if start + 5 <= b <= f:
            p += amp * math.exp(-(f - b) / 5.0)
    return p


def camera(shot, f):
    """Scale, pan (frame widths) and roll of the shot's subject at frame f."""
    a, b = SHOTS[shot]
    sp = SPEC[shot]
    t = (f - a) / max(1, b - a)
    entry = ease_out((f - a) / 10.0)
    z0 = sp.get("push", 1.0)
    z = (z0 + (1 - z0) * entry) * (1 + (sp.get("drift", 1.05) - 1) * t)
    z *= 1 + beat_pulse(f, a)
    px, py = sp.get("pan", (0, 0))
    sway = 0.004 * math.sin(f * 0.11 + a)       # a breath of handheld, smooth
    return z, px * t + sway, py * t + 0.6 * sway * math.cos(f * 0.07), 0.6 * math.sin(f * 0.05 + a)


# ---------------------------------------------------------------- the grade: the figure lit, its ground dark

def grade_subject(rgb, alpha, shot, face=None):
    """The figure as it is, made clear: its face lifted to a readable level (or, with no face, its middle
    tones), local contrast, the gold of its halo and ground tempered (no gold), its colour cooled or
    warmed with the shot."""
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
    cl = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8)).apply(u8).astype(np.float32) / 2.55
    L = 0.55 * L + 0.45 * cl
    a, bb = lab[..., 1], lab[..., 2]
    C = np.hypot(a, bb)
    hue = np.degrees(np.arctan2(bb, a))
    gold = LK.smoothstep(18, 35, C) * (1 - LK.smoothstep(18, 38, np.abs(hue - 80)))
    k = 0.85 * (1 - 0.5 * gold)
    ta, tb = tint_of(shot)
    a = a * k + 0.35 * ta
    bb = bb * k + 0.35 * tb - 3.0 * (1 - LK.smoothstep(20, 60, L))
    out = cv2.cvtColor(np.dstack([L, a, bb]).astype(np.float32), cv2.COLOR_LAB2RGB)
    bl = cv2.GaussianBlur(out, (0, 0), 1.2)
    return np.clip(out + 0.35 * (out - bl), 0, 1)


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


def subject(name, shot):
    """The figure cut from its icon (cropped to it), graded for this shot, and its ground with the figure
    painted out and blurred."""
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
        ys, xs = np.where(alpha > 0.05)
        m = int(0.04 * max(h, w))
        x0, y0 = max(0, xs.min() - m), max(0, ys.min() - m)
        x1, y1 = min(w, xs.max() + m), min(h, ys.max() + m)
        rgb = grade_subject(img[y0:y1, x0:x1], alpha[y0:y1, x0:x1], shot, (face[0] - x0, face[1] - y0, fr))
        # the ground: the figure painted out, then blurred and darkened
        k = min(1.0, 900 / max(h, w))
        sm = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        hole = (cv2.resize(alpha, (sm.shape[1], sm.shape[0])) > 0.05).astype(np.uint8) * 255
        hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
        filled = cv2.inpaint((sm * 255).astype(np.uint8), hole, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
        ground = grade_ground(cv2.GaussianBlur(filled, (0, 0), 9 * k * max(h, w) / 1000 + 4), shot)
        return {"rgb": rgb, "a": alpha[y0:y1, x0:x1], "off": np.array([x0, y0]), "ground": ground,
                "gk": np.array([k]), "size": np.array([w, h])}
    return cache(f"sub_{name}_{shot}", build)


def place(name, shot):
    """Source pixels of the figure to frame pixels, before the camera: by its face or by its whole height."""
    sp = SPEC[shot]
    pic, afile, off, (fx, fy), fr, halo = SUBJECTS[name]
    ax, ay = sp["at"]
    if sp["frame"] == "face":
        s = sp["r"] / fr
        return affine(s, ax * W, ay * H, 0, fx, fy)
    d = subject(name, shot)
    a = d["a"]
    ys, xs = np.where(a > 0.5)
    ox, oy = d["off"]
    cy = oy + (ys.min() + ys.max()) / 2
    cx = ox + (xs.min() + xs.max()) / 2
    s = sp["h"] / (ys.max() - ys.min())
    return affine(s, ax * W, ay * H, 0, cx, cy)


def cam_matrix(shot, f, depth=1.0):
    """The camera at frame f for a layer at this depth (1 the figure, under 1 the ground, over 1 the air)."""
    z, px, py, r = camera(shot, f)
    z = 1 + (z - 1) * depth
    sp = SPEC.get(shot, {})
    ax, ay = sp.get("at", (0.5, 0.5))
    return affine(z, ax * W + px * depth * W, ay * H + py * depth * H, r * depth, ax * W, ay * H)


def layer_shot(shot, f, sub=None):
    sp = SPEC[shot]
    name = sub or sp["sub"]
    d = subject(name, shot)
    # the ground: covers the frame with room for its slower move
    g = d["ground"]
    gh, gw = g.shape[:2]
    cover = max(W / gw, H / gh) * 1.25
    Mg = cam_matrix(shot, f, 0.35) @ affine(cover, W / 2, H / 2, 0, gw / 2, gh / 2)
    out = warp(g, Mg, border=cv2.BORDER_REFLECT101)
    if sp.get("kind") == "collage":
        out = cards_behind(out, shot, f, sp["cards"])
    # the figure
    ox, oy = d["off"]
    M = cam_matrix(shot, f, 1.0) @ place(name, shot) @ affine(1, ox, oy)
    fig = warp(d["rgb"], M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(d["a"], M), 0, 1)
    return composite(out, fig, al)


def composite(ground, fig, al):
    """A soft shadow under the figure, a cool glow around it, then the figure."""
    sh = cv2.GaussianBlur(np.roll(al, 14, axis=0), (0, 0), 18)
    ground = ground * (1 - 0.45 * sh[..., None])
    glow = cv2.GaussianBlur(al, (0, 0), 22) * (1 - al)
    ground = LK.screen(ground, np.clip(glow * 0.55, 0, 1)[..., None] * np.array([0.80, 0.88, 1.0], np.float32))
    return ground * (1 - al[..., None]) + fig * al[..., None]


def card_image(pic, crop, shot):
    def build():
        img = load(pic)
        x0, y0, x1, y1 = crop
        c = img[y0:y1, x0:x1]
        a = np.ones(c.shape[:2], np.float32)
        return {"rgb": grade_subject(c, a, shot), "ground": grade_ground(cv2.GaussianBlur(
            cv2.resize(c, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA), (0, 0), 14), shot, dark=0.38)}
    return cache(f"card_{os.path.splitext(pic)[0]}_{crop[0]}_{crop[1]}_{shot}", build)


def card_shot(shot, f):
    """A picture as a card before its own blurred, darkened self: two layers, two speeds."""
    sp = SPEC[shot]
    d = card_image(sp["pic"], sp["crop"], shot)
    c = d["rgb"]
    ch, cw = c.shape[:2]
    g = d["ground"]
    gh, gw = g.shape[:2]
    cover = max(W / gw, H / gh) * 1.3
    out = warp(g, cam_matrix(shot, f, 0.35) @ affine(cover, W / 2, H / 2, 0, gw / 2, gh / 2), border=cv2.BORDER_REFLECT101)
    s = sp["w"] * 0.84 * W / max(cw, ch * 0.9)
    M = cam_matrix(shot, f, 1.0) @ affine(s, sp["at"][0] * W, sp["at"][1] * H, sp.get("rot", 0.0), cw / 2, ch / 2)
    fig = warp(c, M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(np.ones((ch, cw), np.float32), M), 0, 1)
    return composite(out, fig, al)


def cards_behind(out, shot, f, names):
    """Three of the Oslo icon's scenes floating behind him, at three depths, the far ones softer."""
    for i, nm in enumerate(names):
        d = card_image("oslo_zaraysk.jpg", OSLO_SCENES[nm], shot)
        c = d["rgb"]
        ch, cw = c.shape[:2]
        depth = (0.55, 0.7, 0.85)[i]
        px, py = ((0.2, 0.28), (0.8, 0.3), (0.5, 0.78))[i]
        s = (0.33 + 0.05 * i) * W / cw
        M = cam_matrix(shot, f, depth) @ affine(s, px * W, py * H, (-6, 5, -3)[i], cw / 2, ch / 2)
        fig = warp(c * (0.55 + 0.15 * i), M, flags=cv2.INTER_LINEAR)
        al = np.clip(warp(np.ones((ch, cw), np.float32), M), 0, 1)
        blur = (2.5, 1.6, 0.8)[i]
        fig = cv2.GaussianBlur(fig, (0, 0), blur)
        al = cv2.GaussianBlur(al, (0, 0), blur)
        out = composite(out, fig, al)
    return out


# ---------------------------------------------------------------- snow and dust: round, soft, in depth

class Flakes:
    """Round flakes in three depths; the near ones large, fast and out of focus. Never a star."""

    def __init__(self, seed, counts=(220, 90, 26)):
        rng = np.random.default_rng(seed)
        self.layers = []
        for i, n in enumerate(counts):
            size = (1.3, 2.6, 7.5)[i]
            self.layers.append(dict(
                x=rng.uniform(-0.1, 1.1, n), y=rng.uniform(-0.1, 1.1, n),
                v=rng.uniform(0.6, 1.2, n) * (0.0022, 0.0045, 0.0095)[i],
                ph=rng.uniform(0, 6.28, n), sw=rng.uniform(0.002, 0.006, n),
                r=rng.uniform(0.7, 1.3, n) * size, blur=(0.6, 1.0, 3.2)[i], op=(0.7, 0.9, 0.85)[i],
                depth=(0.4, 0.9, 1.6)[i]))

    def draw(self, f, density=1.0, pan=(0.0, 0.0), speed=1.0, streak=0.0, centre=(0.5, 0.5)):
        acc = np.zeros((H, W), np.float32)
        for L in self.layers:
            n = int(len(L["x"]) * density)
            if n == 0:
                continue
            canvas = np.zeros((H, W), np.float32)
            y = (L["y"][:n] + L["v"][:n] * f * speed) % 1.2 - 0.1
            x = (L["x"][:n] + L["sw"][:n] * np.sin(f * 0.04 + L["ph"][:n]) - pan[0] * L["depth"]) % 1.2 - 0.1
            y = y - pan[1] * L["depth"]
            for xi, yi, ri in zip(x, y, L["r"][:n]):
                p = (int(xi * W), int(yi * H))
                if streak > 0:   # flying past the camera in the zoom: drawn as short lines outward
                    dx, dy = xi - centre[0], yi - centre[1]
                    q = (int((xi + dx * streak * L["depth"]) * W), int((yi + dy * streak * L["depth"]) * H))
                    cv2.line(canvas, p, q, 1.0, max(1, int(ri)), cv2.LINE_AA)
                else:
                    cv2.circle(canvas, p, max(1, int(round(ri))), 1.0, -1, cv2.LINE_AA)
            acc = np.maximum(acc, cv2.GaussianBlur(canvas, (0, 0), L["blur"]) * L["op"])
        return np.clip(acc, 0, 1)


SNOW = Flakes(7)
SNOW_FAR = Flakes(3, counts=(340, 0, 0))
SNOW_NEAR = Flakes(5, counts=(0, 170, 42))
DUST = Flakes(11, counts=(60, 24, 6))


def add_flakes(img, flakes, f, density=1.0, pan=(0, 0), speed=1.0, streak=0.0, colour=(0.94, 0.96, 1.0), centre=(0.5, 0.5)):
    a = flakes.draw(f, density, pan, speed, streak, centre)
    return img * (1 - a[..., None]) + np.array(colour, np.float32) * a[..., None]


# ---------------------------------------------------------------- the intro: Santa in the snow

SANTA_AT = (0.57, 0.40)
SANTA_SCALE = 0.60           # Santa's face then 105 px in radius, the market round him


def santa_frame(f, z_extra=1.0, blur_zoom=0.0):
    """Nast's Santa before Kustodiev's Christmas tree market (1918), the market soft behind him, snow in
    three depths. The camera: a quick push that lands on the first beat, a slow drift, a push on every beat."""
    bg = cache("santa_bg", lambda: {"bg": santa_ground()})["bg"]
    s = cache("santa_fig", lambda: santa_figure())
    e = ease_out(f / 36.0)                      # lands on the beat at 36
    z = (1.22 - 0.22 * e) * (1 + 0.07 * f / 199) * (1 + beat_pulse(f, 0)) * z_extra
    sway = 0.004 * math.sin(f * 0.11)
    at = SANTA_AT
    px = -0.03 * f / 199 + sway
    py = 0.01 * f / 199
    gh, gw = bg.shape[:2]
    cover = max(W / gw, H / gh) * 1.2
    zb = 1 + (z - 1) * 0.35
    Mg = affine(zb, W / 2 + px * 0.35 * W, H / 2 + py * 0.35 * H, 0, W / 2, H / 2) @ affine(cover, W / 2, H / 2, 0, gw / 2, gh / 2)
    out = warp(bg, Mg, border=cv2.BORDER_REFLECT101)
    out = add_flakes(out, SNOW_FAR, f, 1.0, (px, py))     # far snow, behind him
    fig, al, (ox, oy) = s["rgb"], s["a"], s["off"]
    M = affine(z, at[0] * W + px * W, at[1] * H + py * H, 0.5 * math.sin(f * 0.05), at[0] * W, at[1] * H) \
        @ affine(SANTA_SCALE, at[0] * W, at[1] * H, 0, 740, 390) @ affine(1, ox, oy)
    figw = warp(fig, M, flags=cv2.INTER_CUBIC)
    alw = np.clip(warp(al, M), 0, 1)
    out = composite(out, figw, alw)
    return add_flakes(out, SNOW_NEAR, f, 1.0, (px, py), streak=blur_zoom * 0.6, colour=(0.96, 0.97, 1.0), centre=at)


def santa_ground():
    img = load("kustodiev_1918.jpg")
    img = cv2.GaussianBlur(img, (0, 0), 3.0)
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB)
    # an evening of the bright market: lower, bluer, the gold of the domes quietened
    lab[..., 0] = lab[..., 0] * 0.62
    lab[..., 1] = lab[..., 1] * 0.55
    lab[..., 2] = lab[..., 2] * 0.45 - 9
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)


def santa_figure():
    img = load("nast_1881.jpg")
    a = cv2.imread(os.path.join(ROOT, "cutout_nast_alpha.png"), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB)
    paper = (lab[..., 0] > 86) & (np.hypot(lab[..., 1], lab[..., 2]) < 9)
    patch = np.zeros_like(paper)
    patch[240:360, 590:670] = True          # a scrap of the paper left by his hair
    a[paper & patch] = 0
    lab[..., 0] = np.clip(lab[..., 0] * 0.92, 0, 100)
    lab[..., 2] = lab[..., 2] - 3      # the paper's warmth out of his beard
    rgb = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
    return {"rgb": rgb, "a": a, "off": np.array([0, 0])}


def radial_blur(img, strength, centre=(0.5, 0.5), n=8):
    """A zoom blur: the frame averaged over n slightly larger copies of itself about the centre."""
    if strength <= 0.002:
        return img
    acc = np.zeros_like(img)
    cx, cy = centre[0] * W, centre[1] * H
    for i in range(n):
        s = 1 + strength * i / (n - 1)
        acc += warp(img, affine(s, cx, cy, 0, cx, cy), border=cv2.BORDER_REFLECT101)
    return acc / n


def nicholas_frame(f, z_extra=1.0):
    """St Nicholas (Sinai, 13th century) over his own icon's ground, the snow thinner and slower."""
    shot = "intro_nicholas"
    ax, ay = SPEC[shot]["at"]
    img = layer_shot(shot, max(f, 220), sub="sinai13")
    if z_extra != 1.0:
        img = warp(img, affine(z_extra, ax * W, ay * H, 0, ax * W, ay * H), border=cv2.BORDER_REFLECT101)
    if f >= 404:   # into his eyes, landing on the drop
        t = (f - 404) / 31.0
        img = warp(img, affine(1 + 0.45 * ease_in(t), ax * W, (ay + 0.02) * H, 0, ax * W, (ay + 0.02) * H),
                   border=cv2.BORDER_REFLECT101)
        img = radial_blur(img, 0.10 * ease_in(t), (ax, ay))
    return add_flakes(img, SNOW, f, density=0.45, speed=0.6)


def intro(f):
    """0 to 187 Santa; 188 to 219 the change: into his face, a soft white, and out of St Nicholas's face,
    landing on the beat at 220 where Santa's was, eye to eye; then St Nicholas."""
    if f < 188:
        return santa_frame(f)
    zs = 1.9                                     # Santa's face grows 1.9 times into the change
    zn = 175 * SANTA_SCALE * zs / SPEC["intro_nicholas"]["r"]   # St Nicholas's face starts at that size
    if f <= 207:   # into Santa's face, faster and faster
        t = (f - 188) / 19.0
        img = santa_frame(f, z_extra=1 + (zs - 1) * ease_in(t), blur_zoom=0.25 * ease_in(t))
        img = radial_blur(img, 0.16 * ease_in(t), SANTA_AT)
        if f >= 203:   # his face already showing through, at the same place and size
            nic = nicholas_frame(220, z_extra=zn)
            k = (f - 202) / 6.0
            img = img * (1 - 0.6 * k) + nic * 0.6 * k
        w = clamp01((f - 201) / 6.0)
        return img * (1 - 0.55 * w) + 0.55 * w
    t = (f - 207) / 13.0                      # out of St Nicholas's face, landing at 220
    img = nicholas_frame(f, z_extra=1 + (zn - 1) * (1 - ease_out(t)))
    img = radial_blur(img, 0.16 * (1 - ease_out(t)), SPEC["intro_nicholas"]["at"])
    w = 0.55 * (1 - ease_out((f - 207) / 6.0))
    return img * (1 - w) + w


# ---------------------------------------------------------------- the end and the two-shot

_CUT = {}


def end_figure(f):
    """The end: St Nicholas standing on black (the Oslo figure, cut from his gold), placed and grown as
    the reference's figure walks toward the camera, lit as the rest."""
    if "fig" not in _CUT:
        d = subject("oslo", "END")
        a = d["a"]
        ys, xs = np.where(a > 0.5)
        _CUT["fig"] = (d["rgb"], a, (xs.min(), ys.min(), xs.max(), ys.max()), d["off"])
    rgb, a, (bx0, by0, bx1, by1), (ox, oy) = _CUT["fig"]
    keys = sorted(int(k) for k in MOTION["end"])
    fk = min(keys, key=lambda k: abs(k - f))
    x0, y0, x1, y1 = MOTION["end"][str(fk)]
    # by the shoulders: the reference's box holds arms about 1.3 times the shoulders wide; the Oslo
    # figure's phelonion is 700 px across the shoulders (its arms reach out wider)
    s = ((x1 - x0) * W / 1.3) / 700.0
    tx = (x0 + x1) / 2 * W - s * (1600 - ox)
    ty = y0 * H - s * by0
    M = np.float32([[s, 0, tx], [0, s, ty]])
    fg = cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    al = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)
    glow = cv2.GaussianBlur(al, (0, 0), 26) * (1 - al)
    ground = np.clip(glow * 0.35, 0, 1)[..., None] * np.array([0.7, 0.8, 1.0], np.float32)
    return ground * (1 - al[..., None]) + fg * al[..., None]


def two_shot(f):
    """St Nicholas in front, Santa behind him to the right, out of focus: the name that haunts him."""
    d = subject("sinai13", "AC")
    s = cache("santa_fig", lambda: santa_figure())
    a, b = SHOTS["AC"]
    t = (f - a) / (b - a)
    z = (1.12 - 0.12 * ease_out((f - a) / 10)) * (1 + 0.06 * t) * (1 + beat_pulse(f, a))
    px = -0.02 * t
    out = np.zeros((H, W, 3), np.float32) + np.array([0.03, 0.035, 0.05], np.float32)
    Ms = affine(z * 0.95, 0.76 * W + px * 0.5 * W, 0.40 * H, 0, 740, 390) @ np.diag([300 / 350, 300 / 350, 1.0])
    Ms = affine(z * 0.95 * 300 / 350, 0.76 * W + px * 0.5 * W, 0.40 * H, 0, 740, 390)
    fig_s = cv2.GaussianBlur(warp(s["rgb"], Ms), (0, 0), 5) * 0.62
    al_s = cv2.GaussianBlur(np.clip(warp(s["a"], Ms), 0, 1), (0, 0), 5)
    out = out * (1 - al_s[..., None]) + fig_s * al_s[..., None]
    ox, oy = d["off"]
    M = affine(z * 330 / 300, 0.33 * W + px * W, 0.44 * H, 0, 440, 385) @ affine(1, ox, oy)
    fig = warp(d["rgb"], M, flags=cv2.INTER_CUBIC)
    al = np.clip(warp(d["a"], M), 0, 1)
    return composite(out, fig, al)


# ---------------------------------------------------------------- the reference's transitions, on its frames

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


def wipes(img, f):
    poly = MOTION["dark_wipe"].get(str(f))
    if poly and 666 <= f <= 673:
        m = np.zeros((H, W), np.float32)
        cv2.fillPoly(m, [np.int32(np.array(poly) * [W, H])], 1.0)
        m = cv2.GaussianBlur(m, (0, 0), 3)
        img = img * (1 - m[..., None])
    rects = MOTION["boxes"].get(str(f))
    if rects and 1274 <= f <= 1284:
        for x0, y0, x1, y1 in rects:
            if (x1 - x0) * (y1 - y0) < 0.05:
                continue
            img[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 0
    return img


def streak(img, f):
    """The vertical smear that carries X into Y: as much smear as the reference frame has, as a share
    of its own sharp frames'."""
    t = MOTION["streak"].get(str(f))
    if t is None:
        return img
    sharp = np.median([MOTION["streak"][str(k)] for k in (1124, 1125, 1126, 1153, 1154, 1155)])
    rel = t / sharp
    if rel >= 0.92:
        return img

    def ratio(x):
        g = LK.lum(x)
        gx = np.abs(cv2.Sobel(g, cv2.CV_32F, 1, 0)).mean()
        gy = np.abs(cv2.Sobel(g, cv2.CV_32F, 0, 1)).mean()
        return gy / (gx + 1e-6)

    def smear(x, L):
        L = max(1, int(L))
        return cv2.filter2D(x, -1, np.ones((L, 1), np.float32) / L, borderType=cv2.BORDER_REFLECT101)
    t = ratio(img) * rel
    lo, hi = 1, 260
    for _ in range(9):
        mid = (lo + hi) / 2
        if ratio(smear(img, mid)) > t:
            lo = mid
        else:
            hi = mid
    return smear(img, hi)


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


def cut_blur(img, f, shot):
    """Smooth cuts: the first three frames of a shot arrive out of a zoom blur, the last two leave into one."""
    a, b = SHOTS[shot]
    c = SPEC.get(shot, {}).get("at", (0.5, 0.5))
    if f - a < 3:
        return radial_blur(img, 0.07 * (1 - (f - a) / 3), c, n=6)
    if b - f < 2:
        return radial_blur(img, 0.045 * (2 - (b - f)) / 2, c, n=6)
    return img


# ---------------------------------------------------------------- the words, drawn

_FONTS = {}


def font(name, px):
    key = (name, px)
    if key not in _FONTS:
        _FONTS[key] = ImageFont.truetype(os.path.join(FONTS, name), px)
    return _FONTS[key]


def cap_metrics():
    """The caption face's size and narrowing, from the reference's full line: its cap height and width."""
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
    # a soft dark backing under the words, so they hold 4.5 to 1 where they cross the bright robe
    back = cv2.GaussianBlur(cv2.dilate(al, np.ones((7, 7), np.uint8)), (0, 0), 4.0)
    img = img * (1 - np.clip(back * 1.6, 0, 0.92)[..., None])
    glow = cv2.GaussianBlur(al, (0, 0), 3.0) * 0.85
    img = LK.screen(img, np.clip(glow, 0, 1)[..., None] * 0.55)
    return img * (1 - al[..., None]) + 0.94 * al[..., None]


# ---------------------------------------------------------------- the finish

_VIG = {}


def finish(img, f):
    if "v" not in _VIG:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.hypot(xx / W - 0.5, yy / H - 0.5) / 0.7071
        _VIG["v"] = (1 - 0.32 * LK.smoothstep(0.45, 1.0, r))[..., None]
    img = img * _VIG["v"]
    L = LK.lum(img)
    hl = img * LK.smoothstep(0.62, 0.98, L)[..., None]
    bloom = cv2.GaussianBlur(hl, (0, 0), 12) * 0.22 + cv2.GaussianBlur(hl, (0, 0), 36) * 0.12
    img = LK.screen(np.clip(img, 0, 1), np.clip(bloom, 0, 1))
    rng = np.random.default_rng(f)
    img = img + rng.normal(0, 0.006, img.shape[:2])[..., None].astype(np.float32)
    return np.clip(img, 0, 1)


# ---------------------------------------------------------------- the frame

def frame(f):
    shot = shot_at(f)
    if f <= 434:
        img = intro(f)
    elif shot == "OUT":
        img = np.zeros((H, W, 3), np.float32)
    elif shot == "END":
        img = end_figure(min(f, 1310))
    elif shot == "AC":
        img = two_shot(f)
    else:
        kind = SPEC[shot]["kind"]
        img = card_shot(shot, f) if kind == "card" else layer_shot(shot, f)
        img = add_flakes(img, DUST, f, density=0.6, pan=camera(shot, f)[1:3], speed=0.35, colour=(0.92, 0.94, 1.0))
        if shot == "H":
            img = burst(img, f)
        if shot in ("X", "Y"):
            img = streak(img, f)
        img = cut_blur(img, f, shot)
    if shot != "OUT":
        img = finish(img, f)
    img = wipes(img, f)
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
    cache("santa_fig", lambda: santa_figure())
    for n in ORDER:
        sp = SPEC.get(n, {})
        if sp.get("kind") in ("layer", "collage"):
            subject(sp["sub"], n)
            if sp.get("kind") == "collage":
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
