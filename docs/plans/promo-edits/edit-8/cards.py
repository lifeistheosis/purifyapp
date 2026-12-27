"""Promo edit 8, "Facing East": the written cards that stand for one frame each in the reference: the stamped tape, the
crosses, the form, the tape's own word, the box and the stamped paper. Their layout is the reference's; what is written is ours.
"""
import cv2
import numpy as np
from PIL import Image, ImageDraw

from look import *
from treat import *
from words import font


def written(jobs):
    """(text, weight, px, x, y, turn, anchor) in parts of the frame, as one mask."""
    out = np.zeros((H, W), np.float32)
    for t, weight, px, x, y, deg, *rest in jobs:
        n = 4 * W
        im = Image.new("L", (n, n), 0)
        ImageDraw.Draw(im).text((n // 2, n // 2), t, font=font(weight, px), fill=255, anchor=rest[0] if rest else "mm")
        a = np.asarray(im.rotate(-deg, resample=Image.BICUBIC))
        ox, oy = n // 2 - int(x * W), n // 2 - int(y * H)
        out = np.maximum(out, a[oy:oy + H, ox:ox + W].astype(np.float32) / 255)
    return out


def box(x0, y0, x1, y1, seed=1, rag=8.0, tilt=0.0):
    """A torn strip of tape or paper: 1 inside."""
    n = (cloud(seed, (24, 70, 180, 400)) - .5) * rag * 2
    x, y = XX, YY - tilt * (XX - x0 * W)
    return step(1.5, -1.5, np.maximum(np.maximum(x0 * W - x, x - x1 * W), np.maximum(y0 * H - y, y - y1 * H)) + n)


def tape(f=168):
    """Black tape and white, stamped on its side: 01 15 52, for 1 Corinthians 15:52, "the trumpet shall sound"."""
    l = .015 + .22 * scratches(81, 26, dots=8) * step(.4, .8, cloud(80, (3, 60)))
    worn = 1 - .30 * scratches(83, 40)
    grey = box(0, .66, .29, .83, 85, 10) * (.10 + .32 * cloud(86, (3, 40, 160, 380)))
    l = np.maximum(l, grey)
    fade = 1 - .75 * step(.88, .96, XX / W) * (.5 + cloud(87, (60, 200)))
    l = np.maximum(l, box(-.1, .482, .965, .672, 82, 7, .012) * worn * fade)
    l = np.maximum(l, box(.55, .60, .965, .700, 88, 5) * worn * fade)
    l = np.maximum(l, box(.282, .60, .555, .90, 89, 9) * worn)
    l = np.maximum(l, box(-.1, .825, .815, 1.1, 90, 12) * worn)
    l = np.maximum(l, box(.635, .720, .740, .755, 91, 4) * .32)
    digits = written([(c, 700, 104, .388 + .008 * i, .145 + .068 * i, 90) for i, c in enumerate("01155")])
    digits *= 1 - .45 * step(.62, .72, fine(92, 4))
    l = np.maximum(l, digits * .95 * (YY < .475 * H))
    last = written([("2", 700, 104, .43, .535, 90)])
    l = l * (1 - .75 * np.clip(last - cv2.erode(last, np.ones((7, 7), np.uint8)), 0, 1))
    side = 1 - written([("trumpet", 500, 32, .932, .578, -90)])
    l = np.where((XX > .905 * W) & (XX < .96 * W) & (YY > .49 * H) & (YY < .665 * H), np.minimum(np.maximum(l, .42), side), l)
    ink = np.abs(blur(step(.5, .55, l), 9) - .5) < .30                             # dirt along the edges, clean white within
    return np.clip(l - .75 * ink * step(.56, .64, fine(98, 5)) * step(.5, .55, l), 0, 1)


def three_bars(k=400):
    """The Cross, three bars, as a brush would put it."""
    im = np.zeros((k, k), np.uint8)
    for a, b, t in (((200, 14), (200, 388), 64), ((74, 122), (326, 122), 58), ((130, 48), (270, 48), 42), ((122, 262), (278, 322), 50)):
        cv2.line(im, a, b, 255, t)
    m = blur(im.astype(np.float32) / 255, 3.5)
    return step(.40, .58, m + .8 * (cloud(75, (20, 50, 110), (k, k)) - .5) * 4 * m * (1 - m))


def crosses(f=189):
    """Black crosses on white, in the places of the reference's own marks, a tape's break across them."""
    c = three_bars()
    k = c.shape[0]
    d = np.zeros((H, W), np.float32)
    for x, y, s, t in ((.320, .235, .36, -7), (.640, .320, .33, 6), (.875, .030, .30, 5), (.600, .600, .27, -5), (.880, .600, .27, 7), (.160, .820, .125, -8), (.160, .945, .125, 6), (.770, .885, .16, 9),
                       (.490, .985, .12, -6)):
        m = cv2.getRotationMatrix2D((k / 2, k / 2), -t, s * H / k)
        m[:, 2] += [x * W - k / 2, y * H - k / 2]
        d = np.maximum(d, cv2.warpAffine(c, m, (W, H), flags=cv2.INTER_AREA))
    n = cloud(76, (4, 11, 30, 80)) - .5
    d = at_map(d, XX + 60 * n * np.exp(-((YY / H - .43) / .05) ** 2) + 26 * n * np.exp(-((YY / H - .72) / .04) ** 2), YY + 14 * n * np.exp(-((YY / H - .43) / .06) ** 2))
    d = moved(d, [(.425, .440, .05), (.700, .712, -.04)])
    d = d * (1 - np.exp(-((YY / H - .43) / .006) ** 2))
    d = np.maximum(d, .16 * step(.60, .72, cloud(77, (5, 40), (H, W))) * np.exp(-((YY / H - .52) / .10) ** 2) * (XX < .42 * W))
    d = blur(d, 1.0)
    go = lambda s: cv2.warpAffine(d, np.float32([[1, 0, s], [0, 1, s]]), (W, H), borderMode=cv2.BORDER_REPLICATE)[..., None]
    x = np.ones((H, W, 3), np.float32)                                                 # three prints of it, blue to one side and clay to the other
    for s, c in ((-13, (.62, .80, .90)), (-8, (.30, .56, .74)), (13, (.90, .82, .78)), (8, (.80, .62, .54))):
        x = x * (1 - go(s) * (1 - np.float32(c)))
    return x * (1 - .93 * d[..., None]) * INK


def form(f=207):
    """A form with nothing filled in but the Lord's name: IC XC. Name, born, reposed; and 1552 again, upside down."""
    paper = .985 - .10 * scratches(92, 12)
    # crumpled film over the lower part: long fine folds, lit from one side
    big = np.zeros((H, W), np.float32)
    for k, (deg, s_) in enumerate(((-24, 1.0), (31, .7), (8, .5))):
        n = cv2.resize(rng(93 + k).normal(0, 1, (2 * H // 5, 2 * W // 46)).astype(np.float32), (2 * W, 2 * H), interpolation=cv2.INTER_CUBIC)
        big += s_ * cv2.warpAffine(blur(n, 5), cv2.getRotationMatrix2D((W, H), deg, 1), (2 * W, 2 * H), borderMode=cv2.BORDER_REFLECT_101)[H // 2:H // 2 + H, W // 2:W // 2 + W] * cloud(98 + k, (3, 7, 15))
    fold = big - np.roll(np.roll(big, 3, 0), 3, 1)
    fold = np.clip(fold / fold.std() * .055, -.24, .24)
    grey = .80 + fold - .10 * (cloud(94, (3, 7)) - .4) + .05 * (fine(95, 1.2) - .5)
    low = (YY > .465 * H) & (XX > .13 * W)
    p = np.where(low, grey, paper)
    p = np.where((YY > .47 * H) & (XX <= .13 * W), .72 + .16 * (fine(96, 1.5) - .5), p)
    ink = np.zeros((H, W), np.uint8)
    q = lambda *v: tuple(int(a * W) for a in v)
    for a, b, t in (((0, .183), (1, .178), 4), ((.253, .380), (1, .375), 2), ((.253, .462), (1, .458), 3), ((.20, .672), (1, .668), 3), ((.24, .977), (.56, .977), 3), ((.60, .977), (1, .975), 3), ((.44, .08), (.44, .178), 1), ((.44, .47), (.44, .70), 2)):
        cv2.line(ink, q(*a), q(*b), 255, t, cv2.LINE_AA)
    cv2.rectangle(ink, q(.190, .552), q(.258, .570), 255, -1)
    cv2.rectangle(ink, q(.190, .552), q(.208, .655), 255, -1)
    m = ink.astype(np.float32) / 255
    m = np.maximum(m, written([("Name", 500, 27, .258, .397, 0, "lm"), ("Born", 500, 27, .640, .394, 0, "lm"), ("Reposed", 500, 27, .885, .391, 0, "lm"),
                               ("1552", 700, 80, .42, .585, 180), ("COR I", 500, 28, .66, .637, 180), ("IC", 900, 292, .355, .795, 0), ("XC", 900, 292, 1.075, .795, 0)]))
    m = m * (1 - .55 * step(.64, .74, fine(97, 3)))
    return np.clip(p - m * .95, 0, 1)


def tape_word(text="PRAY", at_=(.265, .178), px=150, cell=6):
    """A tape machine's word, in coarse points."""
    im = Image.new("L", (W // cell, H // cell), 0)
    ImageDraw.Draw(im).text((at_[0] * W / cell, at_[1] * H / cell), text, font=font(700, px // cell), fill=255, anchor="mm")
    a = (np.asarray(im) > 110).astype(np.float32)
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_NEAREST)
    return a, cv2.dilate(a, np.ones((9, 9), np.uint8))


def played(l, f=270):
    """The picture in a worn tape's false colours, and its word."""
    c = np.float32([(14, 22, 70), (24, 40, 120), (46, 60, 170), (84, 74, 200), (70, 120, 205), (92, 176, 206), (130, 226, 150), (214, 240, 214), (236, 248, 246)]) / 255
    v = np.clip(l * .80 + .24 * (cloud(271, (3, 6, 12)) - .3), 0, 1)
    t = np.linspace(0, 1, len(c))
    x = np.stack([np.interp(v, t, c[:, k]) for k in range(3)], -1).astype(np.float32)
    lean = (cloud(272, (3, 5)) - .5)[..., None]
    x = np.clip(x + lean * np.float32([.34, -.10, .16]), 0, 1)
    x = blur(x, 1.2)
    line = np.exp(-((YY / H - .310) / .006) ** 2) * (.7 + .5 * cloud(273, (8, 60)))
    rough = np.exp(-((YY / H - .335) / .010) ** 2) * step(.45, .6, cloud(274, (90, 300)))
    foot = step(.88, .96, YY / H)[..., None] * .55
    x = x * (1 - foot) + np.float32([.62, .74, .52]) * (.7 + .5 * cloud(275, (6, 60, 260)))[..., None] * foot
    x = np.clip(x + line[..., None] * .8, 0, 1) * (1 - .55 * rough[..., None])
    x = np.clip(x + white_dust(276, 420)[..., None] * .5, 0, 1)
    a, dark = tape_word()
    x = x * (1 - .6 * blur(dark, 3)[..., None])
    a = np.stack([np.roll(blur(a, .8), 3, 1), blur(a, .8), np.roll(blur(a, .8), -3, 1)], -1)
    return x * (1 - a) + INK * a


def bars(x0, y0, x1, y1, seed=5):
    """A bar code."""
    r, m, x = rng(seed), np.zeros((H, W), np.float32), x0
    while x < x1:
        a = float(r.choice([.0018, .0018, .0036, .0055]))
        m[int(y0 * H):int(y1 * H), int(x * W):int((x + a) * W) + 1] = 1
        x += a + float(r.choice([.0022, .0035, .005]))
    return m


def case(l, f=363):
    """A tape's box: its back, its worn spine with the name on it, its front."""
    x = hard(l, .58, .08) * .95
    s = (XX > .432 * W) & (XX < .565 * W)
    x = np.where(s, .03 + .12 * scratches(361, 60), x)
    n = cloud(362, (120, 260, 420)) - .5
    for e, w_ in ((.438, 3.5), (.560, 4.0)):
        x = np.maximum(x, step(w_, w_ * .4, np.abs(XX - e * W + 5 * n)) * step(.30, .55, .5 + n * 1.5 + .3 * (cloud(363, (9, 30)) - .5)))
    lab = box(-.1, .795, .432, 1.1, 364, 3) * (1 - .10 * scratches(365, 12))
    x = np.where(lab > .5, lab, x)
    x = np.where(bars(.030, .825, .130, .930) > 0, .05, x)
    x = np.maximum(x, written([("PURIFY", 900, 34, .499, .118, 0), ("NIKA", 700, 36, .499, .945, 0)]) * (1 - .4 * step(.6, .7, cloud(366, (80, 200)))))
    x = np.maximum(x, step(8, 3, YY + 14 * n) * .8)
    return np.clip(x, 0, 1)


def paper(l, f=365):
    """White paper torn over the picture, a date stamped on its side: 05 02 2027, Pascha."""
    n, m = cloud(367, (9, 30, 90, 220, 420)) - .5, fine(367, 1.6)
    edge = .175 + .022 * step(.30, .32, YY / H) + .02 * step(.60, .62, YY / H) + .018 * n
    dry = cv2.resize(rng(368).normal(0, 1, (H // 3, W // 40)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)       # the brush went across it
    p = .985 - .16 * step(.8, 1.9, dry) * step(.42, .62, fine(369, 34) + .30 * (.5 - YY / H)) - .05 * step(.62, .75, m) - .30 * scratches(369, 16)
    branch = edges(still_grey_reeds(), 22, 60, 120, 2)
    p = p - .26 * branch * step(.45, .60, XX / W) * step(.75, .55, YY / H)
    for x_ in (.74, .49):                                                        # where it was folded
        p = p - .16 * np.exp(-((XX / W - x_ - .004 * n) / .0016) ** 2) * step(.3, .6, fine(370, 20))
    t = step(-.004, .004, XX / W - edge)
    x = np.clip(l * .55, 0, .5) * (1 - t) + p * t
    x = x * (1 - .8 * np.exp(-((XX / W - edge - .004) / .004) ** 2) * step(.40, .6, .5 + n))
    num = written([(c, 700, 72, .550 - .0045 * i, .955 - .0345 * i, -90) for i, c in enumerate("05022027")])
    x = x * (1 - .95 * num * (1 - .5 * step(.60, .70, fine(371, 2.4))))
    rows = (np.abs(YY / H - .845) < .025) & (YY.astype(int) % 11 < 3)
    x = np.where(rows & (XX > .46 * W), x - .30 * step(.5, .6, fine(372, 3)), x)
    return np.clip(x, 0, 1)


def still_grey_reeds():
    return once("reeds-grey", lambda: blur(square("reeds", 20, .32, .30, .55) @ PLAIN, 1))
