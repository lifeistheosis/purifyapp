"""Promo edit 6, "The eyes": a reference copied 1:1, with art of the Fall of Constantinople.

His word, 2026-12-01: "copy this edit 1:1 ensure ITS 1:1. effects, transition, etc. the theme here is the fall of
Constantinople. use art that depics the fall. and at the end pug it in that you can read about it in purify".
The reference is @v.f.x.007's "The Eyes Chico" (tiktok.com/@v.f.x.007/video/7714232767038426399): 15 s, 1920x1080
at 15 fps. Every frame below is placed on the reference's own frame numbers, measured from it (RECORD.md): its
black open, the painting that fades in under "THE EYES", the white frames, the eye strips two frames each, the
smoke, the face that turns and closes in under "NEVER LIE" with the band of eyes above it, the flicker, the
dissolves, the smear, the burn and the white flash into "THAT SCAR ON YOUR", the repeat, the fade.

Where it is not the reference's, by his rules: the reference's two eased zooms run at one steady speed with the
same start, end and length (CLAUDE.md, "No bounce"); the type is DM Sans; and after its last black frame it holds
1.5 s longer on the line that the Fall can be read in Purify (its page: purifyapp.net/history/fall-of-constantinople).

  python3 docs/plans/promo-edits/edit-6/edit.py            # render the master
  python3 docs/plans/promo-edits/edit-6/edit.py --frames   # check frames only
"""
import json
import math
import os
import subprocess
import sys
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-6")
ART = os.path.join(WORK, "art")
OUT = os.path.join(WORK, "out")
FONT_PATH = os.path.join(ROOT, ".promo", "edit-5", "assets", "DMSans-var.ttf")
REF = os.path.join(WORK, "ref.mp4")
W, H, FPS = 1920, 1080, 15
N_REF = 225          # the reference's frames
N = 248              # ours: the reference, then the line about Purify held to 16.53 s
RNG = np.random.default_rng(6)


# ------------------------------------------------------------------ matrices
def sim(s=1.0, deg=0.0, tx=0.0, ty=0.0):
    """A similarity as the reference was measured: x' = s R x + t, in frame pixels (y down)."""
    r = math.radians(deg)
    return np.array([[s * math.cos(r), -s * math.sin(r), tx], [s * math.sin(r), s * math.cos(r), ty], [0, 0, 1]])


def place(scale, src, dst):
    return np.array([[scale, 0, dst[0] - scale * src[0]], [0, scale, dst[1] - scale * src[1]], [0, 0, 1]])


def warp(img, m):
    return cv2.warpAffine(img, m[:2], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0)


# ------------------------------------------------------------------ pictures
_cache = {}


def art(name):
    if name not in _cache:
        im = Image.open(os.path.join(ART, name + ".jpg")).convert("RGB")
        _cache[name] = np.asarray(im).astype(np.float32) / 255
    return _cache[name]


def grade(x, sat=0.55, warm=0.05, contrast=1.1, lift=0.0):
    lum = x @ np.float32([0.2126, 0.7152, 0.0722])
    x = lum[..., None] + (x - lum[..., None]) * sat
    x = x * np.float32([1 + warm, 1.0, 1 - warm])
    x = (x - 0.5) * contrast + 0.5 + lift
    return np.clip(x, 0, 1)


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
RAD = np.sqrt(((XX - W / 2) / (W / 2)) ** 2 + ((YY - H / 2) / (H / 2)) ** 2) / math.sqrt(2)
VIGNETTE = (1 - 0.5 * np.clip(RAD, 0, 1) ** 1.6)[..., None]
LEFT_DARK = np.clip((XX - 120) / 820, 0, 1) ** 1.4  # the face shots fall to black on the left, under the words
LEFT_DARK = LEFT_DARK[..., None]


def finish(x, soft=True, grain=0.03):
    """The reference's film: vignette, softness, grain at its frame rate. The eye strips keep their detail (soft=False):
    his word, 2026-12-02, "very high quality art of the eyes in every frame you use for that part"."""
    x = x * VIGNETTE
    if soft:
        x = cv2.GaussianBlur(x, (0, 0), 0.7)
    x = x + RNG.normal(0, grain, (H, W, 1)).astype(np.float32)
    return np.clip(x, 0, 1)


def smoke(seed, scale=1.0):
    r = np.random.default_rng(seed)
    acc = np.zeros((H, W), np.float32)
    for k, amp in ((8, 1.0), (16, 0.5), (32, 0.25), (64, 0.12)):
        n = r.random((k * 9 // 16 + 2, k + 2)).astype(np.float32)
        acc += amp * cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC)
    acc = cv2.GaussianBlur(acc, (0, 0), 18 * scale)
    acc = (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)
    blob = np.clip(1 - RAD * 1.6, 0, 1)
    return np.clip((acc - 0.45) * 2.2, 0, 1) * blob


SMOKE_A, SMOKE_B = smoke(11), smoke(12, 1.4)


def hblur(x, k):
    k = int(k)
    if k < 3:
        return x
    k += 1 - k % 2
    return cv2.filter2D(x, -1, np.full((1, k), 1.0 / k, np.float32))


def shift_x(x, dx):
    if dx == 0:
        return x
    if dx > 0:
        return np.concatenate([np.repeat(x[:, :1], dx, axis=1), x[:, :-dx]], axis=1)
    dx = -dx
    return np.concatenate([x[:, dx:], np.repeat(x[:, -1:], dx, axis=1)], axis=1)


def light_dissolve(a, b, t, peak=0.55):
    """A dissolve through light: the pictures' own highlights swell softly and the next picture arrives inside that
    light, which is fullest halfway and then gone. Both pictures stay sharp; nothing moves. His word, 2026-12-02, on
    the trail that stood here: "make a better transition effect here (stop using that specific one from now on)"."""
    t = float(np.clip(t, 0, 1))
    x = mix(a, b, float(np.clip((t - 0.25) / 0.5, 0, 1)))
    k = peak * math.sin(math.pi * t)
    glow = cv2.GaussianBlur(np.clip(x - 0.45, 0, 1), (0, 0), 30) * 2.2
    return np.clip(x + k * (glow + 0.3), 0, 1)


def _burn_field():
    r = np.random.default_rng(21)
    acc = np.zeros((H, W), np.float32)
    for k, amp in ((6, 1.0), (12, 0.5), (24, 0.25), (48, 0.12)):
        n = r.random((k * 9 // 16 + 2, k + 2)).astype(np.float32)
        acc += amp * cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC)
    acc = cv2.GaussianBlur(acc, (0, 0), 10)
    return (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)


BURN_FIELD = _burn_field()


def burn(a, b, t):
    """Smoke burns through from a to b, the brightest places of a (the cannon fire) first, along a soft warm edge."""
    lum = a @ np.float32([0.2126, 0.7152, 0.0722])
    field = 0.6 * BURN_FIELD + 0.4 * (1 - lum)
    m = np.clip((t - field) / 0.12 + 0.5, 0, 1)[..., None]
    edge = np.exp(-((field - t) / 0.045) ** 2)[..., None] * 0.22
    return np.clip(a * (1 - m) + b * m + edge * np.float32([1.0, 0.82, 0.58]), 0, 1)


def mix(a, b, t):
    return a * (1 - t) + b * t


# ------------------------------------------------------------------ the shots
def s1(f):
    """The fallen in Benjamin-Constant's foreground: fades in, draws back and slides, as the reference's first painting."""
    m = place(2.885, (600, 1700), (760, 430))
    for _ in range(max(0, f - 8)):
        m = sim(0.9938, 0, 6.6, 3.2) @ m
    return grade(warp(art("bc-1920"), m), sat=0.6, warm=0.06, contrast=1.15)


# His word, 2026-12-02, on the Constantine scene: "can you make it more linear and impactful rather than a slow pace for
# that scene". One steady move for the whole shot (3.00 to 4.60 s), where the reference's pan, its turn and a stop under
# the flicker had been: from a little wider, his eyes pushed in on at one rate, turning at one rate, drifting right.
S4_START, S4_ZOOM, S4_TURN, S4_DRIFT = 0.8, 1.0236, 0.29, (8.3, 1.7)


def emperor():
    """Constantine XI, the last emperor, in Photios Kontoglou's icon: his choice (2026-12-02). Nothing in it is redrawn."""
    return art("kontoglou")


ICON_EYES, ICON_SCALE = (470, 300), 2.7     # Kontoglou's icon: the point between the eyes, and its scale
REAL_EYES, REAL_SCALE = (548, 272), 1.45    # the realistic portrait he sent, sized so the two faces match
FACE_AT = (1000, 420)                      # where the eyes start; the turn carries them right, so they land in frame
SWITCH = 54                                 # the black-and-white frame where the icon gives way, mid-turn (3.60 s)
ICON_BARS = (52, 53)                        # the white bars across the icon on the song's hit before it (3.47, 3.53 s)


def warp_ext(img, m):
    """A warp whose picture runs on past its edges (the portrait's plain ground), so the turn never shows a corner."""
    return cv2.warpAffine(img, m[:2], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def s4_moves(f):
    """The move, the same for both faces, so it runs straight on through the switch: each frame his eyes travel the
    same distance, the picture grows by the same ratio and turns by the same angle, from 3.00 s to the cut."""
    k = min(max(f, 45), 69) - 45
    ex, ey = FACE_AT[0] + S4_DRIFT[0] * k, FACE_AT[1] + S4_DRIFT[1] * k

    def at(scale, eyes):
        m = sim(scale * S4_START * S4_ZOOM ** k, S4_TURN * k)
        return np.array([[1, 0, ex], [0, 1, ey], [0, 0, 1]]) @ m @ np.array([[1, 0, -eyes[0]], [0, 1, -eyes[1]], [0, 0, 1]])

    return at(ICON_SCALE, ICON_EYES), at(REAL_SCALE, REAL_EYES)


def s4(f):
    """Constantine XI under NEVER LIE: Kontoglou's icon closes in and turns; the white bars cross it on the beat, one
    black-and-white frame of his silhouette takes it, and the realistic portrait he sent comes out of it, still on the
    same turn (his word, 2026-12-02, on the ring that had opened the portrait out of the icon's eyes: "I don't like this
    specific transition remove it and stick to the black and white transition one")."""
    mi, mr = s4_moves(f)
    if f < SWITCH:
        x = grade(warp(emperor(), mi), sat=0.6, warm=0.03, contrast=1.15) * 0.85  # the gold, eased into the dark
    else:
        x = s4_real(f, mr)
    return x * LEFT_DARK


def real_portrait():
    """The realistic portrait he sent. Its file's top row is black, and the turn ran it on past the edge as a dark wedge
    across the top of the frame; the row below takes its place, so the plain ground runs on instead."""
    if "constantine-real-clean" not in _cache:
        x = art("constantine-real").copy()
        x[0] = x[1]
        _cache["constantine-real-clean"] = x
    return _cache["constantine-real-clean"]


def constantine_mask():
    """The realistic Constantine cut out (rembg, isnet-general-use, made once into constantine-real-mask.png)."""
    if "constantine-mask" not in _cache:
        path = os.path.join(ART, "constantine-real-mask.png")
        if not os.path.exists(path):
            from rembg import new_session, remove
            remove(Image.open(os.path.join(ART, "constantine-real.jpg")).convert("RGB"),
                   session=new_session("isnet-general-use"), only_mask=True).save(path)
        m = np.asarray(Image.open(path).convert("L")).astype(np.float32) / 255
        _cache["constantine-mask"] = cv2.GaussianBlur(np.clip((m - 0.1) / 0.8, 0, 1), (0, 0), 1.2)[..., None].repeat(3, 2)
    return _cache["constantine-mask"]


# His word, 2026-12-02, on the realistic Constantine under NEVER LIE: "add an effect/filter to him and a better colored
# background and shadow effect (and maybe change that background to like the woods or something and then change it into
# a fire)". One photograph does both: pines at night against the smoke of the Lick Fire (Umatilla National Forest, 2021),
# first graded cold, woods in a blue mist, then burning through on the song's hits into the fire itself.
BURN_AT = {59: 0.42, 60: 0.62, 61: 0.84}    # the woods burn into the fire (3.93 to 4.07 s; the hits at 3.97 and 4.15 s)


def fire_amount(f):
    """How far the fire has taken the ground, for the light it throws on him."""
    if f < 59:
        return 0.0
    return float(np.clip((BURN_AT.get(f, 1.3) - 0.3) / 0.6, 0, 1))


def woods_and_fire():
    """The photograph twice: as cold woods in a blue mist (its glow and flames held down), and as the fire it is."""
    if "woods" not in _cache:
        img = art("forest-fire")
        lum = img @ np.float32([0.2126, 0.7152, 0.0722])
        mist = 0.5 * np.tanh(lum / 0.5) * 0.8
        _cache["woods"] = (mist[..., None] * np.float32([0.58, 0.84, 1.0])).astype(np.float32)
        _cache["fire"] = grade(img, sat=1.0, warm=0.04, contrast=1.12).astype(np.float32)
    return _cache["woods"], _cache["fire"]


def ground_move(f):
    """The ground behind him: the brightest smoke behind his head, closing in slower than he does and sliding the other
    way at one steady speed, so the woods and the fire run past behind him."""
    h, w = art("forest-fire").shape[:2]
    m = place(2.4 * 960 / w, (w * 0.55, h * 0.35), (1150, 400))
    k = max(0, f - SWITCH)
    z = 1.01 ** k
    return sim(z, 0, (1 - z) * 1250 - 18.0 * k, (1 - z) * 420) @ m


def real_cutout():
    """The realistic Constantine lifted off his pale yellow ground: the colour at his edges is carried out from just
    inside them, so no rim of the old ground shows against the woods. Made once."""
    if "real-cutout" not in _cache:
        img = real_portrait()
        constantine_mask()
        m = np.asarray(Image.open(os.path.join(ART, "constantine-real-mask.png")).convert("L")).astype(np.float32) / 255
        core = (m > 0.96).astype(np.float32)
        fill = cv2.GaussianBlur(img * core[..., None], (0, 0), 4)
        fill = fill / np.maximum(cv2.GaussianBlur(core, (0, 0), 4), 1e-3)[..., None]
        w = np.clip((m - 0.88) / 0.08, 0, 1)[..., None]
        _cache["real-cutout"] = np.clip(img * w + fill * (1 - w), 0, 1).astype(np.float32)
    return _cache["real-cutout"]


def s4_real(f, mr):
    """Him graded and lit, his shadow behind him, on the cold woods that burn into the fire (his word, above)."""
    fire = fire_amount(f)
    m = warp_ext(constantine_mask(), mr)[..., :1]
    fig = grade(warp_ext(real_cutout(), mr), sat=0.72, warm=0.02, contrast=1.3)
    # the filter: shadows cooled toward the woods, highlights warmed, his detail drawn up
    lum = (fig @ np.float32([0.2126, 0.7152, 0.0722]))[..., None]
    fig = fig + np.clip(1 - 2 * lum, 0, 1) * np.float32([-0.03, 0.0, 0.035])
    fig = fig + np.clip(2 * lum - 1, 0, 1) * np.float32([0.04, 0.015, -0.03])
    fig = fig + 0.35 * (fig - cv2.GaussianBlur(fig, (0, 0), 10))
    fig = fig * (0.95 - 0.15 * fire)  # the fire behind him puts his face in shadow
    # the ground: the cold woods, burning through into the fire
    woods, flames = woods_and_fire()
    mg = ground_move(f)
    gw = cv2.GaussianBlur(warp_ext(woods, mg), (0, 0), 1.6)
    gf = cv2.GaussianBlur(warp_ext(flames, mg), (0, 0), 1.2)
    if f < 59:
        ground = gw
    elif f in BURN_AT:
        ground = burn(gw, gf, BURN_AT[f])
    else:
        ground = gf
    # his shadow on it, thrown back and to the right by the light on his face, softer once the fire is behind him
    shadow = cv2.GaussianBlur(shift_x(m[..., 0], 70), (0, 0), 28)
    shadow = np.concatenate([np.zeros((40, W), np.float32), shadow[:-40]], axis=0)[..., None]
    ground = ground * (1 - (0.6 - 0.35 * fire) * shadow)
    # the light on his edges: cold from the mist, then the fire behind him, strongest where it burns brightest
    rim = np.clip(2 * (m[..., 0] - cv2.GaussianBlur(m[..., 0], (0, 0), 8)), 0, 1)[..., None] * m
    wrap = np.clip(m[..., 0] - cv2.GaussianBlur(m[..., 0], (0, 0), 30), 0, 1)[..., None] * m
    glow = np.clip(cv2.GaussianBlur(gf @ np.float32([0.2126, 0.7152, 0.0722]), (0, 0), 35) * 2.2, 0, 1)[..., None]
    fig = fig + rim * (1 - fire) * 0.2 * np.float32([0.55, 0.7, 0.9])
    fig = fig + (rim * 1.1 + wrap * 0.45) * fire * glow * np.float32([1.0, 0.56, 0.22])
    return np.clip(ground * (1 - m) + np.clip(fig, 0, 1) * m, 0, 1)


def s4_silhouette(f):
    """His word, 2026-12-02: "add that same effect honestly to constantine". The reference's flicker frames become his
    white silhouette on black, framed and turning exactly as his face."""
    _, mr = s4_moves(f)
    return warp_ext(constantine_mask(), mr) * 0.92


KNIGHT = os.path.join(ART, "fallen-knight.jpg")
KNIGHT_MASK = os.path.join(ART, "fallen-knight-mask.png")
# His word, 2026-12-02: "can you make it bigger they are too small on the bottom right. make it move too (zoomed in on
# the killer and then that flash effect to the guy down) (fyi the same flash effect you do on the text at the outro)".
# Two close shots in turn, each one steady push (the men faster than the wall), joined by the outro's white bars.
KILLER = dict(base=place(1.6, (365, 565), (1300, 300)), p=(365, 650), f0=131, n=17, fg=(1.08, -0.8), bg=(1.04, -0.3))
FALLEN = dict(base=place(1.8, (790, 1255), (1612, 650)), p=(800, 1260), f0=148, n=21, fg=(1.06, -0.6), bg=(1.03, -0.25))
BARS_AT = (147, 148)  # the white bars; the man on the ground is under the second
FLASH_EDGE = np.clip(np.clip(np.sqrt(((XX - 1350) / 1100) ** 2 + ((YY - 620) / 700) ** 2), 0, 1) ** 2.0 * 2.2, 0, 1)[..., None]
_knight = {}


def knight():
    """His painting (2026-12-02): an Ottoman soldier over a fallen knight, the emperor's regalia on the ground. The two
    men are lifted off the wall by a cut-out (rembg, isnet-general-use, made once into fallen-knight-mask.png); the wall
    behind them is filled in so it can move on its own."""
    if not _knight:
        if not os.path.exists(KNIGHT_MASK):
            from rembg import new_session, remove
            remove(Image.open(KNIGHT).convert("RGB"), session=new_session("isnet-general-use"), only_mask=True).save(KNIGHT_MASK)
        img = art("fallen-knight")
        m = np.asarray(Image.open(KNIGHT_MASK).convert("L")).astype(np.float32) / 255
        m = cv2.GaussianBlur(np.clip((m - 0.1) / 0.8, 0, 1), (0, 0), 1.2)
        hole = cv2.dilate((m > 0.05).astype(np.uint8), np.ones((15, 15), np.uint8)) * 255
        bg = cv2.inpaint((img * 255).astype(np.uint8), hole, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
        _knight.update(fg=img, mask=m[..., None].repeat(3, 2), bg=bg)
    return _knight


def knight_moves(f):
    """The shot's camera at frame f: close on the killer, then close on the man on the ground (from f149). Each push keeps
    the same ratio every frame, so nothing eases or lands; the wall moves less than the men, for depth."""
    shot = KILLER if f < BARS_AT[1] else FALLEN  # the cut happens under the second frame of bars
    k = max(0, min(f - shot["f0"], shot["n"]))
    px, py = shot["p"]
    out = []
    for total, drift in (shot["bg"], shot["fg"]):
        sc = total ** (k / shot["n"])
        mz = np.array([[sc, 0, px - sc * px], [0, sc, py - sc * py], [0, 0, 1]])
        out.append(sim(1, 0, drift * k, 0) @ shot["base"] @ mz)
    return out


def s9(f):
    """Under THAT SCAR ON YOUR (his word, 2026-12-02: "crop or shadow the background of the guy on the ground and the guy
    standing and ensure his sword is in the frame and make a cool animation with a linear movement effect")."""
    L = knight()
    mb, mf = knight_moves(f)
    edge = (mb @ np.array([0.0, 0.0, 1.0]))[0]  # the painting's left edge, which melts into the black under the words
    fade = (np.clip((XX - edge) / 380, 0, 1) ** 1.2)[..., None]
    bg = cv2.GaussianBlur(grade(warp(L["bg"], mb), sat=0.5, warm=0.05, contrast=1.1), (0, 0), 2.5) * 0.28 * fade * LEFT_DARK
    fg = grade(warp(L["fg"], mf), sat=0.6, warm=0.05, contrast=1.15)
    a = warp(L["mask"], mf)
    return fg * a + bg * (1 - a)


def s9_silhouette(f):
    """His word, 2026-12-02, on the cut-out's matte: "this effect looks so cool can you incorporate that?". The two men
    as white silhouettes on black, framed and moving exactly as the painting."""
    _, mf = knight_moves(f)
    return warp(knight()["mask"], mf) * 0.92


def bars_wide(x):
    """The outro's white bars, laid across the picture: the flash from the killer to the man on the ground."""
    for _ in range(9):
        h = int(RNG.integers(10, 34))
        yy = int(RNG.integers(60, H - 60 - h))
        ww = int(RNG.integers(160, 900))
        xx = int(RNG.integers(560, W - ww))
        x[yy:yy + h, xx:xx + ww] = 1.0
    return x


def s5():
    """A fallen defender, arm thrown out, in Benjamin-Constant's foreground: grey, still, in smoke. Kept at his word
    (2026-12-02, on a screenshot of it: "the images are perfect btw keep these specific ones")."""
    x = grade(warp(art("bc-1920"), place(2.6, (1540, 1900), (960, 540))), sat=0.25, warm=0.04, contrast=1.15)
    return np.clip(x * 0.9 + 0.15 * SMOKE_B[..., None], 0, 1)


def s10():
    """The repeat of the fallen figure: a dead elder against the wall in Benjamin-Constant's foreground, grey, still, in
    smoke. His word on the relief that stood here, 2026-12-02: "new image for this one"."""
    x = grade(warp(art("bc-1920"), place(3.0, (1600, 1580), (960, 540))), sat=0.25, warm=0.04, contrast=1.15)
    return np.clip(x * 0.9 + 0.15 * SMOKE_B[..., None], 0, 1)


def s6():
    """The breach: an engraving of the storming of the walls."""
    return grade(warp(art("fall-comma"), place(1.0, (960, 1240), (960, 540))), sat=1.0, warm=0.08, contrast=1.05, lift=-0.08)


# His word, 2026-12-02, on the burn into the gold-crowned rider at 6 s: "make the effects have more depth for this specific
# part rather than that". Each painting is given its depth (Depth Anything V2 small, Apache-2.0, run once on the crop that
# shows: bright is near), so the camera can move through it: the near parts come forward faster than the far ones.
RIDER_DEPTH = ("rider-depth.png", (0, 400))     # its file, and where its crop sits in bc-1920
BREACH_DEPTH = ("breach-depth.png", (0, 600))   # in fall-comma
RIDER_AT = 93                                   # the rider's move is counted from here, where he is first seen clear


def depth_of(name, shape, file, off):
    """A painting's depth map, laid over the whole picture (its edges run on), softened so nothing tears."""
    key = "depth-" + name
    if key not in _cache:
        d = np.asarray(Image.open(os.path.join(ART, file))).astype(np.float32) / 65535
        h, w = shape[:2]
        full = cv2.copyMakeBorder(d, off[1], max(0, h - off[1] - d.shape[0]), off[0], max(0, w - off[0] - d.shape[1]),
                                  cv2.BORDER_REPLICATE)[:h, :w]
        _cache[key] = cv2.GaussianBlur(full, (0, 0), 5)
    return _cache[key]


def view3d(img, depth, m0, k, centre, near, far, slide=(0.0, 0.0)):
    """The picture as a scene: k frames into the move, each point has grown about the centre by (1 + far) a frame if it
    is far and (1 + near) if near, and slid by `slide` px a frame for its nearness. One steady speed for each depth."""
    inv = np.linalg.inv(m0)
    cx, cy = centre
    d = np.full((H, W), 0.5, np.float32)
    for _ in range(3):  # find, for each pixel of the frame, the point of the picture at its own depth
        sc = (1 + far + (near - far) * d) ** k
        px = cx + (XX - cx - slide[0] * k * d) / sc
        py = cy + (YY - cy - slide[1] * k * d) / sc
        u = (inv[0, 0] * px + inv[0, 1] * py + inv[0, 2]).astype(np.float32)
        v = (inv[1, 0] * px + inv[1, 1] * py + inv[1, 2]).astype(np.float32)
        d = cv2.remap(depth, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    x = cv2.remap(img, u, v, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    far_w = (np.clip(1 - 1.6 * d, 0, 1) * 0.85)[..., None]  # the far parts a little out of focus, and hazed
    x = x * (1 - far_w) + cv2.GaussianBlur(x, (0, 0), 2.4) * far_w
    return x * (1 - 0.1 * (1 - d[..., None])) + np.float32([0.5, 0.45, 0.4]) * 0.1 * (1 - d[..., None])


def s6_3d(f):
    """The breach, in depth: the camera pushes into it, the storming crowd below coming on faster than the walls."""
    img = art("fall-comma")
    x = view3d(img, depth_of("breach", img.shape, *BREACH_DEPTH), place(1.0, (960, 1240), (960, 540)), f - 84,
               (960, 470), near=0.02, far=0.004)
    return grade(x, sat=1.0, warm=0.08, contrast=1.05, lift=-0.08)


def rider(f):
    """The gold-crowned rider, in depth: the push goes on out of the smoke, his horse and the men by him coming on
    faster than the banners behind, which sit a little out of focus."""
    img = art("bc-1920")
    x = view3d(img, depth_of("rider", img.shape, *RIDER_DEPTH), place(3.2, (725, 835), (1100, 430)), f - RIDER_AT,
               (1100, 430), near=0.022, far=0.004, slide=(-5.0, 0.0))
    return grade(x, sat=0.5, warm=0.08, contrast=1.3, lift=-0.16) * 0.6  # dark, as the reference's helmet


def _smoke_tex(seed):
    r = np.random.default_rng(seed)
    acc = np.zeros((H, W), np.float32)
    for k, amp in ((5, 1.0), (10, 0.55), (20, 0.3), (40, 0.16), (80, 0.08)):
        n = r.random((k * 9 // 16 + 2, k + 2)).astype(np.float32)
        acc += amp * cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC)
    return (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)


SMOKE_BANKS = [  # when each bank of smoke reaches the lens, and where it opens from
    (90.0, (900, 520), _smoke_tex(31), _smoke_tex(41)),
    (91.5, (1040, 560), _smoke_tex(32), _smoke_tex(42)),
    (92.5, (960, 500), _smoke_tex(33), _smoke_tex(43)),
]


def _bank_opacity(sc):
    if sc <= 0.55 or sc >= 2.8:
        return 0.0
    if sc < 1.1:
        return (sc - 0.55) / 0.55
    return 1.0 if sc <= 1.7 else (2.8 - sc) / 1.1


def smoke_banks(x, f):
    """The camera flies through three banks of battle smoke, one after another: each grows as it comes on at one steady
    rate, the nearer the larger and softer, thick enough at 6.13 and 6.2 s to hide the breach giving way to the rider."""
    banks = sorted(((1.32 ** (f - t), c, dens, shade) for t, c, dens, shade in SMOKE_BANKS), key=lambda b: b[0])
    for sc, (cx, cy), dens, shade in banks:  # the farthest first
        op = _bank_opacity(sc)
        if op <= 0:
            continue
        m = np.float32([[sc, 0, cx * (1 - sc)], [0, sc, cy * (1 - sc)]])
        a = cv2.warpAffine(dens, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        g = cv2.warpAffine(shade, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        soft = 1.0 + 5.0 * max(0.0, sc - 0.6)
        a = cv2.GaussianBlur(np.clip((a - 0.22) * 3.2, 0, 1), (0, 0), soft) * op
        g = cv2.GaussianBlur(g, (0, 0), soft)
        col = np.float32([0.32, 0.31, 0.30]) + (np.float32([0.70, 0.68, 0.64]) - np.float32([0.32, 0.31, 0.30])) * g[..., None]
        col = col + (YY / H)[..., None] ** 2 * np.float32([0.10, 0.05, 0.0])  # the fires below warm its underside
        x = x * (1 - a[..., None]) + col * a[..., None]
    return x


def helmet(f, f0, n_frames, total):
    s = total ** (1 / n_frames)
    m = place(3.2, (725, 835), (1100, 430))
    for _ in range(max(0, f - f0)):
        m = sim(s, 0, -1.2, -0.3) @ m  # one steady speed: the reference's eased push, made linear
    return grade(warp(art("bc-1920"), m), sat=0.5, warm=0.08, contrast=1.3, lift=-0.16) * 0.6  # dark, as the reference's helmet


# His word, 2026-12-02, on Mehmed's turbaned profile at 7 s: "I don't like this image can you replace it with this
# image", with a painting of the Ottoman storm over the broken wall (800 x 536). It moves in depth, as the breach does.
ASSAULT_DEPTH = ("assault-depth.png", (0, 0))


def assault(f):
    """The storm over the broken wall, the painting he sent, in depth: the camera pushes in, the wall and the fallen in
    front coming on faster than the banner and the city behind, which sit a little out of focus."""
    img = art("assault")
    x = view3d(img, depth_of("assault", img.shape, *ASSAULT_DEPTH), place(2.5, (400, 268), (960, 540)), f - 103,
               (980, 470), near=0.022, far=0.004, slide=(-4.0, 0.0))
    return grade(x, sat=0.8, warm=0.04, contrast=1.12, lift=-0.05) * 0.9


def s8(f):
    """The siege at the burning walls, the picture he sent (2026-12-02: "change this photo to this one"), in place of
    Zonaro: the reference's push in, at one steady speed, centred."""
    m = place(1.42, (682.5, 384), (960, 540))
    for _ in range(max(0, min(f, 129) - 117)):
        m = sim(1.00557, 0, -5.27, -2.97) @ m
    return grade(warp(art("siege-panorama"), m), sat=0.75, warm=0.04, contrast=1.1)


# eye strips: the window the reference uses, and what each shows
STRIP = (632, 404, 1288, 676)
A_STRIP = (1288 - 632) / (676 - 404)


def eye_rect(cx, cy, w):
    h = w / A_STRIP
    return (int(cx - w / 2), int(cy - h / 2), int(cx + w / 2), int(cy + h / 2))


EYES = [  # the two sides in turn; each pair from art at its own size or larger, nothing blown up (his word, 2026-12-02)
    ("war-museum-3840", eye_rect(1690, 1610, 760), False),  # Constantine XI, Athens War Museum
    ("bellini-3840", eye_rect(1480, 2130, 700), False),     # Mehmed II, Gentile Bellini, 1480
    ("beauregard", eye_rect(775, 872, 560), False),         # Constantine XI, Chateau de Beauregard, 1600s
    ("double-3840", eye_rect(2470, 985, 600), False),       # Mehmed II, the double portrait
    ("engraving", eye_rect(1000, 845, 760), False),         # Constantine XI, the engraved portrait
    ("double-3840", eye_rect(945, 965, 520), False),        # the young man of the double portrait
    ("veronese-3840", eye_rect(1640, 2040, 600), False),    # Mehmed II, Veronese workshop
    ("beauregard", eye_rect(845, 875, 420), True),          # Constantine XI again: the washed strip before the white frame
]
_crops = {}


def crop_to(name, rect, size):
    """A region of a picture at the size it is shown, read once (the 3840 px files are only cropped, never kept whole)."""
    key = (name, rect, size)
    if key not in _crops:
        with Image.open(os.path.join(ART, name + ".jpg")) as im:
            c = np.asarray(im.convert("RGB").crop(rect)).astype(np.float32) / 255
        interp = cv2.INTER_AREA if c.shape[1] >= size[0] else cv2.INTER_LANCZOS4
        _crops[key] = cv2.resize(c, size, interpolation=interp)
    return _crops[key]


def strip_frame(k):
    name, rect, washed = EYES[k]
    x = np.zeros((H, W, 3), np.float32)
    sx0, sy0, sx1, sy1 = STRIP
    c = grade(crop_to(name, rect, (sx1 - sx0, sy1 - sy0)), sat=0.7, warm=0.03, contrast=1.08)
    if washed:
        c = np.clip(c * 0.45 + 0.55, 0, 1)
    x[sy0:sy1, sx0:sx1] = c
    return x


def inset(x, which):
    """The band of black-and-white eyes: Bellini's Mehmed II, sharp, the conqueror's eyes over the emperor and over the
    fallen (his word, 2026-12-02, on the eyes); and its blur below."""
    if which == 4:
        box, src = (756, 84, 1372, 264), (1250, 2027, 1950, 2232)
    else:
        box, src = (893, 83, 1448, 266), (1260, 2018, 1940, 2242)
    x0, y0, x1, y1 = box
    c = crop_to("bellini-3840", src, (x1 - x0, y1 - y0))
    c = grade(c, sat=0.0, warm=0.0, contrast=1.35, lift=0.08)
    x[y0:y1, x0:x1] = c * 0.95 + x[y0:y1, x0:x1] * 0.05
    if which == 4:  # its blurred copy below; not over the two men, whose feet it would hide
        b = cv2.GaussianBlur(cv2.resize(c, (440, 105)), (0, 0), 12)
        x[905:1010, 1060:1500] = mix(x[905:1010, 1060:1500], b, 0.35)
    return x


# ------------------------------------------------------------------ type
def font(px, weight=250):
    f = ImageFont.truetype(FONT_PATH, px)
    f.set_variation_by_axes([min(40, max(9, px / 2)), weight])
    return f


WORDS = {  # word: (x, y top, cap height in px), as measured on the reference
    "THE": (816, 480, 34), "EYES": (855, 516, 80),
    "NEVER": (276, 418, 46), "LIE": (469, 478, 22),
    "THAT": (153, 382, 60), "SCAR": (327, 509, 34), "ON": (251, 609, 58), "YOUR": (444, 618, 24),
}


# His word, 2026-12-02, on the end: "in the outro make the text font cleaner and the placing cleaner". The line about
# Purify leaves the reference's thin, glowing stagger for a clean stack on one centre line, in the app's sans: a small
# spaced label, the name large, the address small beneath, the same distance apart, no glow. Each word still comes in on
# the reference's beat, already where it will stay, so nothing moves when the next arrives.
PLUG_LINES = [  # the words of each line, cap height (px), weight, tracking (em), brightness
    (["READ", "ABOUT", "IT", "IN"], 26, 500, 0.22, 0.92),
    (["PURIFY"], 96, 500, 0.14, 1.0),
    (["purifyapp.net"], 24, 400, 0.06, 0.78),
]
PLUG_GAPS = (34, 40)   # from the label's foot to the name's top, and from the name's foot to the address's top
PLUG_SS = 2            # drawn at twice the size and brought down, for clean edges


def _plug_font(cap, weight):
    probe = ImageFont.truetype(FONT_PATH, 200)
    probe.set_variation_by_axes([40, weight])
    b = probe.getbbox("H")
    px = cap * 200 / (b[3] - b[1])
    f = ImageFont.truetype(FONT_PATH, int(round(px * PLUG_SS)))
    f.set_variation_by_axes([min(40, max(9, px / 2)), weight])
    return f


def plug_layout():
    """Where every word of the line about Purify stands, worked out once: (word, x, top of caps, font, brightness)."""
    if "plug" in _cache:
        return _cache["plug"]
    lines, heights = [], []
    for words, cap, weight, track, bright in PLUG_LINES:
        f = _plug_font(cap, weight)
        b = f.getbbox("H")
        text = " ".join(words)
        adv = [f.getlength(ch) + f.size * track for ch in text]
        width = sum(adv) - f.size * track
        lines.append((words, f, b, adv, width, bright))
        heights.append((b[3] - b[1]) / PLUG_SS)
    block = sum(heights) + sum(PLUG_GAPS)
    top = H / 2 - block / 2
    placed = []
    for n, (words, f, b, adv, width, bright) in enumerate(lines):
        x = W / 2 - width / PLUG_SS / 2
        k = 0
        for w in words:
            placed.append((w, x + sum(adv[:k]) / PLUG_SS, top, f, b, bright))
            k += len(w) + 1
        top += heights[n] + (PLUG_GAPS[n] if n < len(PLUG_GAPS) else 0)
    _cache["plug"] = placed
    return placed


def plug_layer(shown, alpha=1.0):
    """The words shown so far, white, drawn large and brought down to the frame."""
    lay = Image.new("L", (W * PLUG_SS, H * PLUG_SS), 0)
    d = ImageDraw.Draw(lay)
    for w, x, top, f, b, bright in plug_layout():
        if w in shown:
            track = next(t for ws, _, _, t, _ in PLUG_LINES if w in ws)
            cx = x * PLUG_SS
            for ch in w:
                d.text((cx, top * PLUG_SS - b[1]), ch, font=f, fill=int(255 * bright))
                cx += f.getlength(ch) + f.size * track
    a = np.asarray(lay.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    return a[..., None] * alpha


def plug_box(word):
    """The box around one word of the line, for the reference's white bars."""
    for w, x, top, f, b, bright in plug_layout():
        if w == word:
            return int(x) - 24, int(top) - 12, int(x + f.getlength(w) / PLUG_SS * 1.25) + 24, int(top + (b[3] - b[1]) / PLUG_SS) + 12
    raise KeyError(word)


def put_plug(x, shown, alpha=1.0, halo=0.8):
    """The line over a picture: a soft dark halo hugs each letter, so it reads without a box behind it."""
    t = plug_layer(shown, alpha)
    glow = cv2.GaussianBlur(t[..., 0], (0, 0), 12)[..., None]
    x = x * (1 - halo * np.clip(glow * 2.2, 0, 1))
    return x * (1 - t) + t


def type_layer(words, track=0.18, extra_track=0.0, alpha=1.0, displace=False):
    lay = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(lay)
    for w in words:
        x, y, cap = WORDS[w]
        f = font(int(cap / 0.70))
        top = f.getbbox("H")[1]
        cx = x
        for ch in w:
            d.text((cx, y - top), ch, font=f, fill=255)
            cx += f.getlength(ch) + f.size * (track + extra_track)
    a = np.asarray(lay).astype(np.float32) / 255
    if displace:  # the reference's glitch out: bands of the type slide sideways
        for y0 in range(0, H, 14):
            if RNG.random() < 0.5:
                a[y0:y0 + 14] = np.roll(a[y0:y0 + 14], int(RNG.integers(-40, 40)), axis=1)
    glow = cv2.GaussianBlur(a, (0, 0), 6) * 0.35
    return np.clip(a + glow, 0, 1)[..., None] * alpha


def put_type(x, words, **kw):
    t = type_layer(words, **kw)
    return x * (1 - t) + t


def bars(x, box, rng=None):
    rng = RNG if rng is None else rng
    x0, y0, x1, y1 = box
    for _ in range(4):
        h = int(rng.integers(8, 26))
        yy = int(rng.integers(y0, y1 - h))
        ww = int(rng.integers(60, x1 - x0))
        xx = int(rng.integers(x0, x1 - ww))
        x[yy:yy + h, xx:xx + ww] = 1.0
    return x


def blocks(x, region):
    x0, y0, x1, y1 = region
    for _ in range(18):
        bw, bh = int(RNG.integers(30, 120)), int(RNG.integers(20, 60))
        bx, by = int(RNG.integers(x0, x1 - bw)), int(RNG.integers(y0, y1 - bh))
        dx = int(RNG.integers(-60, 60))
        sx = min(max(bx + dx, 0), W - bw)
        x[by:by + bh, bx:bx + bw] = x[by:by + bh, sx:sx + bw]
    return x


# His word, 2026-12-02: "make the read about it in purify show the desktop version of the 1054 history page", and, asked
# which page, his choice the same day: the fall of Constantinople (purifyapp.net/history/fall-of-constantinople), the page
# for this edit's own event. Captured from the live site at desktop size (1440 x 900, twice the pixels, its dark palette)
# into purify-1453-desktop.png: the real page, its own type and picture.
PAGE_AT, PAGE_END = 217, 247          # it comes in on PURIFY and runs to the end
PAGE_ZOOM, PAGE_SCROLL = 1.003, 760   # its push a frame, and how far up it scrolls (page pixels) to its top
FOCUS = (230, 238)                    # the focus pulls from the words to the page, at one steady rate


def page_focus(f):
    """0 while the page sits behind the words, out of focus; 1 once it is sharp and the words have gone."""
    return float(np.clip((f - FOCUS[0]) / (FOCUS[1] - FOCUS[0]), 0, 1))


def desktop_page(f):
    """The page across the frame as a desktop shows it, scrolling up at one steady speed from its story to its top
    (Purify's bar, the siege, the title), which it reaches on the last frame, and coming on toward us at one rate."""
    if "page" not in _cache:
        _cache["page"] = np.asarray(Image.open(os.path.join(ART, "purify-1453-desktop.png")).convert("RGB"))
    page = _cache["page"]
    k = min(f, PAGE_END) - PAGE_AT
    sc = W / page.shape[1] * PAGE_ZOOM ** k
    top = PAGE_SCROLL * (1 - k / (PAGE_END - PAGE_AT))
    m = np.float32([[sc, 0, (W - page.shape[1] * sc) / 2], [0, sc, -top * sc]])
    x = cv2.warpAffine(page, m, (W, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255
    q = page_focus(f)
    if q < 1:  # behind the words it sits out of focus and in shadow, as the far side of a lens
        x = cv2.GaussianBlur(x, (0, 0), 14 * (1 - q) + 0.01)
    return x * (0.45 + 0.4 * q)


# His word, 2026-12-02: "and say out on (android logo) and (iPhone logo)". Asked, with Apple's rule on its logo named to
# him (its own App Store badge is the only licensed way to show it), he chose the Android robot and the Apple logo. Purify
# is live on both (Google Play and the App Store answer for it, checked the same day). The marks are one-colour drawings
# from Simple Icons (its files are CC0; the marks stay their owners'), white like the words.
OUT_ON_AT = 235              # it comes in as the last of the words leave the page, over three frames
OUT_ON_CAP, OUT_ON_MARK = 26, 46   # the label's cap height, and the marks' height (px)
OUT_ON_TOP = 968             # the label's cap top


def out_on_layer():
    """OUT ON and the two marks on one line, centred at the foot of the frame, drawn large and brought down."""
    if "out-on" in _cache:
        return _cache["out-on"]
    f = _plug_font(OUT_ON_CAP, 500)
    b = f.getbbox("H")
    track = 0.22
    label_w = (sum(f.getlength(ch) + f.size * track for ch in "OUT ON") - f.size * track) / PLUG_SS
    marks = []
    for name in ("android", "apple"):
        m = Image.open(os.path.join(ART, f"logo-{name}.png")).split()[3]
        h = OUT_ON_MARK * PLUG_SS * (0.78 if name == "android" else 1.0)  # the robot's head reads larger for its width
        marks.append(m.resize((int(round(m.width * h / m.height)), int(round(h))), Image.LANCZOS))
    gap_label, gap_marks = 30, 26
    total = label_w + gap_label + sum(m.width for m in marks) / PLUG_SS + gap_marks
    x = W / 2 - total / 2
    lay = Image.new("L", (W * PLUG_SS, H * PLUG_SS), 0)
    d = ImageDraw.Draw(lay)
    cx = x * PLUG_SS
    for ch in "OUT ON":
        d.text((cx, OUT_ON_TOP * PLUG_SS - b[1]), ch, font=f, fill=int(255 * 0.92))
        cx += f.getlength(ch) + f.size * track
    mid = (OUT_ON_TOP + OUT_ON_CAP / 2) * PLUG_SS     # the marks sit on the label's middle
    mx = (x + label_w + gap_label) * PLUG_SS
    for k, m in enumerate(marks):
        lay.paste(255, (int(mx), int(mid - m.height / 2)), m)
        mx += m.width + gap_marks * PLUG_SS
    a = np.asarray(lay.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    shade = np.clip((YY - (H - 420)) / 280, 0, 1) * 0.97  # the foot falls almost to black, so the line stands clear
    _cache["out-on"] = (a[..., None], shade[..., None])
    return _cache["out-on"]


def out_on(x, f):
    a = float(np.clip((f - OUT_ON_AT + 1) / 3, 0, 1))
    if a <= 0:
        return x
    t, shade = out_on_layer()
    x = x * (1 - shade * a)
    return x * (1 - t * a) + t * a


# ------------------------------------------------------------------ the frame
S1_GAIN = {8: .02, 9: .05, 10: .08, 11: .16, 12: .25, 13: .32, 14: .42, 15: .58, 16: .59, 17: .69, 18: .82, 19: .83,
           20: .95, 21: 1.0, 22: .96, 23: 1.0, 24: 1.25, 25: .7}


def frame(f):
    black = np.zeros((H, W, 3), np.float32)
    if f <= 7:
        return black
    if f <= 25:  # the painting fades in under THE EYES
        x = s1(f) * S1_GAIN[f] * 0.72  # as dark as the reference's first painting
        if f == 25:
            x = blocks(x, (0, 200, 900, 900))
        x = finish(x)
        if f == 13:
            x = put_type(x, ["THE"], alpha=0.8)
        elif 15 <= f <= 24:
            x = put_type(x, ["THE", "EYES"], alpha=0.85 if f % 2 else 1.0, displace=(f == 24))
        return x
    if f == 26:
        return black
    if f in (27, 42):
        return np.ones((H, W, 3), np.float32)
    if 28 <= f <= 41:  # the eyes, two frames each
        k = min((f - 28) // 2, 6) if f < 40 else (6 if f == 40 else 7)
        return finish(strip_frame(k), soft=False, grain=0.012)
    if f == 43:
        return finish(black + 0.12 * SMOKE_A[..., None])
    if f == 44:
        return finish(black + 0.55 * SMOKE_A[..., None])
    if 45 <= f <= 69:  # the face, NEVER LIE, the band of eyes, the flicker
        if f == SWITCH or f in (65, 67, 69):  # black and white: the switch, then the reference's flicker
            return finish(s4_silhouette(f))
        gain = min(1.0, 0.45 + (f - 45) * 0.08)
        x = s4(f) * gain
        if f == 45:
            x = x + 0.25 * SMOKE_A[..., None]
        x = inset(x, 4)
        if f in ICON_BARS:  # his word, 2026-12-02, on the icon: "add the flash effect here" (the outro's white bars)
            x = bars_wide(x)
        x = finish(x)
        if f in (47, 48):
            return bars(x, (276, 410, 560, 472))
        words = ["NEVER"] if f == 49 else (["NEVER", "LIE"] if f >= 51 else ["NEVER"])
        if f == 50:
            x = put_type(x, ["LIE"], alpha=0.3)
        return put_type(x, words) if f >= 49 else x
    if 70 <= f <= 88:  # the fallen man, then the breach
        a = s5()
        if f == 70:  # the last white silhouette dissolves into him, smoother than the colour face back for one frame
            a = mix(s4_silhouette(69), a, 0.5)
        w6 = {84: .3, 85: .5, 86: .7, 87: .85, 88: 1.0}.get(f, 0.0)
        return finish(mix(a, s6_3d(f), w6) if w6 else a)
    if 89 <= f <= 102:  # the breach in depth; the camera flies through smoke out of it to the gold-crowned rider, in depth
        swap = 0.0 if f < 92 else (0.5 if f == 92 else 1.0)  # under the thickest smoke (9 in 10 of the frame)
        if swap <= 0:
            x = s6_3d(f)
        elif swap >= 1:
            x = rider(f)
        else:
            x = mix(s6_3d(f), rider(f), swap)
        return finish(smoke_banks(x, f))
    if 103 <= f <= 116:  # the rider gives way through light to the storm over the broken wall, in depth
        hb = rider(min(f, 106))  # the push goes on into the light
        a = assault(f)
        if f <= 106:
            x = light_dissolve(hb, a, (f - 102) / 4)
        elif f <= 115:
            x = a
        else:
            x = light_dissolve(a * .8, s8(117), 0.25)
        return finish(x)
    if 117 <= f <= 129:  # the burning walls: the steady push, brightening
        x = s8(f)
        if f <= 118:  # the walls arrive inside the light
            x = light_dissolve(assault(f) * .8, x, {117: 0.5, 118: 0.75}[f])
        x = np.clip(x * (0.8 + (f - 117) * 0.04), 0, 1)
        if f >= 128:
            x = cv2.GaussianBlur(x, (0, 0), 1.5 * (f - 127))
        return finish(x)
    if f == 130:
        x = s8(129)
        lum = x @ np.float32([0.2126, 0.7152, 0.0722])
        x = np.clip(lum[..., None] * 0.55 + 0.22, 0, 1).repeat(3, 2)
        return put_type(finish(x), ["THAT"], extra_track=0.35, alpha=0.85)
    if f in (131, 132):  # the two men as white silhouettes, then the white flash, into the painting
        if f == 131:
            x = inset(s9_silhouette(131), 9)
        else:
            base = inset(s9(133), 9)
            x = base * (1 - FLASH_EDGE) + FLASH_EDGE  # the white flash opens on the two men
        return put_type(finish(x), ["THAT"])
    if 133 <= f <= 169:  # the two men; THAT SCAR ON YOUR, word by word; flicker out into the fallen elder
        # the silhouettes strike on SCAR and YOUR and twice as the words go
        sil = f in (138, 151, 164, 166)
        x = inset(s9_silhouette(f) if sil else s9(f), 9)
        if f in BARS_AT:
            x = bars_wide(x)
        if f >= 163 and not sil:
            x = x * {163: .75, 164: .6}.get(f, 0.55)
        if f >= 165:
            x = mix(x, s10(), {165: .1, 166: .25, 167: .45, 168: .65, 169: .85}[f])
        x = finish(x)
        words = ["THAT"] + (["SCAR"] if f >= 138 else []) + (["ON"] if f >= 143 else []) + (["YOUR"] if f >= 151 else [])
        if f >= 164 and f not in (165, 167):
            return x
        return put_type(x, words, alpha=0.8 if f >= 165 else 1.0)
    if 170 <= f <= 191:  # the fallen man, the breach
        w = {182: .25, 183: .5, 184: .7, 185: .85}.get(f, 1.0 if f >= 186 else 0.0)
        x = mix(s10(), s6(), w) if 0 < w < 1 else (s6() if w >= 1 else s10())
        if f >= 190:
            x = mix(s6(), helmet(192, 192, 13, 1.0138), {190: .35, 191: .65}[f])
        return finish(x)
    if 192 <= f <= 205:  # the rider again, fading to black
        g = {199: .95, 200: .85, 201: .75, 202: .6, 203: .42, 204: .23, 205: .07}.get(f, 1.0)
        return finish(helmet(f, 192, 13, 1.0138) * g)
    # the line about Purify, on black; from PURIFY, over the page it names
    shown = ["READ", "ABOUT", "IT"] + (["IN"] if f >= 212 else []) + (["PURIFY"] if f >= 217 else []) + (["purifyapp.net"] if f >= 223 else [])
    if f >= PAGE_AT:  # the words fade as the focus pulls to the page, which ends the edit on its own
        x = out_on(finish(desktop_page(f), soft=False, grain=0.012), f)
        fade = 1 - page_focus(f)
        return put_plug(x, shown, alpha=fade) if fade > 0 else x
    x = finish(black)
    if 206 <= f < 207:  # the reference's white bars, across where the words will stand, as they come
        x0, y0, _, _ = plug_box("READ")
        _, _, x1, _ = plug_box("IN")
        _, _, _, y1 = plug_box("PURIFY")
        return bars(x, (x0 - 40, y0 - 20, x1 + 40, y1), np.random.default_rng(206))
    return put_plug(x, shown)


# ------------------------------------------------------------------ the sound
# His word, 2026-12-02: "and add a click or flicker sound that matches the effects (white switch transition or the
# glitches)". Made here from noise and tones, so nothing is borrowed: a shutter's click on each white frame, a tube's
# flicker on each black and white frame, a digital glitch on each burst of white bars. Each lands on its frame.
SR = 44100
SFX_AT = [  # frame, sound
    (24, "glitch"), (27, "click"), (42, "click"), (47, "glitch"), (52, "glitch"), (54, "click"), (54, "flicker"),
    (65, "flicker"), (67, "flicker"), (69, "flicker"), (130, "tick"), (131, "flicker"), (132, "click"),
    (138, "flicker"), (147, "glitch"), (151, "flicker"), (164, "flicker"), (166, "flicker"), (206, "glitch"),
]
SFX_PEAK = {"click": -6.0, "flicker": -6.0, "glitch": -10.0, "tick": -14.0}  # dBFS at the loudest, at most
SFX_OVER = {"click": 12.0, "flicker": 10.0, "glitch": 8.0, "tick": 4.0}      # dB over the song around it, at most


def _band(x, lo, hi):
    """Only the frequencies between lo and hi (Hz), with soft edges."""
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((fr - lo * 0.85) / (lo * 0.3), 0, 1) * np.clip((hi * 1.15 - fr) / (hi * 0.3), 0, 1)
    return np.fft.irfft(np.fft.rfft(x) * m, len(x))


def sfx(kind, rng):
    """One sound, mono, at a peak of 1."""
    if kind in ("click", "tick"):
        n = int(0.14 * SR)
        t = np.arange(n) / SR
        nz = rng.standard_normal(n)
        x = _band(nz, 2500, 12000) * np.exp(-t / 0.0035)               # the shutter's tick
        x += 0.45 * np.sin(2 * np.pi * 1750 * t) * np.exp(-t / 0.008)   # its metal
        x += 0.35 * np.sin(2 * np.pi * 105 * t) * np.exp(-t / 0.02)     # its body
        if kind == "click":
            x += 0.22 * _band(nz, 4000, 10000) * np.exp(-t / 0.05)      # a breath of air after it
    elif kind == "flicker":
        n = int(0.1 * SR)
        t = np.arange(n) / SR
        buzz = 0.5 * np.sign(np.sin(2 * np.pi * 120 * t)) + 0.3 * np.sin(2 * np.pi * 360 * t)
        x = _band(buzz + 0.9 * rng.standard_normal(n), 150, 9000)
        gate = np.zeros(n)
        for s0, amp in ((0.0, 1.0), (0.024, 0.75), (0.046, 0.5)):  # a tube catching three times
            i0 = int(s0 * SR)
            i1 = min(n, i0 + int(0.016 * SR))
            gate[i0:i1] = amp * np.exp(-np.arange(i1 - i0) / SR / 0.006)
        x = x * gate
    else:  # the glitch: a burst falling in pitch, crushed, cutting out and back
        n = int(0.12 * SR)
        t = np.arange(n) / SR
        fq = 1500 * (260 / 1500) ** (t / t[-1])
        x = 0.55 * np.sign(np.sin(2 * np.pi * np.cumsum(fq) / SR)) + 0.6 * rng.standard_normal(n)
        hold = SR // 3500
        x = np.repeat(x[::hold], hold)[:n]
        x = np.round(x * 3) / 3
        for a0, a1 in ((0.030, 0.038), (0.068, 0.075), (0.095, 0.099)):
            x[int(a0 * SR):int(a1 * SR)] = 0
        x = x * np.exp(-t / 0.07)
    return x / (np.abs(x).max() + 1e-9)


# His word, 2026-12-02: "there is a part where the audio ends and the edit is still playing. make sure the outro matches
# the audio ending." The reference's sound is the creator's own fifteen-second clip, cut off at 15.02 s mid-song, and
# the end runs to 16.53 s. A bar played again was heard as a jump ("the audio bugs and resets", the same day), so now
# the song stops on its last full hit (14.87 s) and that moment rings on in a hall that darkens as it dies, silent on
# the last frame. Nothing repeats.
SONG_STOP = 14.872 + 0.12     # the last full hit starts at 14.872 s; the song is let go 0.12 s after it
SONG_TAIL_RT = 4.0            # how long the hall rings (s, to a thousandth of its first loudness, in the lows)


def _hall(length, rng):
    """A hall's ring, made from noise: each frequency dies away on its own, the highs fastest, so it darkens."""
    nfft, hop = 2048, 512
    frames = length // hop + 1
    fr = np.fft.rfftfreq(nfft, 1 / SR)
    rt = SONG_TAIL_RT / (1 + (fr / 2500) ** 1.2)          # the highs ring shorter
    t = np.arange(frames)[:, None] * hop / SR
    env = np.exp(-6.9 * t / rt[None, :])
    out = np.zeros((length + nfft, 2))
    win = np.hanning(nfft)
    for ch in range(2):
        ph = rng.uniform(0, 2 * np.pi, (frames, len(fr)))
        spec = env * np.exp(1j * ph)
        for k in range(frames):
            out[k * hop:k * hop + nfft, ch] += np.fft.irfft(spec[k], nfft) * win
    ir = out[:length]
    pre = int(0.018 * SR)  # a breath before the room answers
    ir = np.concatenate([np.zeros((pre, 2)), ir])[:length]
    return ir / np.sqrt((ir ** 2).sum(axis=0, keepdims=True))


def end_song(song, n):
    """The song to its last hit, then its last moment ringing on to silence on the last frame."""
    from scipy.signal import fftconvolve
    p = int(round(SONG_STOP * SR))
    out = np.zeros((n, 2))
    out[:p] = song[:p]
    x = int(0.06 * SR)  # the dry song lets go over 60 ms
    out[p - x:p] *= np.linspace(1, 0, x)[:, None]
    src = song[p - int(0.45 * SR):p].copy()               # the last moment, into the hall
    src *= np.hanning(2 * len(src))[len(src):][:, None] ** 0.3
    ir = _hall(n - p + int(0.45 * SR), np.random.default_rng(11))
    wet = np.stack([fftconvolve(src[:, ch], ir[:, ch])[:n] for ch in range(2)], axis=1)
    wet = wet[len(src) - x:]                               # from where the dry song begins to let go
    dry_level = np.sqrt((song[p - int(0.25 * SR):p] ** 2).mean())
    wet_level = np.sqrt((wet[x:x + int(0.1 * SR)] ** 2).mean()) + 1e-9
    wet = wet * (0.75 * dry_level / wet_level)
    m = min(len(wet), n - (p - x))
    out[p - x:p - x + m] += wet[:m]
    k = int(0.35 * SR)  # and to silence on the last frame
    out[n - k:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k)))[:, None]
    return out


def soundtrack(path):
    """The reference's song with the sounds laid on it, each as loud as its kind allows and no louder over the music
    around it than its kind allows; what passes 0.9 of full scale is bent softly under it. Written as a 16-bit WAV."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", REF, "-vn", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    song = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    n = int(round(N / FPS * SR))
    mix = end_song(song, n)
    rng = np.random.default_rng(7)
    for f, kind in SFX_AT:
        i0 = int(round(f / FPS * SR))
        around = song[max(0, i0 - SR // 8):i0 + SR // 8]
        local = 20 * np.log10(np.sqrt((around ** 2).mean()) + 1e-9) if len(around) else -60.0
        s = sfx(kind, rng) * 10 ** (min(SFX_PEAK[kind], local + SFX_OVER[kind]) / 20)
        st = np.stack([s, np.roll(s, 13) if kind == "glitch" else s], axis=1)  # the glitch a touch wider
        i1 = min(n, i0 + len(s))
        mix[i0:i1] += st[:i1 - i0]
    a = np.abs(mix)
    over = a > 0.9
    mix[over] = np.sign(mix[over]) * (0.9 + 0.1 * np.tanh((a[over] - 0.9) / 0.1))
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
    return path


# His word, 2026-12-02, on the end: "make the outro smoother it seems laggy". The edit keeps the reference's fifteen
# frames a second, each shown twice in a file of thirty; from the line about Purify on, every thirtieth of a second is
# its own frame, so the page's scroll and push, the focus pull and the fades move twice as finely.
OUT_FPS = 30
SMOOTH_FROM = 206


def frames_out():
    for f in range(N):
        if f < SMOOTH_FROM:
            x = frame(f)
            yield x
            yield x
        else:
            yield frame(f)
            yield frame(f + 0.5)


def main():
    os.makedirs(OUT, exist_ok=True)
    if "--frames" in sys.argv:
        for f in (20, 30, 44, 52, 60, 65, 75, 90, 100, 108, 115, 124, 130, 131, 132, 140, 160, 175, 196, 215, 235):
            Image.fromarray((frame(f) * 255).astype(np.uint8)).save(os.path.join(OUT, f"check-f{f:03d}.png"))
        print("check frames in", OUT)
        return
    master = os.path.join(OUT, "edit-6-the-eyes.mp4")
    dur = N / FPS
    mix = soundtrack(os.path.join(OUT, "edit-6-sound.wav"))
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(OUT_FPS),
         "-i", "-", "-i", mix, "-map", "0:v", "-map", "1:a",
         "-af", f"apad=whole_dur={dur:.3f}",
         "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-r", str(OUT_FPS),
         "-c:a", "aac", "-b:a", "256k", "-t", f"{dur:.3f}", "-movflags", "+faststart", master],
        stdin=subprocess.PIPE)
    for img in frames_out():
        enc.stdin.write((img * 255).astype(np.uint8).tobytes())
    enc.stdin.close()
    enc.wait()
    print(master)


if __name__ == "__main__":
    with open(os.path.join(HERE, "art.json")) as fh:
        json.load(fh)  # the sources are recorded before anything renders
    main()
