"""Purify: the Santa edit. Santa, then St Nicholas, on the reference edit's own cut.

Every cut, flash, negative frame, wipe and camera move is on the reference's own
frame numbers (60 fps, 1387 frames, 1080 square), from motion_ref.json; every
shot wears the reference shot's tone and cast (grade_ref.json, look.py). The
pictures are public-domain works (art.json); the words are the reference's own
lines with "Santa" for its name, and the troparion of St Nicholas, verbatim.

  python fetch.py                              the pictures and faces, checked
  python render.py --stills 120,300,...  --out DIR
  python render.py --video OUT.mp4           silent master (sound is muxed after)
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
CACHE = os.path.join(ROOT, "cache-v10")
MOTION = json.load(open(os.path.join(HERE, "motion_ref.json")))
GRADE = json.load(open(os.path.join(HERE, "grade_ref.json")))

W = H = 1080
FPS = 60
N = 1387
SHOTS = {s["name"]: (s["from"], s["to"]) for s in MOTION["shots"]}
ORDER = [s["name"] for s in MOTION["shots"]]

# ---------------------------------------------------------------- the pictures, shot by shot
# pic: the file; c: the source point that lands at `at` (frame units) on the shot's first clean
# frame; w: how many source pixels the frame is wide there. The camera then moves it as the
# reference's camera moved.
OSLO, KHOL, SHIP = "oslo_zaraysk.jpg", "kholmogorets_1685.jpg", "kholmogorets_ship.jpg"
NAST, SINAI13, SINAI11, NOVG = "nast_1881.jpg", "wikiart_868807.jpg", "wikiart_868812.jpg", "wikiart_868823.jpg"
SANTA_PAD = (700, 450, 450, 300)   # top, left, right, bottom
PLAN = {
    "intro_santa":    dict(pic=NAST, c=(740 + 450, 390 + 700), w=1000, at=(0.62, 0.32)),  # Santa, where the helmet is
    "intro_nicholas": dict(pic=SINAI13, c=(440, 380), w=620, at=(0.58, 0.32)),   # "don't call me that"
    "A":  dict(pic=OSLO, c=(1610, 1090), w=520, at=(0.50, 0.42)),    # his face, close
    "B":  dict(pic=NOVG, c=(620, 1050), w=900, at=(0.50, 0.50)),     # the omophorion and the blessing hand
    "C":  dict(pic=SINAI11, c=(305, 300), w=380, at=(0.50, 0.42)),   # the eleventh-century face
    "D":  dict(pic=OSLO, c=(1610, 1350), w=1100, at=(0.50, 0.50)),   # half length, face and book
    "E":  dict(pic=OSLO, c=(1580, 1900), w=2100, at=(0.50, 0.50)),   # the whole figure, coming closer
    "F":  dict(pic=KHOL, c=(1000, 1250), w=1500, at=(0.50, 0.50)),   # standing in his arch (1685)
    "G":  dict(pic=OSLO, c=(343, 1743), w=470, at=(0.50, 0.50)),     # he fells the tree
    "H":  dict(pic=OSLO, c=(2850, 2336), w=470, at=(0.50, 0.50)),    # he stops the executioner's sword
    "I":  dict(pic=OSLO, c=(814, 3543), w=480, at=(0.50, 0.50)),     # the drowning man
    "J":  dict(pic=OSLO, c=(343, 2336), w=480, at=(0.50, 0.50)),     # at the door
    "K":  dict(pic=NOVG, c=(660, 1380), w=700, at=(0.50, 0.50)),     # the blessing hand and the Gospel
    "K2": dict(pic=SINAI13, c=(480, 1090), w=600, at=(0.50, 0.50)),  # the hand and the Gospel (Sinai)
    "L":  dict(pic=OSLO, c=(336, 3543), w=470, at=(0.50, 0.50)),     # the storm stilled
    "M":  dict(pic=SHIP, c=(1400, 2000), w=900, at=(0.50, 0.50)),    # the sail
    "N":  dict(pic=SHIP, c=(1425, 1530), w=2250, at=(0.50, 0.50)),   # the ships and the city
    "O":  dict(pic=KHOL, c=(1000, 900), w=700, at=(0.50, 0.50)),     # his face (1685)
    "P":  dict(pic=SHIP, c=(900, 2300), w=700, at=(0.50, 0.50)),     # dark water
    "Q":  dict(pic=OSLO, c=(2850, 1743), w=470, at=(0.50, 0.50)),    # he comes to the emperor in a dream
    "R":  dict(pic=OSLO, c=(1843, 3543), w=500, at=(0.50, 0.50)),    # a healing
    "R2": dict(pic=OSLO, c=(2000, 3500), w=330, at=(0.50, 0.50)),    # the same, closer
    "S":  dict(pic=OSLO, c=(1321, 3543), w=520, at=(0.50, 0.50)),    # among the people
    "T":  dict(pic=OSLO, c=(1400, 3450), w=340, at=(0.50, 0.50)),    # the same, closer
    "U":  dict(pic=OSLO, c=(2850, 3543), w=470, at=(0.50, 0.50)),    # his relics carried
    "V":  dict(pic=NOVG, c=(600, 640), w=520, at=(0.55, 0.45)),      # the Novgorod face, close
    "W":  dict(pic=NOVG, c=(600, 900), w=680, at=(0.50, 0.50)),      # the same, half length
    "X":  dict(pic=OSLO, c=(2850, 1147), w=470, at=(0.50, 0.50)),    # made bishop
    "Y":  dict(pic=OSLO, c=(870, 1100), w=470, at=(0.50, 0.50)),     # Christ gives him the Gospel
    "Z":  dict(pic=OSLO, c=(1580, 2000), w=2300, at=(0.50, 0.50)),   # the whole figure
    "Z2": dict(pic=OSLO, c=(1600, 1500), w=1300, at=(0.50, 0.50)),   # closer
    "AA": dict(pic=OSLO, c=(1300, 1350), w=900, at=(0.50, 0.50)),    # the hand raised, the face
    "AB": dict(pic=SINAI13, c=(440, 400), w=560, at=(0.42, 0.45)),   # the face, as at the start
    "AC": dict(pic="two", c=(850, 850), w=1080, at=(0.50, 0.50)),    # St Nicholas and, behind, Santa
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
CAP_BASE = 1012          # baseline
CAP_CAP = 49             # cap height
CAP_BOX = (950, 1038)    # the dark box's top and bottom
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

# ---------------------------------------------------------------- helpers

def load(name):
    im = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_COLOR)
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0


def shot_at(f):
    for n in ORDER:
        a, b = SHOTS[n]
        if a <= f <= b:
            return n
    return "OUT"


def cam_params(shot, f):
    """The reference camera at a (possibly fractional) frame: zoom, roll, drift."""
    a, b = SHOTS[shot]
    f = min(max(f, a), b)
    c = MOTION["cam"][shot]
    f0 = int(math.floor(f))
    f1 = min(f0 + 1, b)
    t = f - f0
    p0, p1 = np.array(c[str(f0)]), np.array(c[str(f1)])
    return p0 * (1 - t) + p1 * t


def from_params(s, r, tx, ty):
    cs, sn = s * math.cos(math.radians(r)), s * math.sin(math.radians(r))
    A = np.array([[cs, -sn], [sn, cs]])
    t = np.array([0.5 + tx, 0.5 + ty]) - A @ np.array([0.5, 0.5])
    return np.vstack([np.hstack([A, t[:, None]]), [0, 0, 1]])


NPIX = np.diag([W, H, 1.0])


def base(spec):
    a = W / spec["w"]
    cx, cy = spec["c"]
    fx, fy = spec["at"]
    return np.array([[a, 0, fx * W - a * cx], [0, a, fy * H - a * cy], [0, 0, 1.0]])


def T(shot, f):
    """Source pixels to frame pixels for this shot at frame f."""
    M = from_params(*cam_params(shot, f))
    return NPIX @ M @ np.linalg.inv(NPIX) @ base(PLAN[shot])


# ---------------------------------------------------------------- the grade, cached per shot

def two_shot():
    """St Nicholas (the Sinai icon) in front, Santa (Nast) behind him to the right, as the
    reference's last shot holds its hero and, behind, the face that haunts him."""
    C, o = 1700, 200    # the canvas, and the margin around the 1300 px layout, for the camera's drift
    nic = load(SINAI13)
    a = 330 / 300
    M = np.float32([[a, 0, o + 0.33 * 1300 - a * 440], [0, a, o + 0.44 * 1300 - a * 380]])
    left = cv2.warpAffine(nic, M, (C, C), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT101)
    san = load(NAST)
    b = 300 / 350
    M2 = np.float32([[b, 0, o + 0.77 * 1300 - b * 740], [0, b, o + 0.40 * 1300 - b * 390]])
    right = cv2.warpAffine(san, M2, (C, C), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT101)
    right = cv2.GaussianBlur(right, (0, 0), 3.5) * 0.85
    xs = np.linspace(0, 1, C)[None, :, None]
    m = np.clip((xs * C - o - 0.52 * 1300) / (0.12 * 1300), 0, 1)
    out = left * (1 - m) + right * m
    return out


def santa():
    """Nast's Santa cut from his paper (the paper would grade to a mottled grey) and set on a dark
    ground with a soft light above right, where the reference's lit wall is. Light as a soft pool."""
    img = load(NAST)
    h, w = img.shape[:2]
    a = cv2.imread(os.path.join(ROOT, "cutout_nast_alpha.png"), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB)
    paper = (lab[..., 0] > 86) & (np.hypot(lab[..., 1], lab[..., 2]) < 9)
    patch = np.zeros_like(paper)
    patch[240:360, 590:670] = True
    a[paper & patch] = 0
    # on a canvas wider than the picture (SANTA_PAD), so the opening's zoom out never reaches an edge
    pt, pl, pr, pb = SANTA_PAD
    Hc, Wc = h + pt + pb, w + pl + pr
    yy, xx = np.mgrid[0:Hc, 0:Wc].astype(np.float32)
    pool = np.exp(-((xx - (1180 + pl)) ** 2 + (yy - (120 + pt)) ** 2) / (2 * 430.0 ** 2))
    out = (0.05 + 0.55 * pool)[..., None] * np.ones(3, np.float32)
    fig = out[pt:pt + h, pl:pl + w]
    out[pt:pt + h, pl:pl + w] = img * a[..., None] + fig * (1 - a[..., None])
    # below the picture his figure would end in a hard line: the last rows run on downwards
    out[pt + h:] = out[pt + h - 1:pt + h]
    return out


def keep_red(graded_img, orig, c_lo=18, c_hi=35, hue=22, half=28, cap=26, gain=0.5):
    """The intro keeps one colour, as the reference keeps its red helmet: reds held at the helmet's
    own red (L* about 28, chroma up to 26, hue 13 degrees), all else as graded."""
    l0 = cv2.cvtColor(np.clip(orig, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    lg = cv2.cvtColor(np.clip(graded_img, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    a0, b0 = l0[..., 1], l0[..., 2]
    C0 = np.hypot(a0, b0)
    h0 = np.degrees(np.arctan2(b0, a0))
    dh = np.abs(((h0 - hue) + 180) % 360 - 180)
    w = LK.smoothstep(c_lo, c_hi, C0) * (1 - LK.smoothstep(half, half + 15, dh))
    w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 2.0)
    Ct = np.clip(C0 * gain, 0, cap)
    ht = np.radians(13)
    lg[..., 1] = lg[..., 1] * (1 - w) + Ct * np.cos(ht) * w
    lg[..., 2] = lg[..., 2] * (1 - w) + Ct * np.sin(ht) * w
    return np.clip(cv2.cvtColor(lg, cv2.COLOR_LAB2RGB), 0, 1)


def graded(shot):
    """The part of the shot's picture the camera ever shows, graded to the reference shot.
    Returns (image, offset in source pixels, upscale factor applied)."""
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f"{shot}.npz")
    if os.path.exists(path):
        z = np.load(path)
        return z["img"].astype(np.float32), tuple(z["off"]), float(z["k"])
    spec = PLAN[shot]
    if spec["pic"] == "two":
        img = two_shot()
    elif spec["pic"] == NAST:
        img = santa()
    else:
        img = load(spec["pic"])
    h, w = img.shape[:2]
    a, b = SHOTS[shot]
    pts = []
    corners = np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1]], float).T
    for f in range(a, b + 1):
        q = np.linalg.inv(T(shot, f)) @ corners
        pts.append(q[:2].T)
    pts = np.vstack(pts)
    x0, y0 = np.floor(pts.min(0) - 0.03 * spec["w"]).astype(int)
    x1, y1 = np.ceil(pts.max(0) + 0.03 * spec["w"]).astype(int)
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
    reg = np.ascontiguousarray(img[y0:y1, x0:x1], dtype=np.float32)
    if spec["pic"] != NAST:
        # the paint's cracks would read as grit under the reference's contrast: an edge-keeping smooth
        reg = cv2.bilateralFilter(reg, 0, 0.07, 2.2)
    orig = reg
    reg = LK.transfer(reg, GRADE[shot], sL=1.0, sab=1.0)
    if shot == "intro_santa":
        reg = keep_red(reg, orig)
    elif shot == "intro_nicholas":   # only the true reds of the icon (cheeks, lips), not its brown ground
        reg = keep_red(reg, orig, c_lo=34, c_hi=52, hue=24, half=12, cap=11, gain=0.25)
    # the frame shows this region at about W / spec["w"]: upscale before the warp, with a little
    # sharpening, so the magnified scenes keep their line
    k = max(1.0, min(2.5, W / spec["w"]))
    if k > 1.2:
        reg = cv2.resize(reg, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
        bl = cv2.GaussianBlur(reg, (0, 0), 1.2 * k)
        reg = np.clip(reg + 0.45 * (reg - bl), 0, 1)
    else:
        k = 1.0
    np.savez(path, img=reg.astype(np.float16), off=np.array([x0, y0]), k=k)
    return reg, (x0, y0), k


# ---------------------------------------------------------------- one frame of picture

def picture(shot, f):
    reg, (ox, oy), k = graded(shot)
    S = np.array([[1 / k, 0, ox], [0, 1 / k, oy], [0, 0, 1.0]])   # region pixels to source pixels
    a, b = SHOTS[shot]
    Tf = T(shot, f) @ S
    # motion blur: the reference's footage runs at 30 frames a second inside 60, each of its frames
    # blurred over a thirtieth of a second, so ours is blurred over the two frames before it: one
    # sample for each 4 px the frame's corners travel in that time, up to thirteen
    n = 1
    span = min(2, f - a)
    if span > 0:
        Tp = T(shot, f - span) @ S
        corners = np.array([[0, 0, 1], [W, 0, 1], [0, H, 1], [W, H, 1], [W / 2, H / 2, 1]], float).T
        q = np.linalg.inv(Tf) @ corners
        travel = np.abs((Tp @ q - corners)[:2]).max()
        n = int(min(13, max(1, math.ceil(travel / 4))))
    if n == 1:
        return cv2.warpAffine(reg, Tf[:2], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT101)
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(n):
        t = f - span + span * (i + 1) / n
        acc += cv2.warpAffine(reg, (T(shot, t) @ S)[:2], (W, H), flags=cv2.INTER_LINEAR,
                              borderMode=cv2.BORDER_REFLECT101)
    return acc / n


_CUT = {}


def end_figure(f):
    """The end: St Nicholas standing on black (the Oslo figure, cut from its ground), placed and
    grown as the reference's figure walks toward the camera."""
    if "fig" not in _CUT:
        path = os.path.join(CACHE, "end_figure.npz")
        if os.path.exists(path):
            z = np.load(path)
            _CUT["fig"] = (z["rgb"].astype(np.float32), z["a"].astype(np.float32), tuple(z["box"]))
        else:
            src = load(OSLO)
            x0, y0, x1, y1 = 780, 780, 2420, 3250
            rgb = src[y0:y1, x0:x1]
            a = cv2.imread(os.path.join(ROOT, "cutout_oslo_alpha.png"), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
            # the halo goes with him: a disc behind the head
            yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
            halo = np.clip((212 - np.hypot(xx - (1600 - x0), yy - (1062 - y0))) / 3, 0, 1)
            a = np.maximum(a, halo)
            m = a > 0.5
            g = LK.transfer(rgb, GRADE["END_figure"], sL=1.0, sab=1.0)
            ys, xs = np.where(m)
            box = (xs.min(), ys.min(), xs.max(), ys.max())
            np.savez(path, rgb=g.astype(np.float16), a=a.astype(np.float16), box=np.array(box))
            _CUT["fig"] = (g, a, box)
    rgb, a, (bx0, by0, bx1, by1) = _CUT["fig"]
    keys = sorted(int(k) for k in MOTION["end"])
    fk = min(keys, key=lambda k: abs(k - f))
    x0, y0, x1, y1 = MOTION["end"][str(fk)]
    # by the shoulders: the reference's box holds arms that hang about 1.3 times the shoulders wide;
    # the Oslo figure's phelonion is 700 px across the shoulders (its arms reach out wider)
    s = ((x1 - x0) * W / 1.3) / 700.0
    tx = (x0 + x1) / 2 * W - s * (1600 - 780)
    ty = y0 * H - s * by0
    M = np.float32([[s, 0, tx], [0, s, ty]])
    fg = cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    al = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
    return fg * al


# ---------------------------------------------------------------- the reference's finish

def tone_match(img, key, mask=None):
    """The frame's lightness held to the reference shot's: its L* quantiles mapped onto the shot's,
    the picture's own fine detail kept."""
    lab = cv2.cvtColor(np.clip(img, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    L = lab[..., 0]
    sel = L[mask] if mask is not None else L.ravel()
    if sel.size < 500:
        return img
    ours = np.percentile(sel, np.linspace(0, 100, 1001)) + np.arange(1001) * 1e-5
    Lm = np.interp(L, ours, np.asarray(GRADE[key]["Lq"])).astype(np.float32)
    base = cv2.GaussianBlur(L, (0, 0), 2)
    Lm = cv2.GaussianBlur(Lm, (0, 0), 2) + (L - base)
    lab[..., 0] = np.clip(Lm, 0, 100)
    out = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
    if mask is not None:
        out = np.where(mask[..., None], out, img)
    return out


def finish(img, f, key, mask=None):
    L = LK.lum(img)
    hl = img * LK.smoothstep(0.55, 0.95, L)[..., None]
    bloom = cv2.GaussianBlur(hl, (0, 0), 10) * 0.30 + cv2.GaussianBlur(hl, (0, 0), 32) * 0.18
    img = LK.screen(np.clip(img, 0, 1), np.clip(bloom, 0, 1))
    img = cv2.GaussianBlur(img, (0, 0), 0.6)
    img = tone_match(img, key, mask)
    rng = np.random.default_rng(f)
    img = img + rng.normal(0, 0.008, img.shape[:2])[..., None].astype(np.float32)
    return np.clip(img, 0, 1)


def burst(img, f):
    """The muzzle flash of shot H, as a soft pool of white light where the reference's is."""
    b = MOTION["burst"].get(str(f))
    if not b:
        return img
    x, y, s = b
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d2 = (xx - x * W) ** 2 + (yy - y * H) ** 2
    core, halo = max(0.03, 0.70 * s) * W, max(0.06, 1.40 * s) * W
    g = 0.38 * np.exp(-d2 / (2 * core * core)) + 0.42 * np.exp(-d2 / (2 * halo * halo))
    return LK.screen(img, np.clip(g, 0, 1)[..., None] * np.ones(3, np.float32))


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
    """The vertical smear that carries X into Y: as much smear as the reference frame has."""
    t = MOTION["streak"].get(str(f))
    if t is None:
        return img
    # the reference's smear as a share of its own sharp frames' (1124 to 1126 before, 1153 to 1155 after),
    # applied to ours as the same share of our own picture's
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
        k = np.ones((L, 1), np.float32) / L
        return cv2.filter2D(x, -1, k, borderType=cv2.BORDER_REFLECT101)
    r0 = ratio(img)
    t = r0 * rel
    lo, hi = 1, 260
    for _ in range(9):
        mid = (lo + hi) / 2
        if ratio(smear(img, mid)) > t:
            lo = mid
        else:
            hi = mid
    return smear(img, hi)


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
        px = 80
        fnt = font("Tinos-Italic.ttf", px)
        capb = fnt.getbbox("I")
        cap_h = capb[3] - capb[1]
        px = int(round(80 * CAP_CAP / cap_h))
        fnt = font("Tinos-Italic.ttf", px)
        wfull = fnt.getlength(CAP_FULL)
        _FONTS["cap"] = (px, (CAP_SPAN[1] - CAP_SPAN[0]) / wfull)
    return _FONTS["cap"]


def caption_layer(text):
    """The words on their dark box, as (rgb, alpha) for the whole frame."""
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
    # the box: from the ink's own extent, a little beyond it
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
    sx = SUB_SX
    w0 = int(math.ceil(fnt.getlength(SUBTITLE))) + 8
    tile = Image.new("L", (w0, px * 2), 0)
    ImageDraw.Draw(tile).text((4, 0), SUBTITLE, font=fnt, fill=255)
    tw = int(round(w0 * sx))
    tile = tile.resize((tw, px * 2), Image.LANCZOS)
    al = np.zeros((H, W), np.float32)
    x0 = int(round(541 - tw / 2))
    y0 = SUB_BASE - fnt.getmetrics()[0]
    al[y0:y0 + px * 2, x0:x0 + tw] = np.asarray(tile).astype(np.float32) / 255
    # a soft dark backing under the words, so they hold 4.5 to 1 where they cross the bright robe
    # (the reference's words sit on black; ours cross the figure), then the reference's white glow
    back = cv2.GaussianBlur(cv2.dilate(al, np.ones((7, 7), np.uint8)), (0, 0), 4.0)
    img = img * (1 - np.clip(back * 1.6, 0, 0.92)[..., None])
    glow = cv2.GaussianBlur(al, (0, 0), 3.0) * 0.85
    img = LK.screen(img, np.clip(glow, 0, 1)[..., None] * 0.55)
    return img * (1 - al[..., None]) + 0.94 * al[..., None]


# ---------------------------------------------------------------- the frame

def frame(f):
    shot = shot_at(f)
    if shot == "OUT":
        img = np.zeros((H, W, 3), np.float32)
    elif shot == "END":
        img = end_figure(min(f, 1310))
    else:
        img = picture(shot, f)
    if shot == "H":
        img = burst(img, f)
    if shot == "X" or shot == "Y":
        img = streak(img, f)
    if shot == "END":
        g = LK.lum(img)
        img = finish(img, f, "END_figure", cv2.GaussianBlur(g, (0, 0), 3) > 20 / 255)
    elif shot != "OUT":
        img = finish(img, f, shot)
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
    """Build every shot's graded picture once, before the frames are shared out."""
    for n in ORDER:
        if n in PLAN:
            graded(n)
    end_figure(1300)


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
