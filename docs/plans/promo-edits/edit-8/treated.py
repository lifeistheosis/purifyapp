"""Promo edit 8, "Facing East": the frames that are torn, burnt, drawn or printed: the drop, 163 to 207 (8.15 to 10.35 s),
where the reference tears a new way at every frame, and the short runs of the same between its later shots.

Each frame is one of ours, treated as theirs is at that same frame. The words "the cross in his hands" stand in the
picture before it is torn, as theirs do. The clean pictures come first, then what is done to them.
"""
import math

import cv2
import numpy as np

from look import *
from shots import bridge, clouds
from skull import paint_skull
from treat import *
from words import font, mask, set_on, small, words_at
import cards

def at(f, first, start, speed=1.5):
    """Which picture of a film stretch stands at a frame. These frames stand still for one of the reference's, as theirs do."""
    return start + (f - first) * speed


CLEAN = {}          # first frame -> (last frame, draw(f) in one tone)
FRAMES = {}         # frame -> draw(f) in one tone or in colour, before the reference's light
FLOWS = set()       # those of them in which one picture passes into the next: they run on between the reference's frames


def clean(first, last):
    def keep(draw):
        for f in range(first, last + 1):
            CLEAN[f] = draw
        return draw
    return keep


def frame(*fs, flows=False):
    def keep(draw):
        for f in fs:
            FRAMES[f] = draw
        FLOWS.update(fs if flows else ())
        return draw
    return keep


def base(f, by=None):
    """The clean picture of a frame, in the reference's steps of light there (or at the clean frame `by` beside it)."""
    return once(("base", f, by), lambda: light(CLEAN[f](f), by or f, amount=.85, clear=0 if 195 <= f <= 201 else .3))


def with_words(l, f, halo=.45):
    return set_on(l, words_at(f), halo)


def toned(x, f, amount=.92, steep=10.0, g=.012, grade=None):
    """A finished frame, in one tone or with its colours apart, given the reference's steps of light and its colours at f."""
    grade = grade or grade_at(f)
    l = (x @ PLAIN if x.ndim == 3 else x).astype(np.float32)
    q = np.percentile(l[::3, ::3], QS)
    q = np.maximum.accumulate(q + np.arange(len(q)) * 1e-5)
    ref = np.float32(grade["q"])
    dx, dy = np.diff(q) / max(1e-4, q[-2] - q[1]), np.diff(ref)
    y = np.concatenate([[0], np.cumsum(np.minimum(dy, steep * dx))])
    y = ref[0] + y * (ref[-1] - ref[0]) / max(1e-4, y[-1])
    c = np.float32(grade["c"]) / 255
    n = grain(f, g) if g else 0
    chans = [x[..., k] for k in range(3)] if x.ndim == 3 else [l] * 3
    done = [amount * np.interp(v, q, y) + (1 - amount) * v + n for v in chans]
    return np.clip(np.stack([np.interp(np.clip(v, 0, 1), LEVELS, c[:, k]) for k, v in enumerate(done)], -1), 0, 1).astype(np.float32)


def passing(a, b, f, t):
    """A frame of a dissolve: a goes over into b through light, t from 0 to 1. The reference's light goes over evenly from one
    of its frames to the next, and at either end each picture keeps the light its own shot has, so that nothing jumps."""
    from shots import through_light
    x, y, k = grade_at(f), grade_at(f + 1), f % 1
    both = {s: np.float32(x[s]) * (1 - k) + np.float32(y[s]) * k for s in ("q", "c")}
    return toned(np.clip(through_light(a, b, t), 0, 1), f, amount=.92 * (1 - (2 * t - 1) ** 2), grade=both)


# ================================================================== the clean pictures
@clean(163, 167)
def _(f):
    return paint_skull(f)


@clean(169, 174)
def _(f):
    """Monks in black, their backs to us, long shadows on the floor before them."""
    x = still("hoods", int(round(at(f, 169, 4, 1.25)))) @ PLAIN
    h, w = x.shape
    foot = x[int(.80 * h):]
    x = np.concatenate([x[:int(.80 * h)], cv2.resize(foot, (w, int(len(foot) * 2.2)), interpolation=cv2.INTER_CUBIC)])      # the floor runs on toward us
    y = square(np.repeat(x[..., None], 3, -1), 1, .600, 0, .98, to=(.50, -.03), beyond="dark") @ PLAIN
    return y * (.86 + .28 * cloud(169, (90, 200, 400)))


@clean(175, 179)
def _(f):
    """One who stands with his back to us and looks at the smoke."""
    x = dim(square("rmonk", at(f, 175, 6, 1.2), .738, .25, .70, to=(.80, .47)) @ PLAIN, "top", .74, .90, .12)
    k = np.exp(-(((XX / W - .40) / .34) ** 2 + ((YY / H - .58) / .16) ** 2))
    puff = cloud(175, (3, 7, 15, 31, 63))
    who = square(still("rmonk", 40), 1, mask=polygon([(.715, .160), (.735, .175), (.747, .215), (.748, .265), (.752, .305), (.778, .375), (.790, .55), (.800, .80), (.803, 1), (.600, 1), (.606, .80), (.620, .55),
                 (.640, .375), (.678, .300), (.686, .250), (.688, .205), (.700, .172)], 807, 1920, 2.2), cx=.738, cy=.25, size=.70, to=(.80, .47))
    y = x * .62 + 1.1 * k * step(.30, .72, puff) * (1 - who)
    return np.where(who > .5, x * .35, y).astype(np.float32)


@clean(181, 182)
def _(f):
    """An angel sounds the trumpet (1 Corinthians 15:52): the fresco as it is, only lit and toned."""
    x = square("art:trumpet", 1, .50, .47, .86, to=(.60, .34), beyond="dark")
    y = np.clip(x @ np.float32([.74, .44, -.20]), 0, 1)                            # its blue ground goes dark, the trumpet and the halo stay
    y = y * (.16 + .84 * np.exp(-(((XX / W - .52) / .50) ** 4 + ((YY / H - .46) / .36) ** 4)))
    return lit(y, (.06, 1.06), .27, 1.1, fall=1.9, puff=.8, seed=181)


def bearer(i, cx, cy, size, turn, head, to=(.5, .5)):
    """The monk who carries the Cross on his shoulders, his arms along its beam: he and it as one pale shape on night, as
    their man is. His head is one flat tone: nobody is to be known by it. head: where it stands in the picture, and its size."""
    x = still("cross1", int(round(i)))
    h, w = x.shape[:2]
    l = blur(x @ PLAIN, .7)
    cold = blur(x[..., 2] - x[..., 0], 1.0)                                       # the sky is blue; wood, hands and cloth are not
    sky = step(.12, .19, cold) * step(.42, .56, l)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    flat = cv2.bilateralFilter(l.astype(np.float32), 9, .05, 7)
    wood = step(.10, .22, blur(flat, 3))
    k = 1 - sky
    k[:3] = k[3]
    cloth = np.clip(k * (1 - wood), 0, 1)
    own = lambda z: blur(flat * cloth, z) / np.maximum(.04, blur(cloth, z))
    fold = own(4) - own(22)                                                       # the cloth's own folds, without the film's blocks
    chain = step(.030, .075, l - blur(l, 5)) * cloth                              # the cross he wears, and its chain
    face = step(1.12, .92, np.hypot((xx / w - head[0]) / head[2], (yy / h - head[1]) / head[3]))
    wood = wood * (1 - face)
    body = np.clip(.40 + .10 * (yy / h - .5) + (2.6 * fold + .5 * chain) * (1 - face), .16, .95) * (1 - wood) + np.clip(.22 + 1.15 * (l - .25) + 2.0 * (l - blur(l, 4)), .08, 1) * wood
    rim_ = np.clip(blur(k, .9) * (1 - blur(k, 3.2)) * 3.4, 0, 1)
    body = np.clip(body + rim_ * .9, 0, 1)
    k = k * step(.99, .80, yy / h)                                                # he goes into the dark before the picture ends
    a = dict(cx=cx, cy=cy, size=size, turn=turn, to=to)
    one = np.repeat(body[..., None], 3, -1).astype(np.float32)
    return square(one, 1, beyond="edge", fade=4, **a) @ PLAIN, square(one, 1, mask=k, **a)


def plume(seed, at_, wide, tall):
    """A burst of white smoke and earth, ragged at its edge."""
    n = cloud(seed, (6, 13, 29, 61, 127, 250), fall=.72)
    u, v = (XX / W - at_[0]) / wide, (at_[1] - YY / H) / tall
    d = np.abs(u) / np.clip(.30 + .80 * v, .25, 1.2) + np.where(v < 0, -v * 5, np.maximum(0, v - .8) * 2.4)
    k = step(.0, .10, .62 + .9 * (n - .5) - .52 * d)
    return k * np.clip(.62 + 1.1 * (n - .35), .3, 1)


def broken_ground(seed):
    """Dark cracked earth."""
    n, m = cloud(seed, (9, 21, 47, 101, 230), fall=.8), cloud(seed + 1, (60, 140, 310), fall=.9)
    crack = step(.030, .0, np.abs(n - .5)) + .7 * step(.02, .0, np.abs(m - .47))
    return np.clip(.08 + .34 * cloud(seed + 2, (3, 9, 40, 200, 400)) ** 1.6 + .22 * crack * cloud(seed + 3, (5, 12)), 0, 1)


@clean(183, 187)
def _(f):
    """The one who carries the Cross, pale on dark broken ground, white bursts behind his arms as behind theirs."""
    i = at(f, 183, 64, 1.5)
    y, k = bearer(i, .452 + .0010 * (i - 64), .475, 1.02, -11, (.460 - .0003 * (i - 64), .545 - .005 * (i - 64), .050, .175), to=(.50, .47))
    ground = np.maximum(np.maximum(broken_ground(184), plume(185, (.25, .47), .13, .22)), plume(186, (.77, .50), .13, .24))
    ground = np.maximum(ground, plume(187, (.06, .22), .16, .26))
    return np.clip(ground * (1 - k) * (1 - .7 * blur(k, 9)) + k * y, 0, 1)


@clean(188, 188)
def _(f):
    return square("down", 300, .5, .5, .8) @ PLAIN


@clean(190, 194)
def _(f):
    """The same monk bowed down under the Cross, his face to the ground."""
    i = at(f, 190, 234, 1.5)
    y, k = bearer(i, .255, .50, 1.10, 24, (.217 + .0008 * (i - 234), .690 + .006 * (i - 234), .054, .235), to=(.52, .52))
    low = np.clip(.10 + .55 * step(.62, 1.0, YY / H + .10 * (cloud(191, (4, 9, 20)) - .5)) * (.6 + .6 * cloud(192, (5, 12, 30))), 0, 1)
    return np.clip(low * (1 - k) * (1 - .5 * blur(k, 9)) + k * y, 0, 1)


FIRST = [(.445, .012), (.452, .012), (.460, .03), (.466, .07), (.468, .108), (.480, .118), (.488, .16), (.498, .22), (.499, .25), (.494, .31), (.489, .365), (.494, .42), (.500, .48), (.497, .53), (.495, .58),
         (.502, .62), (.500, .66), (.480, .655), (.476, .70), (.480, .77), (.452, .77), (.449, .70), (.440, .72), (.415, .76), (.396, .76), (.392, .68), (.392, .50), (.395, .28), (.372, .265), (.369, .235),
         (.385, .19), (.400, .145), (.418, .105), (.432, .09), (.436, .04)]
THIRD = [(.914, .150), (.914, .075), (.922, .062), (.940, .062), (.948, .075), (.949, .150), (.965, .150), (.978, .180), (.990, .225), (1.0, .275), (1.0, .345), (.985, .375), (.986, .42), (.992, .47), (.995, .55),
         (.994, .62), (.990, .68), (.962, .665), (.945, .70), (.93, .73), (.925, .76), (.918, .78), (.885, .78), (.890, .70), (.895, .62), (.897, .55), (.900, .50), (.893, .45), (.884, .41), (.876, .36), (.873, .30),
         (.878, .27), (.885, .21), (.889, .19), (.913, .155)]
LAST = [(.668, .018), (.682, .018), (.692, .04), (.696, .08), (.692, .18), (.690, .195), (.715, .225), (.745, .285), (.749, .31), (.760, .39), (.770, .46), (.776, .52), (.783, .62), (.783, .76), (.775, .83), (.765, .838),
        (.753, .835), (.748, .80), (.748, .68), (.740, .58), (.729, .50), (.718, .53), (.722, .56), (.731, .60), (.738, .66), (.743, .74), (.747, .82), (.747, .9), (.752, 1), (.526, 1), (.540, .93), (.555, .80),
        (.568, .69), (.566, .62), (.574, .56), (.590, .545), (.596, .53), (.590, .50), (.588, .44), (.575, .52), (.565, .60), (.555, .65), (.553, .68), (.545, .72), (.532, .762), (.525, .755), (.518, .71), (.512, .65),
        (.517, .60), (.524, .53), (.530, .47), (.537, .42), (.547, .37), (.553, .35), (.565, .29), (.580, .23), (.590, .195), (.610, .183), (.630, .172), (.629, .11), (.640, .06), (.655, .025)]


def monks(f):
    """The three, as black shapes, each cut whole from its own picture: where they stand, 1; and each one's own."""
    k = 1 + .006 * (f - 195)
    g = dict(beyond="dark")
    a = square(still("three", 28), 1, .9575, .42, 1.44 / k, True, to=(.105, .755), mask=polygon(THIRD, 544, 1280, 1.1))
    b = square(still("three", 28), 1, .440, .39, 2.80 / k, to=(.430, .665), mask=polygon(FIRST, 544, 1280, 1.1))
    c = square(still("shore", 290), 1, .650, .50, 1.70 / k, to=(.735, .715), mask=polygon(LAST, 544, 1280, 1.1))
    return a, b, c


def white_smoke(f, seed=195):
    """What stands behind them: white light in smoke, night above it."""
    n = cloud(seed, (3, 7, 15, 31, 63, 127))
    low = cloud(seed + 1, (4, 9, 21, 44))
    v = YY / H + .13 * (n - .5) - .02 * np.sin(XX / W * 5)
    y = step(.32, .47, v) * step(1.02, .80, v)
    side = np.exp(-(((XX / W - .46) / .40) ** 4))
    return np.clip(y * (.38 + .72 * side) * (.72 + .5 * low) + .16 * step(.24, .40, v) * n, 0, 1)


@clean(195, 201)
def _(f):
    a, b, c = monks(f)
    y = white_smoke(f)
    rocks = square("three", 34, .33, .86, 1.10, to=(.45, .90)) @ PLAIN
    t = step(.74, .84, YY / H + .05 * (cloud(197, (9, 20, 45)) - .5))
    y = y * (1 - t) + np.clip(rocks * 1.05, 0, 1) * t
    y = y * (1 - .80 * b * (1 - .25 * step(.55, .85, YY / H)))                     # the far one stands in the haze
    return y * (1 - .97 * a) * (1 - .985 * c)


@clean(202, 206)
def _(f):
    """Reeds at night, frost on them."""
    return square("reeds", at(f, 202, 8), .345, .26, .62, turn=52, to=(.60, .30), beyond="dark") @ PLAIN


# ================================================================== what is done to them
def words_in(f, **how):
    return with_words(base(f, **how), f)


def print_(x, f, g=.012):
    """A card, which has its own black and white: only the reference's colours and grain."""
    return tint(np.clip(x + grain(f, g), 0, 1), f)


def coloured_static(a, b, seed, cell=3, bright=.7, long_=9, pale=.55):
    """A band of a broken tape's noise, in colours. As a picture in colour, black elsewhere, and its mask."""
    r = rng(seed)
    a, b = int(a * H), int(b * H)
    n = r.random(((b - a) // cell + 1, W // (cell * long_) + 1, 3)).astype(np.float32) * bright
    n = n * (1 - pale) + pale * n.mean(-1, keepdims=True)
    n = cv2.resize(n, (W, b - a), interpolation=cv2.INTER_NEAREST)
    x, k = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
    x[a:b], k[a:b] = n, 1
    return x, k


@frame(163)
def _(f):
    return toned(set_on(base(f), rows_shifted(words_at(f), 7, 163, .48, .54, (2, 4)), .45), f)


@frame(164)
def _(f):
    # out from the middle, short: the skull is still seen in it
    x = burst(words_in(f), .18, .011) * step(.146, .152, XX / W)[..., None]
    line = np.exp(-((XX / W - .146) / .0014) ** 2) * step(.36, .55, cloud(164, (6, 60, 240)))
    return toned(np.clip(x + (.9 * line + .8 * rim(165, 7, 16, 4))[..., None], 0, 1), f, steep=20)


@frame(165)
def _(f):
    y = rows_shifted(words_in(f), 10, 165, 0, .62, (2, 4))
    y = rows_shifted(y, 5, 166, .62, 1, (3, 8), .5)
    y = moved(y, [(.620, 1, .30)])
    return toned(y * (1 - (YY > .62 * H) * step(.315, .285, XX / W) * .93), f)


@frame(166)
def _(f):
    return toned(negative(liquid(words_in(f), 166, 44, (2, 4))), f, amount=.75)


@frame(167)
def _(f):
    y = strokes(liquid(base(f), 167, 60, (2, 4)), 167, -38, .56)
    y = np.maximum(y * .9, liquid(words_at(f), 168, 90, (2, 3)) * .9)
    x = grey3(static(y * step(.05, .20, YY / H), .940, 1, 167, .52, (6, 3), .75))
    red = step(.55, .74, cloud(169, (3, 6, 13)))[..., None] * (YY < .92 * H)[..., None]
    return toned(x * (1 - red * np.float32([.0, .30, .26])), f)


@frame(168)
def _(f):
    return print_(cards.tape(), f)


@frame(169)
def _(f):
    y = words_in(f)
    y = moved(y, [(.0, .055, .10), (.055, .115, -.16), (.115, .185, .07), (.185, .245, -.09), (.245, .315, .13), (.355, .38, -.05), (.43, .445, .05)])
    y = rows_shifted(y, 13, 169, 0, .34, (2, 6), .4)
    y = rows_shifted(y, 6, 170, .34, 1, (2, 3))
    n = dashes(np.full((H, W), .22, np.float32), 171, 5, (3, 14)) * step(.72, .80, YY / H) * step(1.0, .93, YY / H)
    return toned(np.clip(y * .85 + .55 * n + .10 * scratches(172, 90), 0, 1), f)


@frame(170)
def _(f):
    return toned(burst(np.clip(words_in(f) * 1.35 + .05, 0, 1), .15, .002) @ PLAIN, f)


@frame(171)
def _(f):
    line = np.exp(-((YY / H - .203 - .004 * (cloud(171, (6, 20)) - .5)) / .0014) ** 2) * step(.25, .4, cloud(172, (5, 50, 160)))
    return toned(np.maximum(words_in(f), line), f)


@frame(172)
def _(f):
    y = moved(words_in(f), [(.125, .150, .03), (.235, .262, -.04), (.262, .275, .06), (.355, .372, -.03), (.490, .505, .014), (.505, .515, -.012), (.60, .612, .03), (.735, .752, -.03)])
    return toned(rows_shifted(y, 5, 172, .16, .44, (2, 6)), f)


@frame(173)
def _(f):
    return toned(wavy(words_in(f), 2.6, 8, step(.45, .60, cloud(173, (3, 6)))), f)


@frame(174)
def _(f):
    b = words_in(f)
    b = at_map(b, XX + 190 * (cloud(178, (7, 15)) - .5) * step(.55, .15, YY / H), YY + 150 * (cloud(179, (9, 21)) - .5))
    b = moved(b, [(.16, .22, .04), (.22, .31, -.06), (.31, .36, .09), (.45, .52, -.05), (.62, .74, .04)])
    y = relief(b, 3, 3.0, .22, .55)
    y = stretched(y, .740, .865, .70, 1.8) * np.where((XX < .12 * W) | (XX > .87 * W) | (YY < .74 * H) | (YY > .865 * H), 1, 0) + y * np.where((XX < .12 * W) | (XX > .87 * W) | (YY < .74 * H) | (YY > .865 * H), 0, 1)
    top = step(.165, .135, YY / H + .02 * (cloud(174, (9, 40)) - .5))
    y = y * (1 - top) + top * (.10 + .32 * rng(174).random((H // 4, W // 4)).astype(np.float32).repeat(4, 0).repeat(4, 1))
    foot = step(.885, .900, YY / H + .012 * (cloud(175, (12, 60)) - .5))
    lump = relief(cloud(176, (16, 34, 70, 140)), 4, 5.0, .62, .5)
    x = fringe(y * (1 - foot) + np.clip(lump * 1.15, .25, 1) * foot, 5, 2)
    bar = (np.exp(-((XX / W - .665) / .022) ** 2) * step(.40, .10, YY / H))[..., None]
    x = x + bar * np.float32([.34, .10, .22])
    x = x * np.where((XX < 12) | (XX > W - 14) | (YY < 10), .1, 1)[..., None]
    return toned(np.clip(x, 0, 1), f, amount=.75)


@frame(175)
def _(f):
    x = square("rmonk", 6, .738, .25, .78, turn=-14, to=(.86, .50)) @ PLAIN
    twig = step(.05, .11, blur(x, 14) - x) * step(.75, .55, XX / W)                                    # the branches, white on black
    n = cloud(175, (5, 11, 23, 47, 95), fall=.7)
    band = np.exp(-((YY / H - (.80 - .34 * XX / W)) / .105) ** 2) * step(.80, .66, XX / W)
    high = np.exp(-(((XX / W - .84) / .24) ** 2 + ((YY / H - .22) / .16) ** 2))
    n = .55 * n + .45 * fine(174, 5)
    m = cv2.warpAffine(cv2.resize(cloud(173, (50, 110, 230), (H // 5, W), .8), (W, 2 * H), interpolation=cv2.INTER_CUBIC), cv2.getRotationMatrix2D((W / 2, H), -52, 1.5), (W, 2 * H), borderMode=cv2.BORDER_REFLECT_101)[H // 2:H // 2 + H]
    chips = step(.665, .70, m) * step(.75, .45, XX / W + .3 * YY / H) * step(.45, .6, cloud(172, (4, 9)))
    y = np.maximum(np.maximum(twig * step(.40, .55, n + .15), chips), step(.60, .66, .80 * n + .42 * np.maximum(band, high)))
    head = np.hypot((XX / W - .87) / .115, (YY / H - .50) / .135)
    who = np.maximum(step(1.05, .95, head), step(-.02, .02, (XX / W - .76) + .28 * (YY / H - .64)) * step(.56, .62, YY / H))
    y = y * (1 - who)
    y = hard(coarse(np.clip(set_on(y, words_at(f), .6) + .30 * (fine(176, 3) - .5), 0, 1), 5), .50, .09)
    return toned(blur(fringe(y, 6, 3), 1.2), f)


@frame(176)
def _(f):
    # the picture as thick glass bends it, on an old plate
    b = blur(np.clip(base(f) * .9 + .22 * cloud(176, (3, 7)), 0, 1), 7)
    b = liquid(swirled(b, (.44, .56), .62, .95), 177, 260, (2, 4))
    u, v = (XX / W - .52) * .955 + (YY / H - .53) * -.295, (XX / W - .52) * .295 + (YY / H - .53) * .955
    r = np.hypot(u / .56, v / .27) + .34 * (cloud(178, (2, 4, 8)) - .5)
    b = b * step(1.02, .60, r) * (.80 + .20 * step(.30, .50, r)) + .05
    b = b + .16 * step(.05, .0, np.abs(r - .70 - .10 * np.sin(4 * u))) * step(.0, .4, u)
    far = 26
    x = np.stack([blur(np.roll(np.roll(b, d, 0), d // 3, 1), 9) for d in (far, 0, -far)], -1)
    mean = x.mean(-1, keepdims=True)
    x = mean + (x - mean) * .50
    line = np.exp(-((YY / H - .118 + .02 * XX / W) / .003) ** 2) * step(.46, .52, fine(177, 9))
    d = flecks(178, 5200, .45)
    return toned(np.clip(x * .92 + (.95 * d * step(.30, .55, fine(180, 26) + .35 * YY / H - .05) + .7 * line)[..., None], 0, 1), f, amount=.7)


@frame(177)
def _(f):
    y = moved(words_in(f), [(.150, .172, .05), (.172, .180, -.10), (.330, .352, -.03), (.485, .497, .03), (.497, .512, -.022), (.512, .520, .05), (.690, .706, .03)])
    y = rows_shifted(y, 6, 177, .30, .58, (2, 7), .5)
    return toned(y, f)


@frame(178)
def _(f):
    y = turned(words_in(f), -3, 1.06)
    y = stretched(y, .800, .905, .74, 1.5)
    x = fringe(y, 7, 1)
    x = .35 * x.mean(-1, keepdims=True) + .65 * x
    c, k = coloured_static(0, .052, 178, 4)
    c[..., 1] *= .8
    x = x * (1 - k)[..., None] + np.clip(c * 1.1, 0, 1)
    return toned(x, f)


@frame(179)
def _(f):
    # a blue print, and the picture drawn to one point at the left
    y = words_in(f)
    v = (YY / H - .60) / np.where(YY / H < .60, .115, .060)
    a = .80 * np.exp(-np.abs(v) ** 1.15) * (1 - XX / W) ** .75
    y = at_map(y, XX + a * W, YY + 26 * np.sin(XX / W * 5) * np.exp(-v ** 2))
    return toned(np.clip(y + .13 * rng(179).normal(0, 1, (H, W)).astype(np.float32) * (.4 + y), 0, 1), f, g=.02)


@frame(180)
def _(f):
    d = white_dust(180, 5200, .82, .5, 2.4) * step(.50, .95, YY / H + .10 * (cloud(181, (4, 9, 20)) - .5)) + .45 * white_dust(182, 900, 0, .5, 1.8)
    low = step(.76, .92, YY / H - .05 * np.sin(XX / W * 5.2) + .12 * (cloud(183, (5, 11, 25)) - .5)) * cloud(184, (40, 90, 200, 420))
    return toned(np.clip(.09 + .06 * cloud(186, (3, 60, 200)) + .55 * scratches(185, 170, .3, 1.2, 3) + d * .8 + .55 * low, 0, 1), f, amount=.8)


@frame(181)
def _(f):
    return toned(np.maximum(words_in(f), .5 * scratches(186, 14, dots=26) * step(.30, .05, YY / H)), f)


@frame(182)
def _(f):
    return toned(blur(base(f), 7) * .85, f, amount=.7)               # an icon: out of focus, and nothing else


@frame(183)
def _(f):
    x = burst(np.clip(words_in(f) * 1.45 + .04, 0, 1), .17, .018)
    red = (step(.45, .75, cloud(188, (3, 5, 9))) * .22)[..., None] * np.float32([0, 1, .75])
    x = np.clip(x - red * step(.2, .7, x @ PLAIN)[..., None], 0, 1) * (1 - .16 * (YY.astype(int) % 9 < 3))[..., None]
    return toned(x, f)


@frame(184)
def _(f):
    y = words_in(f)
    y = moved(y, [(.0, .09, -.07), (.09, .185, .11), (.185, .205, .42), (.205, .28, -.13), (.28, .315, .22), (.315, .50, -.05), (.50, .66, .06), (.68, .70, .3)])
    y = rows_shifted(y, 46, 184, .18, .50, (3, 14))
    y = np.where((YY > .32 * H) & (YY < .50 * H), np.clip(y * 1.6, 0, 1), y)
    n = dashes(np.clip(y * 1.1 + .25, 0, 1), 185, 9, (4, 34))
    t = step(.70, .74, YY / H)
    return toned(y * (1 - t) + n * t, f)


def torn_in_two(y, seed, path, shift):
    """The picture in two halves, night between them. path: the tear, as (height, across) points; shift: how far the second moved."""
    r = rng(seed)
    p = np.interp(np.arange(H) / H, [a for a, _ in path], [b for _, b in path])
    p = p + np.cumsum(r.normal(0, .0016, H)) * .6 + np.repeat(r.normal(0, .012, H // 9 + 1), 9)[:H]
    a = step(3, -3, XX - p[:, None] * W)
    far = np.roll(np.roll(y, int(shift[0] * W), 1), int(shift[1] * H), 0)
    b = step(-3, 3, XX - (p + shift[0] + .02)[:, None] * W) * step(shift[2], shift[2] + .02, YY / H) * step(shift[3] + .02, shift[3], YY / H + .05 * (cloud(seed, (6, 14)) - .5))
    return y * a + far * b


@frame(185)
def _(f):
    y = wavy(words_in(f), 1.8, 7)
    y = torn_in_two(y, 185, [(0, .50), (.18, .56), (.34, .40), (.46, .38), (.50, .58), (.66, .62), (.80, .63), (1, .60)], (.075, .055, .36, .66))
    return toned(static(y, .945, 1, 186, .5, (5, 3), .7), f)


@frame(186)
def _(f):
    m = rows_shifted(words_at(f), 4, 186, .47, .54, (2, 5))
    return toned(set_on(np.clip(relief(base(f), 2, 1.6, .16, .95) + .10 * fine(187, 5), 0, 1), m, .4), f, amount=.8)


@frame(187)
def _(f):
    y = falling(np.clip(base(f) * 1.15, 0, 1), 187, .40, (3, 14))
    x = grey3(y)
    red = np.exp(-((YY / H - .56) / .14) ** 2)[..., None] + .6 * step(.20, .0, YY / H)[..., None]
    x = x * (1 - np.clip(red, 0, 1) * step(.98, .35, y)[..., None] * np.float32([-.10, .34, .26]))
    return toned(np.clip(x, 0, 1), f)


@frame(188)
def _(f):
    y = np.clip(base(f) * .8 + .15, 0, 1)
    y = y * (.55 + .9 * cloud(189, (90, 200, 420))) + .12 * np.sin(YY / 6.5)
    y = at_map(y, XX + 15 * np.sin(YY / 23.0) + 7 * np.sin(YY / 4.0), YY)
    n = cloud(188, (5, 11, 25, 55, 120), fall=.7)
    blast = np.maximum(step(.0, .06, n - .42 - 1.1 * np.hypot((XX / W - .80) / .60, (YY / H - .36) / .80) + .30), step(.0, .06, n - .40 - 1.4 * np.hypot((XX / W - .46) / 1.2, (YY / H - 1.0) / .62) + .42))
    y = at_map(fringe(y, 12) @ PLAIN, XX, YY)
    x = fringe(set_on(y, words_at(f), .5), 13)
    return toned(np.clip(x * (1 - blast[..., None]) + blast[..., None], 0, 1), f)


@frame(189)
def _(f):
    return np.clip(cards.crosses() + grain(f, .006)[..., None], 0, 1)


@frame(190)
def _(f):
    b = blur(base(f), 1.5)
    y = np.abs(((b * 1.75) % 1.0) - .5) * 1.7 * .75 + .30 * (1 - b)
    n = rng(190).normal(0, 1, (H // 2, W)).astype(np.float32).repeat(2, 0)
    y = y + .20 * blur(n, .8) * (.35 + step(.5, .1, b))
    e = np.clip(np.abs(b - blur(b, 6)) * 4, 0, 1)
    return toned(np.clip(y + .5 * e, 0, 1), f, amount=.75)


@frame(191)
def _(f):
    b = np.clip(blur(base(f), 3) * 1.3, 0, 1)
    x = np.stack([swirled(liquid(b, 191, 300 + 18 * c, (2, 3)), (.62, .30), .75, -1.6 - .05 * c) for c in range(3)], -1)
    return toned(np.clip(x * 1.1, 0, 1), f, amount=.8)


@frame(192)
def _(f):
    return toned(np.maximum(np.maximum(edges(base(f), 30, 90, 70, 1) * 1.3, .5 * edges(base(f), 10, 30, 25, 1)), rows_shifted(words_at(f), 4, 192, .47, .54, (2, 5)) * .9), f, amount=.8)


@frame(193)
def _(f):
    y = moved(words_in(f), [(.095, .150, .05), (.150, .165, -.26), (.235, .262, -.03), (.470, .497, .02), (.497, .515, -.02), (.605, .632, .30), (.632, .650, -.12), (.80, .815, .04)])
    return toned(y, f)


@frame(194)
def _(f):
    b = base(f)
    y = np.clip(1.10 - 1.05 * step(.35, .75, blur(np.abs(b - blur(b, 7)) * 4, 2)), 0, 1)
    y = np.minimum(y, 1 - .85 * edges(b, 30, 90, 70, 4))
    y = at_map(y, XX + 9 * np.sign(np.sin(YY / 4.0)) * step(.35, .6, cloud(194, (4, 9))), YY)
    low = step(.66, .70, YY / H) * (XX < .72 * W + 60 * (cloud(195, (9, 30)) - .5))
    weave = .5 + .5 * np.sin(YY / 3.0 + 1.3 * np.sin(XX / 6.0 + 9 * cloud(198, (3, 8))) + 7 * cloud(199, (2, 5)))
    y = y * (1 - low) + low * np.clip(weave * 1.4 - .15, 0, 1)
    for a in (.765, .895):
        y = np.where((np.abs(YY / H - a - .008 * np.sin(XX / 90)) < .012) & (XX < .71 * W), .12 + .25 * cloud(196, (60, 200)), y)
    y = y * (1 - .9 * np.clip(blur(words_at(f), .6), 0, 1))
    return toned(y, f)


def foot_band(x, a, b, seed, level=.24):
    """The dark band a worn print has along its foot, with fine lines in it."""
    n = np.abs(np.sin((YY + 6 * cloud(seed, (4, 9)) * 9) * .9 + XX * .02)) * (.4 + .8 * cloud(seed + 1, (40, 160, 400)))
    k = step(a - .003, a + .003, YY / H) * step(b + .003, b - .003, YY / H)
    k = k * (XX > .02 * W) * (XX < .985 * W)
    band = np.clip(level * n, 0, 1)
    return x * (1 - k[..., None] if x.ndim == 3 else 1 - k) + (np.float32([1.0, .93, .84]) * (band * k)[..., None] if x.ndim == 3 else band * k)


@frame(195)
def _(f):
    x = fringe(words_in(f), 5, 0)
    x = x * step(.985, .975, YY / H)[..., None]
    return toned(foot_band(x, .915, .990, 195), f)


@frame(196)
def _(f):
    y = foot_band(blur(words_in(f), 1.4), .905, .985, 196) * .92 + .10
    n = cloud(197, (3, 8, 60, 160)) - .5
    p = plate(198, 6, 60, 16)
    return toned(np.clip((y + .12 * n) * p + .9 * (1 - p) * rim(198, 6, 60, 16) + .55 * rim(199, 4, 40, 10), 0, 1), f, g=.02)


def folds(y, f, much=.5):
    """The white edges a hard print gives: round each figure, and in the broken ground."""
    a, b, c = monks(f)
    e, n = 0, cloud(209, (14, 33, 70)) - .5
    for m in (a, b * .6, c):
        w_ = at_map(m, XX + 26 * n, YY + 16 * n)
        e = np.maximum(e, np.clip(blur(w_, 1.0) * (1 - blur(w_, 2.4)) * 3.0, 0, 1) * step(.30, .55, cloud(210, (12, 30))))
    return np.clip(y + much * e, 0, 1)


@frame(197)
def _(f):
    y = folds(base(f), f, .3)
    y = np.clip(y + .5 * white_dust(200, 120, 0, .5, 1.4) * step(.40, .30, YY / H), 0, 1)
    return toned(set_on(at_map(y, XX + 12 * (cloud(211, (20, 45)) - .5), YY), words_at(f), .4), f)


@frame(198)
def _(f):
    return toned(burst(words_in(f), .15, .022, (.42, .60)), f)


@frame(199)
def _(f):
    return toned(rows_shifted(words_in(f), 42, 199, .30, 1, (2, 5), .3), f)


@frame(200)
def _(f):
    # the smoke above them turns; no head is touched
    y = folds(base(f), f, .35)
    n = cloud(212, (2, 5, 40, 90, 200), (H // 6, W), .75)
    n = cv2.resize(n, (W, H), interpolation=cv2.INTER_CUBIC)
    s = swirled(np.clip(white_smoke(f) * (.15 + 1.5 * step(.35, .75, n)), 0, 1), (.74, .43), .52, 1.5) * step(.20, .36, YY / H)
    t = step(.49, .40, YY / H + .04 * (n - .5)) * (1 - np.clip(blur(sum(monks(f)), 4) * 2, 0, 1))
    return toned(set_on(y * (1 - t) + .85 * s * t, words_at(f), .4), f)


@frame(201)
def _(f):
    # an old dirty plate
    n, m = .6 * cloud(201, (3, 7, 16)) + .4 * fine(201, 7), fine(202, 2.2)
    dirt = np.clip(.34 + .55 * n + .22 * (m - .5) - .25 * step(.5, 1.3, RAD), 0, 1)
    y = np.maximum(folds(base(f), f, .3) * .95 + .08, dirt * step(.55, .28, YY / H) * .75)
    y = np.clip(y + .45 * scratches(203, 120) + .16 * (m - .5), 0, 1)
    edge = 1 - plate(204, 8, 6, 22)
    y = y * (1 - .8 * edge) + .5 * step(.62, .72, .5 * fine(203, 14) + .5 * m) * step(.8, 1.2, RAD) * (YY < .4 * H)
    return toned(set_on(np.clip(y, 0, 1), words_at(f), .4), f, amount=.75)


@frame(202)
def _(f):
    # it all melts into the dark: the hood of the next shot, its white letters drawn out like water
    b = np.clip(.75 * next_shot() + .45 * edges(next_shot(), 22, 66, 30, 6) + .20 * base(201), 0, 1)
    b = blur(b, 3)
    x = np.stack([liquid(swirled(b, (.50, .50), .95, 1.1 + .035 * c), 202, 330 + 14 * c, (4, 7)) for c in range(3)], -1)
    x = burst(x @ PLAIN, .17, .008, (.45, .45)) * .70 + x * .30
    return toned(np.clip(x * (1.25 - .50 * RAD)[..., None], 0, 1), f, amount=1.0, steep=20)


@frame(203)
def _(f):
    k = np.exp(-((YY / H - .56) / .20) ** 2) * .62 + .20 + .55 * step(.09, .03, YY / H)
    n = cv2.resize(cloud(203, (4, 9, 21, 45), (H, W // 4), .8), (W, H), interpolation=cv2.INTER_CUBIC)
    v = np.clip(k * (-.15 + 2.1 * n), 0, 1)
    y = np.maximum(dashes(v, 204, 9, (4, 16), 1.6), .85 * dashes(v * .8, 205, 13, (8, 30), 1.0))
    y = at_map(y, XX + 14 * np.sin(YY / 9.0), YY + 5 * np.sin(XX / 60))
    return toned(np.clip(blur(y, .7) * 1.35 + .05 + .10 * k, 0, 1), f)


def panel(f):
    """A pale wall behind the reeds, seen at a slant, as theirs is at the upper left."""
    x = square("talldoor", 120, .40, .5, .9, mirror=True, turn=16) @ PLAIN
    k = polygon([(-.1, -.1), (.26, -.1), (.215, .06), (.33, .38), (-.1, .375)], H, W, 1.2)
    return np.clip(.50 + 1.1 * (x - blur(x, 40)) + .30 * (fine(205, 4) - .5), 0, 1), k


@frame(204)
def _(f):
    y = base(f)
    p, k = panel(f)
    leaf = step(.22, .5, y)
    y = np.maximum(y * .9, p * k * (1 - .85 * leaf))
    dots = dashes(np.full((H, W), .10, np.float32), 204, 14, (6, 17), 1.0)
    dots = dots * step(.50, .56, cloud(213, (70, 140), fall=.9)) * step(.12, .30, YY / H) * 1.6
    y = np.maximum(y * step(1.05, .50, YY / H + .25 * XX / W) + y * .35, np.clip(dots, 0, 1))
    return toned(y, f)


def next_shot(f=208):
    """The hood of the Great Schema, where the next shot has it."""
    from shots import hood_whole
    return once("hood-next", lambda: light(square(hood_whole(), 1, 797.7 / 1472, 909 / 2000, .59, turn=15, to=(.65, .45)), 212, amount=.8, clear=.3))


def thick_lines(l, gap=23, wide=9, rise=70, soft=16):
    """Thick white lines that rise and fall with the picture."""
    s, im = blur(l, soft), np.zeros((H, W), np.uint8)
    xs = np.arange(0, W + 4, 4)
    for y0 in range(0, H + rise, gap):
        row = s[min(y0, H - 1), np.minimum(xs, W - 1)]
        pts = np.stack([xs * 16, (y0 - row * rise + 7 * np.sin(xs / 47.0 + y0 / 61.0)) * 16], -1).round().astype(np.int32)
        cv2.polylines(im, [pts[:, None]], False, 255, wide, cv2.LINE_AA, 4)
    return im.astype(np.float32) / 255


@frame(205)
def _(f):
    b = next_shot()
    n = cloud(206, (3, 6, 12, 25)) - .5
    left = thick_lines(np.clip(b + .30 * cloud(205, (3, 7)), 0, 1), wide=6) * step(.50, .45, XX / W + .34 * n)
    white = rows_shifted(step(.655, .685, .55 * fine(208, 16) + .45 * cloud(209, (5, 11, 23)) + .30 * np.exp(-(((XX / W - .36) / .16) ** 2 + ((YY / H - .28) / .07) ** 2))), 10, 207, 0, 1, (3, 8))
    left = np.maximum(left, white * step(.60, .5, XX / W) * step(.10, .2, XX / W))
    torn = rows_shifted(np.clip(b * 1.1, 0, 1), 26, 205, 0, 1, (3, 9))
    v = torn - .34 - .9 * step(.60, .52, XX / W + .25 * n) - .9 * step(.36, .28, YY / H)
    patch, edge = step(.0, .02, v), step(-.06, -.04, v) * step(.02, .0, v)
    x = grey3(left) * (1 - np.clip(patch + edge, 0, 1))[..., None]
    x = x + patch[..., None] * np.float32([.56, .50, .50]) * (.35 + .9 * torn)[..., None] + edge[..., None] * np.float32([.34, .09, .08])
    x = np.maximum(x, (.8 * dashes(np.full((H, W), .16, np.float32), 206, 9, (3, 10)) * step(.90, .96, XX / W + .1 * n))[..., None])
    return np.clip(x * .96 + .05 + grain(f, .012)[..., None], 0, 1)


@frame(206)
def _(f):
    # all of it drawn to the middle, and one word left
    e = edges(next_shot(), 22, 66, 40, 3)
    e = np.maximum(e, .8 * edges(base(204), 22, 66, 40, 2))
    x = pulled(e, (.50, .52), .72, 1.55)
    r = np.hypot(XX / W - .5, YY / H - .52)
    x = burst(x, .11, .020) * .75 + fringe(x, 4) * .5
    x = x * (.10 + .90 * step(.10, .20, r))[..., None]
    m = mask([("his", .535 * W, .515 * H)], 500, 40)
    return toned(np.clip(x * (1 - blur(m, 6)[..., None]) + m[..., None], 0, 1), f)


@frame(207)
def _(f):
    return print_(cards.form(), f, .008)


# ================================================================== after the drop: the short torn runs between the shots
def shot_at(f):
    from shots import SHOTS
    return next(s for s in SHOTS if s[0] <= f <= s[1])


def tone(f, by=None, of=None):
    """The shot that stands at a frame, in one tone and in the reference's steps of light (at the frame `by`, if given).
    of: a frame of another shot, when that one still runs on under this one."""
    s = shot_at(of or f)
    how = {k: v for k, v in s[4].items() if k not in ("keep", "g")}
    return once(("tone", f, by, of), lambda: light(s[3](f), by or f, **how))


@frame(208)
def _(f):
    y = tone(212)
    y = moved(y, [(0, .10, -.05), (.10, .262, .035), (.40, .43, .02)])
    y = stretched(y, .262, .400, .235, 1.7)
    y = rows_shifted(y, 5, 208, .40, 1, (6, 16))
    x = grey3(y)
    k = (np.exp(-((XX / W - .60) / .20) ** 2) * step(.44, .38, YY / H))[..., None]
    return toned(np.clip(x * (1 - k * np.float32([.0, .16, .04])), 0, 1), f)


@frame(209)
def _(f):
    y = rows_shifted(tone(212), 34, 209, 0, .54, (2, 4), .2)
    y = stretched(y, .545, .575, .52, 1.0)
    y = moved(y, [(.62, .66, -.03), (.80, .83, .05)])
    n = dashes(np.clip(blur(tone(212), 20), 0, 1) * .5, 210, 6, (4, 40), .6)
    t = step(.60, .64, YY / H) * .55
    return toned(y * (1 - t) + n * t, f)


@frame(210)
def _(f):
    e = np.maximum(edges(tone(212), 24, 70, 30, 1) * .9, .45 * edges(tone(212), 10, 34, 24, 1))
    e = e * (1 - .35 * (YY.astype(int) % 7 < 3)) + .05
    return toned(static(e, .950, 1, 210, .45, (4, 3), .62), f, steep=14)


@frame(211)
def _(f):
    y = moved(tone(212), [(.18, .20, .02), (.33, .345, -.03), (.52, .54, .02), (.555, .562, -.05), (.70, .712, .03)])
    return toned(rows_shifted(y, 3, 211, .12, .60, (3, 9), .3), f)


@frame(267)
def _(f):
    y = tone(f) * (1 - .30 * (YY.astype(int) % 6 < 3))
    y = np.clip(y * 1.25 + .06 * (fine(267, 1.4) - .5) * 4, 0, 1)
    return toned(static(y, .925, 1, 267, .40, (4, 2), .85), f)


@frame(268)
def _(f):
    y = moved(tone(f), [(.05, .15, -.12), (.15, .22, .06), (.22, .235, .4), (.235, .36, -.03), (.36, .41, .10), (.41, .47, -.08), (.47, .485, .3), (.485, .60, .03), (.60, .795, -.05)])
    y = rows_shifted(y, 6, 268, 0, .795, (3, 9))
    n = 1 - (fine(268, 1.1) > .74) * .9 * step(.45, .60, fine(269, 40) + .25 * (XX / W - .5) + .12)
    return toned(np.where(YY > .795 * H, n, y), f)


@frame(269)
def _(f):
    # poles before the eye, far out of focus, as their dark beams are
    b = blur(tone(268, 268), 20)
    p = bridge()
    h, w = p.shape
    k = np.zeros((H, W), np.float32)
    for deg, s_, x, y in ((-24, 3.4, .50, .30), (-14, 3.0, .55, .60), (62, 3.6, .16, .72)):
        m = cv2.getRotationMatrix2D((w / 2, h / 2), -deg, s_ * W / w * .34)
        m[:, 2] += [x * W - w / 2, y * H - h / 2]
        k = np.maximum(k, cv2.warpAffine(p[: h], m, (W, H), flags=cv2.INTER_CUBIC))
    k = np.clip(blur(np.clip(k, 0, 1), 13) * 1.5, 0, 1)
    x = np.stack([np.clip(np.roll(b, d, 0) * 1.1, 0, 1) * (1 - .93 * np.roll(np.roll(k, d, 0), d, 1)) for d in (13, 0, -13)], -1)
    return toned(np.clip(x + .03, 0, 1), f)


@frame(270)
def _(f):
    return np.clip(cards.played(.20 + .66 * tone(270, 266)) + grain(f, .014)[..., None], 0, 1)


@frame(271)
def _(f):
    y = rows_shifted(np.clip(tone(271, 266) * 1.1 + .1, 0, 1), 7, 271, 0, 1, (2, 3))
    y = y * (.70 + .60 * rng(272).random((H // 3, W // 14 + 1)).astype(np.float32).repeat(3, 0).repeat(14, 1)[:H, :W])
    x = fringe(blur(y, 1.2), 14, 0)
    x = moved(x, [(.12, .30, .03), (.44, .48, -.02)])
    foot = step(.905, .909, YY / H)[..., None]
    n = np.where(fine(273, 1.3) > .55, .52, .30)[..., None] * np.float32([1, 1, 1])
    return toned(np.clip(x * (1 - foot) + n * foot, 0, 1), f)


def net(seed=272):
    """A fisherman's net, drawn tight across the frame: "from now on you will catch men" (Luke 5:10)."""
    im = np.zeros((H * 2, W * 2), np.uint8)
    r = rng(seed)
    for a, k in ((78, 7), (-62, 6), (46, 5)):
        t = math.radians(a)
        for i in range(-k, k + 1):
            o = i * W / k * 1.25 + r.normal(0, 22)
            u = np.linspace(-1.1 * W, 1.1 * W, 60)
            bow = 40 * np.sin(u / 380 + i)
            x = W + 2 * (u * math.cos(t) - (o + bow) * math.sin(t))
            y = H + 2 * (u * math.sin(t) + (o + bow) * math.cos(t))
            cv2.polylines(im, [np.int32(np.stack([x, y], -1) * 8)], False, 255, int(r.integers(13, 22)), cv2.LINE_AA, 3)
    m = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return m * (.72 + .28 * np.sin((XX + YY) / 2.2) * np.sin((XX - YY) / 2.2))                   # it is rope


@frame(272)
def _(f):
    y = tone(272, 266)
    n = fine(275, 1.6)
    b = np.clip((y - .16) * 1.9, 0, 1) + .9 * step(.42, .74, cloud(276, (3, 6, 12, 25)) + .25 * y)      # the light burns into it in lumps
    b = b * (.62 + .76 * n)                                                                         # and it breaks up as a worn tape does
    x = fringe(np.maximum(b, net() * .97), 2, 0)
    return toned(np.clip(x + .10, 0, 1), f)


@frame(273)
def _(f):
    # its lower corner goes to dust
    y = tone(f)
    k = step(.10, -.10, (XX / W - .52) + .85 * (.62 - YY / H)) * step(.40, .60, YY / H)
    r = rng(273)
    n = fine(274, .9)
    away = at_map(y, XX + r.normal(0, 1, (H, W)).astype(np.float32) * 46 * k, YY + r.normal(0, 1, (H, W)).astype(np.float32) * 46 * k, cv2.BORDER_REFLECT_101)
    y = y * (1 - k) + np.where(n > .56, np.clip(away * 1.5 + .15, 0, 1), away * .55) * k
    return toned(np.clip(y + .7 * white_dust(275, 700, .3, .5, 1.8), 0, 1), f)


@frame(361)
def _(f):
    y = moved(tone(f), [(.775, .790, -.03), (.790, .806, .05), (.806, .83, -.015), (.83, .848, .08), (.848, .875, -.04), (.875, .90, .03), (.90, .93, -.01)])
    return toned(moved(y, [(.03, .06, .012), (.06, .10, -.008)]), f)


@frame(362)
def _(f):
    return toned(wavy(tone(f), 3.0, 11, step(.40, .6, cloud(362, (2, 5)))) * (1 - .12 * (YY.astype(int) % 8 < 4)), f)


@frame(363)
def _(f):
    return print_(cards.case(tone(360)), f, .008)


@frame(364)
def _(f):
    y = np.clip(tone(360) * 1.5 + .04, 0, 1)
    return toned(at_map(burst(y, .10, .001, (.42, .5)) @ PLAIN, XX + 26 * (fine(364, 1.5) - .5), YY + 26 * (fine(365, 1.5) - .5)), f)


@frame(365)
def _(f):
    return print_(cards.paper(tone(360)), f, .008)


@frame(366)
def _(f):
    e = blur(np.clip(np.abs(tone(360) - blur(tone(360), 3)) * 3, 0, 1), 1)
    y = .055 + .035 * (fine(366, 1.1) - .5) * 2 + .46 * e * step(.30, .5, cloud(367, (3, 6)))
    y = np.where(YY < .066 * H, .0, y)
    x = grey3(y)
    band = step(.066, .070, YY / H) * step(.192, .186, YY / H)
    c = rng(367).random((H // 3, W // 6, 1)).astype(np.float32).repeat(3, 0).repeat(6, 1) * .42
    c = c * (.86 + .28 * rng(368).random((H // 3, W // 6, 3)).astype(np.float32).repeat(3, 0).repeat(6, 1))
    x = x * (1 - band[..., None]) + c * band[..., None]
    k = (np.exp(-((XX / W - .320) / .035) ** 4) * band)[..., None]
    x = x * (1 - .8 * k) + k * np.float32([.62, .30, .24]) * .9
    s_ = (np.exp(-((XX / W - .225) / .045) ** 6) * band * (np.sin((YY + .25 * XX) / 3.4) > .1))[..., None]
    return np.clip(np.maximum(x, s_ * .9) + grain(f, .008)[..., None], 0, 1)


@frame(367)
def _(f):
    r = rng(367)
    im = np.zeros((H, W), np.uint8)
    for a, b in (((.36, .22), (.56, .52)), ((.56, .02), (.48, .30)), ((.04, .60), (.30, .74)), ((.30, .74), (.24, .92)), ((.45, .60), (.45, .90)), ((.80, .66), (.82, .92)), ((.52, .54), (.80, .56))):
        p, q = np.float32(a) * W, np.float32(b) * W
        n = int(np.hypot(*(q - p)) / 13)
        for i in range(n):                                                         # a seam that came undone
            c = p + (q - p) * (i + .5) / n + r.normal(0, 2, 2)
            t = math.atan2(*(q - p)[::-1]) + r.normal(1.1, .3)
            cv2.line(im, tuple(np.int32((c - 5 * np.float32([math.cos(t), math.sin(t)])) * 8)), tuple(np.int32((c + 5 * np.float32([math.cos(t), math.sin(t)])) * 8)), int(r.uniform(60, 190)), 2, cv2.LINE_AA, 3)
    y = .045 + .45 * scratches(368, 150, .25, 1.0, 5) + .75 * blur(im.astype(np.float32) / 255, .7) + .30 * strokes(tone(360), 369, -30, .60)
    y = np.maximum(y, .55 * np.exp(-((YY / H - .200 - .006 * (cloud(370, (5, 14)) - .5)) / .0020) ** 2) * step(.3, .5, cloud(371, (9, 60))))
    return toned(static(np.clip(y, 0, 1), .938, 1, 367, .42, (4, 3), .55), f, amount=.8)


@frame(392, 393, 394, 395, 396, flows=True)
def _(f):
    return passing(tone(f, 392, 392), tone(f, 397, 397), f, (f - 392) / 5)


def white_light(f, a, b, t, seed):
    """Where the reference smears one picture sideways into the next, ours burns: the first picture goes into white smoke and
    the next comes out of it (his rule: no sideways smear). t: 0 to 1."""
    n = cloud(seed, (3, 7, 15, 31, 63))
    k = step(0, 1, np.clip(1.6 - abs(t - .5) * 2 + 1.1 * (n - .5), 0, 1))
    y = blur(a if t < .5 else b, 10 + 14 * (1 - abs(t - .5) * 2))
    return np.clip(y * (1 - k) + k * (.62 + .50 * n), 0, 1)


@frame(404)
def _(f):
    return toned(white_light(f, tone(403), tone(405), .5, 404), f, amount=.95)


@frame(430, 431, 432, 433, 434, 435, 436, 437, 438, flows=True)
def _(f):
    return passing(tone(f, 430, 430), tone(f, 439, 439), f, (f - 430) / 9)


@frame(441, 442)
def _(f):
    y = tone(f, 440)
    y = blur(y, 5) if f == 441 else y
    n = fine(441 + f, 2.4) - .5
    return toned(at_map(y, XX + 34 * n, YY + (50 if f == 442 else 14) * n), f)


@frame(443)
def _(f):
    # the light of theirs, two white places above and the dark below, but smoke where theirs is smeared
    n = cloud(443, (3, 7, 15, 31, 63))
    u, v = XX / W, YY / H
    two = np.exp(-(((u - .42) / .13) ** 2 + ((v - .06) / .24) ** 2)) + .9 * np.exp(-(((u - .82) / .17) ** 2 + ((v - .16) / .22) ** 2)) + .34 * np.exp(-(((u - .10) / .10) ** 2 + ((v - .52) / .42) ** 2))
    x = blur(tone(442, 440), 9) * .35 * step(.75, .35, v) + 1.5 * two * np.clip(.15 + 1.35 * n, 0, 1.3) + .10 * n
    return toned(np.clip(x, 0, 1), f, amount=.8)


@frame(444)
def _(f):
    return toned(white_light(f, tone(442, 440), tone(446), .52, 444), f, amount=.95)


@frame(445)
def _(f):
    return toned(blur(tone(446), 11), f)


@frame(502)
def _(f):
    # "he has shattered the doors of bronze" (Psalm 107:16): the door breaks into its planks
    y = tone(f, 501)
    r = rng(502)
    out = y * step(.545, .535, XX / W) + .02
    for i in range(9):
        x0, x1 = .54 + .052 * i, .54 + .052 * (i + 1) - .006
        k = ((XX > x0 * W) & (XX < x1 * W)).astype(np.float32)
        t, dx, dy = r.normal(0, 9), r.normal(0, 26), r.normal(-10, 46)
        m = cv2.getRotationMatrix2D(((x0 + x1) / 2 * W, r.uniform(.2, .8) * H), t, 1.0)
        m[:, 2] += [dx, dy]
        a, b = cv2.warpAffine(y, m, (W, H), flags=cv2.INTER_LINEAR), cv2.warpAffine(k, m, (W, H), flags=cv2.INTER_LINEAR)
        out = out * (1 - b * (1 - .0)) + a * (.65 + .5 * r.random()) * b
        out = out * (1 - .55 * blur(b, 7) * (1 - b))
    n = cloud(503, (4, 9, 19, 41))
    out = out + .55 * np.exp(-(((XX / W - .76) / .24) ** 2 + ((YY / H - .86) / .20) ** 2)) * (.2 + 1.1 * n)
    return toned(np.clip(out + .8 * flecks(504, 420, 0, 9) * step(.45, .6, XX / W), 0, 1), f)


@frame(503)
def _(f):
    # and its splinters fly before the hands on the Gospel
    y = tone(f)
    r, im, k = rng(505), np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
    for _ in range(46):
        c, t, a, b = np.float32([r.uniform(0, W), r.uniform(0, .75 * H)]), r.uniform(0, math.pi), r.uniform(8, 46), r.uniform(3, 13)
        u, v = np.float32([math.cos(t), math.sin(t)]), np.float32([-math.sin(t), math.cos(t)])
        p = np.int32([(c + u * a + v * b * .4) * 8, (c + u * a * .5 - v * b) * 8, (c - u * a - v * b * .5) * 8, (c - u * a * .7 + v * b) * 8])
        cv2.fillPoly(im, [p], int(r.uniform(5, 40) if r.random() < .55 else r.uniform(130, 225)), cv2.LINE_AA, 3)
        cv2.fillPoly(k, [p], 255, cv2.LINE_AA, 3)
    k = blur(k.astype(np.float32) / 255, 1.2)
    return toned(y * (1 - k) + im.astype(np.float32) / 255 * k, f)


@frame(521)
def _(f):
    y = np.clip(tone(f), 0, 1)
    b = beads(521, [((.36, .28), (.33, .40), (.34, .52)), ((.58, .42), (.70, .40), (.80, .36), (.76, .46)), ((.47, .60), (.55, .62), (.60, .70)), ((.20, .10), (.30, .06)), ((.02, .93), (.12, .92)), ((.62, .84), (.72, .92))], 521, 8)
    return toned(np.clip(y + b * .95, 0, 1), f)


def plain(f):
    return toned(with_words(base(f), f), f)


def treated(f):
    """One such frame."""
    n = int(f)
    return (FRAMES.get(n) or plain)(f if n in FLOWS else n)
