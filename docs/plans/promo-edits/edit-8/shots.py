"""Promo edit 8, "Facing East": which picture stands in the place of each of the reference's shots.

One shot, one entry: the same kind of picture as theirs at the same second (how near, from where, how large the figure
stands, where the dark is), an Orthodox one. The films are named in fetch.py, the still pictures in art.json.
Where a figure of a film stands further from the next thing than theirs does, it is brought nearer, whole and as it is.
"""
import cv2
import numpy as np

from look import *

SHOTS = []          # (first, last, name, draw(f) -> picture in its own colours, how it is graded)


def shot(first, last, name, **how):
    def keep(draw):
        SHOTS.append((first, last, name, draw, how))
        return draw
    return keep


def at(f, first, start, speed=1.5):
    """Which picture of a film stretch stands at frame f of the edit, when the shot begins at `first` with picture `start`."""
    return start + (f - first) * speed


# ------------------------------------------------------------------ pictures put together from a film's own parts
def hood_whole():
    """The Great Schema's hood, near, with what hangs below it taken from the same scene seen from further off: the Cross,
    IC XC NIKA, Adam's skull, and round the brow "Holy Mighty, Holy Immortal". Its wall is lightened, the hood is not."""
    def make():
        near, far = still("schema", 95), still("schema", 41)
        h, w = near.shape[:2]
        k, l = 1 / .682, 1 / 1.4286
        a = np.float32([(447, 385), (375, 350), (548, 335), (383, 452), (505, 452)]) * l + np.float32([430, 560])
        b = np.float32([(544, 622), (426, 565), (676, 560), (474, 705), (626, 705)]) * k
        m = cv2.estimateAffine2D(a, b, method=cv2.LMEDS)[0]
        tall = 2000
        low = cv2.warpAffine(far, m, (w, tall), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        up = np.concatenate([near, np.repeat(near[-1:], tall - h, 0)])
        yy = np.arange(tall)[:, None, None]
        t = step(h - 90, h - 14, yy).astype(np.float32)
        low = low * np.clip(blur(up, 60)[h - 60].mean() / max(.02, blur(low, 60)[h - 60].mean()), .5, 2)
        x = up * (1 - t) + low * t
        hood = polygon([(500 * k / w, 196 * k / tall), (512 * k / w, 200 * k / tall), (886 * k / w, 731 * k / tall), (1180 * k / w, 1010 * k / tall),
                        (1180 * k / w, 1), (0, 1), (0, 1080 * k / tall), (226 * k / w, 731 * k / tall)], tall, w, 7)
        wall = np.clip(x * 3.0 + .16, 0, 1)
        return over(wall, x, hood)
    return once("hood", make)


@shot(208, 226, "schema", steep=7, amount=.8)
def _(f):
    # the skull at (.65, .45) of the frame, where theirs wears its patch
    x = square(hood_whole(), 1, 797.7 / 1472, 909 / 2000, .59 / (1 + .0016 * (f - 208)), turn=15, to=(.65, .45))
    return blur(x, 7 * step(217, 210, f)) if f < 217 else x


def lid(i=196):
    """The coffin's lid, laid along the foot of the frame as their table is."""
    x = still("coffin", i)
    h, w = x.shape[:2]
    a = np.float32([(.575, .095), (.698, .115), (.340, .900), (.198, .748)]) * np.float32([w, h])
    b = np.float32([(.93, .845), (.90, .975), (.02, .99), (.21, .868)]) * W
    m = cv2.getPerspectiveTransform(a, b)
    k = polygon([(.575, .095), (.698, .115), (.340, .900), (.198, .748)], h, w, .8)
    return (cv2.warpPerspective(x, m, (W, H), flags=cv2.INTER_CUBIC), cv2.warpPerspective(k, m, (W, H)))


@shot(227, 231, "church", clear=.5)
def _(f):
    k = (f - 227) * .0025
    x = square("cells", 3, .735, .33, .92 - k, turn=-15, to=(.40, .28), beyond="turned")      # the church is in three pictures only
    x = dim(x, "foot", .70, .90, .10)
    wood, k = lid()
    x = over(x, x * .2, blur(k, 26) * (1 - k))
    return over(x, wood * .62, k)


def stars(f, much=1.0):
    """Two stars that fall from the upper left (Matthew 24:29)."""
    k = f - 232
    im = np.zeros((H, W), np.uint8)
    head = (W * (.238 + .012 * k), H * (.285 + .030 * k))
    tail = (W * (.160 + .010 * k), -30)
    for n, t in ((3, 1.0), (7, .55), (11, .25)):
        a = (head[0] + (tail[0] - head[0]) * t, head[1] + (tail[1] - head[1]) * t)
        cv2.line(im, tuple(np.int32(np.float32(a) * 16)), tuple(np.int32(np.float32(head) * 16)), 255, n, cv2.LINE_AA, 4)
    cv2.circle(im, tuple(np.int32(np.float32(head) * 16)), 11 * 16, 255, -1, cv2.LINE_AA, 4)
    y = np.linspace(0, H * (.42 + .05 * k), 60)
    x = W * (.285 + .125 * (y / (H * .45)) ** 1.25) + 5 * np.sin(y / 21 + k)
    cv2.polylines(im, [np.int32(np.stack([x, y], -1) * 16)], False, 190, 8, cv2.LINE_AA, 4)
    m = im.astype(np.float32) / 255
    return np.clip(blur(m, 1.4) + .55 * blur(m, 9), 0, 1) * much


def horizon(f):
    """The light on the edge of the sea, and two stars falling."""
    k = f - 232
    x = square("light1", at(f, 232, 200), .60, .47, 1.0, to=(.5, .57))
    x = dim(dim(x, "top", .45, 1.0, .10), "foot", .62, 1.0, .42) * .8
    puff = cloud(41, (3, 7, 16, 36, 80))
    rise = np.interp(XX[0] / W, [0, .12, .35, .55, .68, .85, 1], [.05, .08, .13, .19, .17, .11, .09])[None] * (1.12 - .30 * k)
    fall = np.interp(XX[0] / W, [0, .2, .5, .75, 1], [.01, .04, .12, .13, .10])[None] * (1.10 - .34 * k)
    v = YY / H - (.560 + .030 * XX / W)
    r = np.where(v < 0, -v / rise, v / fall) * (1.55 - 1.1 * puff)
    blast = np.clip(2.2 * np.exp(-np.abs(r) ** 1.7), 0, 1.6)
    return np.clip(x + blast[..., None] + stars(f)[..., None], 0, 1.2)


@shot(232, 234, "horizon", clear=.1)
def _(f):
    return horizon(f)


def dark_figure(name, i, left, right, below=.33):
    """The mask of one dark figure against a light ground: the largest dark body between two uprights of the picture."""
    def make():
        l = blur(still(name, i) @ PLAIN, 1.4)
        h, w = l.shape
        m = (l < below).astype(np.uint8)
        m[:, :int(left * w)] = 0
        m[:, int(right * w):] = 0
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        k = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8) if n > 1 else m
        holes = cv2.connectedComponents(1 - k)[1]
        edge = set(np.unique(np.concatenate([holes[0], holes[:, 0], holes[:, -1]])))
        k = np.where(np.isin(holes, list(edge)) & (k == 0), 0, 1).astype(np.float32)
        return blur(k, 1.2)
    return once(("figure", name, i, left, right), make)


def alone(name, i, spot):
    """The place without the small far figure in it. spot: its middle and its half width and height, in parts of the picture."""
    def make():
        x = still(name, i)
        h, w = x.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        m = (np.maximum(np.abs(xx / w - spot[0]) / spot[2], np.abs(yy / h - spot[1]) / spot[3]) < 1).astype(np.uint8)
        y = cv2.inpaint((x * 255).astype(np.uint8), m, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
        k = blur(m.astype(np.float32), 2)
        return over(x, y, k)
    return once(("alone", name, i, spot), make)


def clouds():
    """A real sky of the same film, 1 where it is middling."""
    def make():
        x = still("light1", 205)
        h, w = x.shape[:2]
        l = blur(x[:int(.42 * h), int(.05 * w):int(.75 * w)] @ PLAIN, 1.5)
        l = cv2.resize(l, (W, int(H * .62)), interpolation=cv2.INTER_CUBIC)
        l = np.concatenate([l, np.repeat(l[-1:], H - len(l), 0)])
        return blur(l, 3) / l.mean()
    return once("clouds", make)


@shot(235, 246, "backman", clear=.12)
def _(f):
    i = int(round(at(f, 235, 24, 1.2)))
    x = square(alone("backman", i, (.500, .655, .042, .185)), 1, .412, .42, 1.0, mirror=True, to=(.53, .42))
    sky = step(.68, .56, YY / H)
    x = x * (1 - sky * (1 - np.clip(.34 * clouds() ** 3.0, .02, 1.2)))[..., None]
    x = lit(x, (.93, .14), .34, .95, fall=1.3)
    x = dim(x, "foot", .60, .92, .22)
    a = dict(cx=.665, cy=.20, size=1.0, mirror=True, to=(.215, .20))
    man = square("backman", i, beyond="dark", **a)
    k = square("backman", i, mask=dark_figure("backman", i, .575, .83), **a)
    x = over(x, man * .55, k)
    return through_light(horizon(f), x, (f - 234.4) / 6) if f < 241 else x


def through_light(a, b, t):
    """From one picture to the next through light: the first burns up as the second comes out of it."""
    t = float(np.clip(t, 0, 1))
    keep_, come = np.clip(1 - t * 1.25, 0, 1), step(0, 1, t)
    return np.clip(a * keep_ + b * come + .30 * (4 * t * (1 - t)) * blur(a, 14), 0, 1.3)


@shot(247, 253, "logs", clear=.25)
def _(f):
    x = square("logs", at(f, 247, 160), .385, .50, 1.36, to=(.50, .52), beyond="turned")
    return lit(x, (.36, .10), .80, .22, fall=1.2)


@shot(254, 256, "whitechurch", clear=.2)
def _(f):
    x = square("whitechurch", at(f, 254, 84), .45, .52, 1.10, to=(.63, .54))
    x = dim(dim(x * .8, "foot", .55, .80, .12), "right", .30, 1.0, .35)
    return lit(x, (.12, .10), .62, 1.0, fall=1.7)


@shot(257, 260, "roak", clear=.1)
def _(f):
    x = square("roak", at(f, 257, 106, 1.2), .635, .30, .56, to=(.72, .56), beyond="turned")
    return dim(x, "foot", .72, 1.0, .35)


@shot(261, 265, "rocks", clear=.2)
def _(f):
    x = square("rocks", at(f, 261, 186), .60, .52, 1.16, turn=90, to=(.48, .60), beyond="turned")
    return dim(x, "foot", .70, 1.0, .35)


@shot(266, 272, "boat", clear=.2)
def _(f):
    return square("boat", at(f, 266, 286), .66, .58, .84, turn=-32, to=(.52, .52), beyond="turned")


@shot(273, 281, "laid", clear=.25)
def _(f):
    return square("laid", at(f, 273, 280), .595, .42, 1.12, turn=-30, to=(.36, .30), beyond="edge", foot=.985, fade=24)
