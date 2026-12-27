"""Promo edit 8, "Facing East": which picture stands in the place of each of the reference's shots.

One shot, one entry: the same kind of picture as theirs at the same second (how near, from where, how large the figure
stands, where the dark is), an Orthodox one. The films and the still pictures are named in art.json.
Where a figure of a film stands further from the next thing than theirs does, it is brought nearer, whole and as it is.
"""
import math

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
    """Which picture of a film stretch stands at frame f of the edit, when the shot begins at `first` with picture `start`.
    Between two of the reference's frames the film simply runs on, each of its own pictures as long as the next."""
    return start + math.floor((f - first) * speed + 1e-6)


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


@shot(227, 231, "church", clear=.8)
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
    y = np.linspace(0, H * min(.42 + .05 * k, .55), 60)                # it goes out where the sea begins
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
    # it sinks fast, then lies as a band on the sea until the next picture has come through it
    rise = np.interp(XX[0] / W, [0, .12, .35, .55, .68, .85, 1], [.05, .08, .13, .19, .17, .11, .09])[None] * float(np.interp(k, [0, 2, 3, 4, 6, 9], [1.12, .52, .42, .37, .31, .26]))
    fall = np.interp(XX[0] / W, [0, .2, .5, .75, 1], [.01, .04, .12, .13, .10])[None] * float(np.interp(k, [0, 2, 3, 4, 6, 9], [1.10, .42, .34, .30, .25, .21]))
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
    n = int(.115 * W)
    x[:, :n] = x[:, n:2 * n][:, ::-1]                               # the edge where he stands in the film: here he stands nearer
    sky = step(.68, .56, YY / H)
    x = x * (1 - sky * (1 - np.clip(.34 * clouds() ** 3.0, .02, 1.2)))[..., None]
    x = lit(x, (.93, .14), .34, .95, fall=1.3)
    x = dim(x, "foot", .60, .92, .22)
    a = dict(cx=.665, cy=.20, size=1.0, mirror=True, to=(.215, .20))
    man = square("backman", i, beyond="dark", **a)
    k = square("backman", i, mask=dark_figure("backman", i, .575, .83), **a)
    x = over(x, man * .55, k)
    return through_light(horizon(f), x, (f - 233.8) / 8) if f < 242 else x


def through_light(a, b, t):
    """From one picture to the next through light: the first burns up as the second comes out of it."""
    t = float(np.clip(t, 0, 1))
    keep_, come = np.clip(1 - t * 1.25, 0, 1), step(0, 1, t)
    return np.clip(a * keep_ + b * come + .30 * (4 * t * (1 - t)) * blur(a, 14), 0, 1.3)


@shot(247, 253, "logs", clear=.25)
def _(f):
    # the church between black logs and hanging branches, as their house between its leaves
    k = 1 + .004 * (f - 247)
    x, up = under_sky("logs", int(round(at(f, 247, 160))), .8)
    x = square(x, 1, .400, up + .44 * (1 - up), 1.26 / k * (1 - up), to=(.52, .53), beyond="dark", fade=40)
    x = lit(x, (.05, .36), .30, .60, fall=1.5, puff=.5, seed=47)
    x = x * (1 - .45 * np.exp(-(((XX / W - .52) / .20) ** 2 + ((YY / H - .16) / .16) ** 2)) * step(.30, .55, x @ PLAIN))[..., None]     # the sky behind the domes stays darker than they are
    near = twigs(247, (1.03, .10, 168, .50, 13), (1.03, -.02, 140, .50, 8), (.90, -.03, 112, .40, 6), (.60, -.03, 80, .22, 4), (.42, -.03, 84, .28, 5), (.33, -.03, 100, .34, 5), (.24, -.03, 84, .42, 6), (.14, -.03, 80, .52, 7),
                 (.04, -.03, 62, .60, 9), (-.03, .22, 26, .50, 9), (-.03, .46, 34, .44, 7), (-.03, .30, 60, .40, 6), (1.03, .36, 160, .30, 7), (1.03, .52, 168, .34, 6), (1.03, .24, 130, .46, 8), (1.03, .70, 190, .26, 5))
    near = np.maximum(near, np.maximum(corner(248, -.02, -.02, .30, .17), corner(249, 1.04, .16, .20, .24)))
    near = np.maximum(nearer(near, 1 + .009 * (f - 247)), step(.86, .99, YY / H + .10 * (cloud(49, (9, 19, 41, 90)) - .5)))
    return over(x, x * .05, near)


@shot(254, 256, "whitechurch", clear=.2)
def _(f):
    x = square("whitechurch", at(f, 254, 84), .45, .52, 1.10, to=(.63, .54))
    x = dim(dim(x * .8, "foot", .55, .80, .12), "right", .30, 1.0, .40)
    x = lit(x, (.16, .16), .42, 1.1, fall=1.3, puff=.55, seed=55)
    far = np.maximum(tree((.94, .06), .86, 1.4), tree((1.02, -.10), 1.05, 1.8, True))
    near = twigs(254, (1.03, .36, 200, .36, 4), (1.03, .20, 170, .30, 3), (-.03, .52, -34, .22, 5), (-.03, .40, 8, .18, 4), (-.03, .60, -8, .24, 5), (-.03, .30, 40, .16, 4), leaf=1.6, small=1.3, soft=1.6)
    return over(over(x, x * .22, far * .9), x * .04, nearer(near, 1 + .009 * (f - 254)))


@shot(257, 260, "roak", clear=.1)
def _(f):
    x = square("roak", at(f, 257, 106, 1.2), .635, .30, .56, to=(.72, .56), beyond="turned")
    for _ in range(2):                                              # the film's grain, large at this nearness, is not leaves
        x = cv2.bilateralFilter(x, 13, .16, 7)
    x = x * (1 - .55 * step(.55, .30, x @ PLAIN) * step(.42, .52, YY / H))[..., None]                # he and the oak stand black before the light, as theirs do
    x = x * (1 - .72 * np.exp(-(((XX / W - .685) / .045) ** 2 + ((YY / H - .395) / .060) ** 2) ** 2))[..., None]      # his collar is not brighter than the sky
    x = lit(x, (.60, .30), .26, .55, fall=1.5, puff=.45, seed=57)
    leaves = twigs(257, (.33, .32, -148, .44, 10), (.33, .16, 208, .40, 8), (.34, .06, 196, .36, 7), (.33, .22, 150, .30, 7), (.30, -.03, 100, .30, 6), (.44, .10, -34, .24, 7), (.47, .16, -14, .30, 6), (.56, -.03, 60, .16, 4), (.72, -.03, 96, .14, 4),
                   (1.03, -.02, 156, .34, 7), (1.03, .12, 176, .20, 5), (1.03, .24, 170, .16, 5), (-.03, .44, 6, .28, 6), (-.03, .56, -12, .22, 5), (-.03, .10, 20, .30, 6), (-.03, .26, 10, .30, 6), leaf=1.7, soft=1.1)
    leaves = np.maximum(leaves, np.maximum(corner(258, -.02, -.04, .34, .15), corner(259, 1.02, -.04, .26, .10)))
    x = over(x, x * .10, nearer(leaves, 1 + .006 * (f - 257)) * .95)
    return dim(x, "foot", .72, 1.0, .35)


@shot(261, 265, "rocks", clear=.1, sharp=.0)
def _(f):
    # from straight above: a boat on black water, white stone over it, as their diver under the light
    x = blur(square("rocks", at(f, 261, 186), .585, .5, .97, turn=90, to=(.5, .43)), 1.2)
    x = lit(x, (.40, .02), .20, .55, fall=1.5, puff=.5, seed=61)
    return dim(x, "foot", .66, 1.0, .40)


@shot(266, 272, "boat", clear=.2)
def _(f):
    return square("boat", at(f, 266, 286), .66, .58, .84, turn=-32, to=(.52, .52), beyond="turned")


def coffin(f):
    """Fr Anatoly laid in his coffin, from above."""
    x = square("laid", at(f, 273, 124), .550, .47, 1.02, turn=-30, to=(.44, .43), beyond="dark")
    u, v = XX / W, YY / H
    face = np.exp(-(((u - .42) / .13) ** 2 + ((v - .33) / .15) ** 2) ** 1.5)      # more light on his face than on the shroud
    down = (u - .44) * .5 + (v - .43) * .866                                       # how far down his body: the light gives out toward the feet
    l = x @ PLAIN
    x = x * (np.minimum(l, .46 + .25 * np.maximum(0, l - .46)) / np.maximum(l, 1e-3))[..., None]
    return x * ((1 + .9 * face) * step(.50, .16, down))[..., None]


@shot(273, 281, "laid", clear=.30, amount=.95, steep=5.0)
def _(f):
    return coffin(f)


# ------------------------------------------------------------------ 14.1 to 15.5: two pictures, one above the other
def edge_mask(points, soft=1.0):
    return polygon(points, H, W, soft)


def lay(ground, picture, points):
    """A picture laid on another as a card is, with a soft shadow at its edge."""
    k = edge_mask(points)
    shade = blur(k, 16) * (1 - k)
    return over(ground * (1 - .75 * shade)[..., None], picture, k)


def book(f):
    """The silver Gospel, a bishop's hand on it."""
    t = f - 287
    x = square("gospel", at(max(f, 287), 287, 62, .8), .50 + .0016 * t, .40, 1.34, to=(.50, .235), beyond="dark", foot=.76)
    return np.clip(x, 0, 1) ** 1.45


def angel(f):
    """The bronze angel of St Isaac's in St Petersburg against a white sky, and the Cross on the dome behind."""
    x = square("art:isaacangel", 1, .455, .25, .82, to=(.30 - .0028 * (f - 287), .580))
    l = x @ PLAIN
    sky = step(.50, .62, blur(l, 1.2)) * step(-.02, .06, x[..., 2] - x[..., 0] + .06)
    y = l * .42 * (1 - sky) + (.86 + .14 * l) * sky
    return np.repeat(y[..., None], 3, -1).astype(np.float32)


SEAM = {282: (.495, .462), 283: (.495, .462), 284: (.545, .470), 285: (.445, .460), 306: (.46, .525), 307: (.47, .520), 308: (.455, .545), 309: (.455, .545)}
IN = {282: (.315, .300, .665, .675), 283: (.335, .320, .645, .655), 284: (.765, .770, .225, .245), 285: (.800, .785, .245, .225)}          # the first card's right edge, the second's left edge
AWAY = {306: (.40, .38, .60, .585), 307: (.44, .43, .56, .57), 308: (.80, .775, .245, .220), 309: (.84, .82, .205, .185)}      # how far the next picture has pushed them out


def step_of(table, f):
    """Where the cards stand at f: they come in by twos of the reference's frames, and within the two at one steady speed."""
    n = int(f)
    a, b = np.float32(table[n]), np.float32(table[n + 1] if n % 2 == 0 else table[n])
    return [float(v) for v in a + (b - a) * (f - n)]


@shot(282, 309, "panels", clear=.25)
def _(f):
    n = int(f)
    if n == 286:
        return np.zeros((H, W, 3), np.float32)
    a, b = step_of(SEAM, f) if n in SEAM else (.485 - .020 * (f - 287) / 18, .455 + .080 * (f - 287) / 18)
    y = lambda x: a + (b - a) * x
    if f < 286:
        ground = coffin(f)
        p, q, r, s = step_of(IN, f)
        x = lay(ground, move(book(287), p - 1), [(-1, -1), (p, -1), (p, 0), (q, y(q)), (-.1, y(-.1))])
        x = lay(x, move(angel(287), r), [(r, y(r)), (1.1, y(1.1)), (1.1, 1.1), (s, 1.1)])
        return x * (.45 if n == 285 else 1)
    if f < 306:
        return lay(book(f), angel(f), [(-.1, y(-.1)), (1.1, y(1.1)), (1.1, 1.1), (-.1, 1.1)])
    p, q, r, s = step_of(AWAY, f)
    new = city(f) * .8
    x = lay(move(book(305), p), move(new, p - 1), [(-.1, -.1), (p, -.1), (q, y(q)), (-.1, y(-.1))])
    low = lay(move(new, s), move(angel(305), r - 1), [(-.1, y(-.1)), (r, y(r)), (s, 1.1), (-.1, 1.1)])
    k = edge_mask([(-.1, y(-.1)), (1.1, y(1.1)), (1.1, 1.1), (-.1, 1.1)])
    return over(x, low, k)


def move(x, dx, dy=0.0):
    """A picture moved whole, sideways or down, in parts of the frame."""
    return cv2.warpAffine(x, np.float32([[1, 0, dx * W], [0, 1, dy * H]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def city(f):
    """The domes of Vladimir in the haze."""
    x = square("rdomes", at(f, 310, 130), .50, .5, 1.0)
    return lit(dim(dim(blur(x, 4), "top", .45, 1.0, .35), "right", .45, 1.0, .4), (.18, .42), .30, .30)


@shot(310, 310, "rdomes", clear=.1)
def _(f):
    return city(f)


def near_spear(k):
    """What stands near the lens at the right, where theirs has a gun: a spear held level and the edge of a round shield, black
    and out of focus. Things only, no man is added. k: how much nearer they have come, 1 at first."""
    m = np.maximum(limb((1.06, .690, 15), (.80, .742, 14), (.50, .803, 11), soft=1.8), corner(311, 1.03, 1.00, .27, .30, .05))
    tip = np.zeros((H, W), np.uint8)
    cv2.fillPoly(tip, [np.int32([(x * W * 16, y * H * 16) for x, y in ((.505, .787), (.470, .797), (.395, .826), (.474, .826), (.508, .818))])], 255, cv2.LINE_AA, 4)
    return nearer(np.maximum(m, blur(tip.astype(np.float32) / 255, 1.8)), k, (.8, .5))


@shot(311, 315, "nyoung", clear=.35)
def _(f):
    # one of St. Alexander Nevsky's host at the left edge, the ranks and their spears beyond, the sky going white
    t = f - 311
    x = square("nyoung", at(f, 311, 34, 1.2), .335, .50, .985 - .021 * t, to=(.205, .493 - .011 * t), beyond="edge")
    sky = step(.42, .66, x @ PLAIN) * step(.44, .60, XX / W + .35 * step(.42, .20, YY / H))
    x = x + sky[..., None] * .10 * t
    return over(x, np.full_like(x, .03), near_spear(1 + .012 * t))


def firs():
    """One black fir of the film, cut from its haze, 1 where the tree is."""
    def make():
        l = blur(still("rhaze", 110) @ PLAIN, 1.2)
        h, w = l.shape
        l = l[:, int(.19 * w):int(.445 * w)]
        m = step(.47, .30, l)
        h, w = m.shape
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        m *= step(1.0, .90, xx / w) * step(0, .06, xx / w)
        return m
    return once("firs", make)


def tree(at_, high, soft=0.0, mirror=False, turn=0.0):
    """The fir, its top at a place of the frame, `high` parts of the frame tall."""
    m = firs()
    h, w = m.shape
    s = high * H / h
    r = math.radians(turn)
    a, b = s * math.cos(r), s * math.sin(r)
    k = -1 if mirror else 1
    t = np.float32([[k * a, -b, 0], [k * b, a, 0]])
    t[0, 2] = at_[0] * W - t[0, 0] * .48 * w
    t[1, 2] = at_[1] * H - t[1, 0] * .48 * w
    y = cv2.warpAffine(m, t, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    return np.clip(blur(y, soft), 0, 1)


def twigs(seed, *stems, soft=.9, leaf=1.0, droop=.05, fork=.24, small=1.0, wind=1.0):
    """Bare dark branches with small leaves, grown from the edge of the frame inward, as those that hang before their pictures.
    stems: (x, y, way in degrees, length in parts of the frame, thickness in pixels[, forks])."""
    def make():
        r = rng(seed)
        k = 2
        im = np.zeros((H * k, W * k), np.uint8)
        d = .0085 * W * k

        def blade(x, y, b):
            ln, wd = r.uniform(.006, .017) * W * k * small, r.uniform(.0020, .0042) * W * k * small
            wd *= abs(math.cos(r.uniform(0, 1.35)))                   # leaves turn: some are seen on their edge
            c, q = math.cos(b), math.sin(b)
            e = [(0, 0), (.3 * ln, wd), (.65 * ln, .8 * wd), (ln, 0), (.65 * ln, -.8 * wd), (.3 * ln, -wd)]
            cv2.fillPoly(im, [np.int32([((x + u * c - v * q) * 8, (y + u * q + v * c) * 8) for u, v in e])], 255, cv2.LINE_AA, 3)

        def grow(x, y, a, long_, w, deep):
            n = max(3, int(long_ * W * k / d))
            side = r.choice([-1, 1])
            pts = [(x, y)]
            turn = r.normal(0, .02)
            for i in range(n):
                turn = .75 * turn + r.normal(0, .055 * wind)
                a += turn + droop * math.cos(a) * (1 - min(1, w / 14))
                x, y = x + d * math.cos(a), y + d * math.sin(a)
                pts.append((x, y))
                t = i / n
                if deep and t > .10 and r.random() < fork:
                    side = -side if r.random() < .8 else side
                    grow(x, y, a + side * r.uniform(.40, 1.05), long_ * r.uniform(.22, .60) * (1 - .5 * t), max(.7, w * r.uniform(.34, .58)), deep - 1)
                if leaf and w < 5 and r.random() < .42 * leaf:
                    blade(x, y, a + r.choice([-1, 1]) * r.uniform(.3, 1.3))
            if leaf and w < 5:
                for _ in range(3):
                    blade(x, y, a + r.uniform(-.9, .9))
            for i in range(n):
                cv2.line(im, tuple(np.int32(np.float32(pts[i]) * 8)), tuple(np.int32(np.float32(pts[i + 1]) * 8)), 255, max(1, int(round(k * w * (1 - .80 * i / n)))), cv2.LINE_AA, 3)
        for st in stems:
            x, y, way, long_, w = st[:5]
            grow(x * W * k, y * H * k, math.radians(way), long_, w, st[5] if len(st) > 5 else 3)
        return blur(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, soft)
    return once(("twigs", seed), make)


def limb(*points, soft=1.6):
    """A bare limb or root through given places of the frame, thick at its first end: (x, y, thickness in pixels)."""
    im = np.zeros((H, W), np.uint8)
    p = np.float32(points)
    p = np.concatenate([2 * p[:1] - p[1:2], p, 2 * p[-1:] - p[-2:-1]])
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, 40)[:, None]
        q = .5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t ** 2 + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3)
        for (x0, y0, w0), (x1, y1, _) in zip(q, q[1:]):
            cv2.line(im, (int(x0 * W * 16), int(y0 * H * 16)), (int(x1 * W * 16), int(y1 * H * 16)), 255, max(1, int(round(w0))), cv2.LINE_AA, 4)
    return blur(im.astype(np.float32) / 255, soft)


def corner(seed, cx, cy, rx, ry, rough=.5):
    """A dark mass near the lens at a corner of the frame, its edge broken, out of focus."""
    d = np.hypot((XX / W - cx) / rx, (YY / H - cy) / ry)
    return step(1.12, .84, d + rough * (cloud(seed, (5, 11, 23, 47, 95)) - .5))


def nearer(m, k, at_=(.5, .5)):
    """A thing that stands in front comes on a little as the picture does."""
    return cv2.warpAffine(m, np.float32([[k, 0, at_[0] * W * (1 - k)], [0, k, at_[1] * H * (1 - k)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def bolt(seed, a, b, wide=3.0, forks=3):
    """Lightning, a thin broken line of light from a to b (Matthew 24:27)."""
    r = rng(seed)
    im = np.zeros((H, W), np.uint8)

    def line(p, q, n, t):
        pts = [np.float32(p), np.float32(q)]
        for k in range(n):
            new = [pts[0]]
            for u, v in zip(pts, pts[1:]):
                d = v - u
                new += [(u + v) / 2 + np.float32([-d[1], d[0]]) * r.normal(0, .13), v]
            pts = new
        for i, (u, v) in enumerate(zip(pts, pts[1:])):
            k = max(1, int(round(t * (1 - .5 * i / len(pts)))))
            cv2.line(im, tuple(np.int32(u * 16)), tuple(np.int32(v * 16)), 255, k, cv2.LINE_AA, 4)
        return pts
    main = line((a[0] * W, a[1] * H), (b[0] * W, b[1] * H), 6, wide)
    for _ in range(forks):
        p = main[int(r.uniform(.2, .75) * len(main))]
        line(p, p + np.float32([r.uniform(-.13, .13) * W, r.uniform(.06, .16) * H]), 4, max(1, wide * .5))
    m = im.astype(np.float32) / 255
    return np.clip(blur(m, .8) + .5 * blur(m, 7) + .35 * blur(m, 34) * 6, 0, 1.2)


def under_sky(name, i, more=.6):
    """A picture with more of its own sky above it: what stands dark against the sky stays, the sky runs on."""
    x = still(name, i)
    h, w = x.shape[:2]
    n = int(more * h)
    row = np.median(x[:max(4, int(.03 * h))], axis=0)
    l = row @ PLAIN
    row = np.where((l < .8 * np.median(l))[:, None], np.median(row, axis=0)[None], row)              # not the dome's own top
    row = cv2.GaussianBlur(row[None], (0, 0), w * .05)
    grow = np.linspace(.62, 1, n)[:, None, None] * row
    y = np.concatenate([grow.astype(np.float32), x])
    dark = step(.80, .60, (y @ PLAIN) / np.maximum(1e-3, blur(y @ PLAIN, h * .06)))[..., None]
    seam = np.exp(-((np.arange(h + n) - n) / (.035 * h)) ** 2)[:, None, None]
    soft = blur(y, h * .025)
    return y * (1 - seam * (1 - dark)) + soft * seam * (1 - dark), n / (h + n)


@shot(316, 324, "dusk", clear=.2)
def _(f):
    k = 1 + .003 * (f - 316)
    x, up = under_sky("dusk", int(round(at(f, 316, 30))))
    x = square(x, 1, .165, up + .42 * (1 - up), 1.16 / k * (1 - up), mirror=True, to=(.60, .57))
    x = x * (1 - .45 * step(.35, .7, x @ PLAIN) * step(.55, .75, XX / W))[..., None]                 # the snow of the roof, not the brightest thing
    x = lit(x, (.40, .36), .34, .22, fall=1.4, puff=.5, seed=16)
    if int(f) in (317, 318):                                           # their two frames of white light
        x = lit(lit(x, (.44, .50), .20, 1.0, squash=1.7, puff=.7, seed=17), (.46, .20), .15, .8, puff=.7, seed=18)
    if f >= 319:                                                  # in the open sky, never on the church
        x = x + (bolt(320 + (int(f) - 319) // 2, (.375, -.02), (.32, .37), forks=2) * [.8, 1, .5, .9, .6, .3][min(5, int(f) - 319)])[..., None]
    far = np.maximum(tree((.18, .13 - .002 * (f - 316)), .90, 1.2), np.maximum(tree((.975, .10), 1.05, 1.2, True), tree((.08, .02), 1.1, 1.2, True)))
    near = np.clip(1.9 * np.maximum(np.maximum(tree((-.03, -.30), 1.9 * k, 7), tree((1.09, -.42), 2.1 * k, 7, True)),
                                    np.maximum(tree((.26, -.34), .74 * k, 5, turn=186), tree((.80, -.40), .80 * k, 5, True, turn=174))), 0, 1)
    near = np.maximum(near, step(.80, .97, YY / H + .13 * (cloud(9, (9, 19, 41)) - .5)))
    x = over(x, x * .16, far * .95)
    return over(x, x * .03, near)


@shot(325, 332, "lampost", clear=.2)
def _(f):
    i = at(f, 325, 20, 1.25)
    x = square("lampost", i, .29, .42, 1.0, to=(.30, .42))
    lamp = square("lampost", i, .868, .43, 1.16, to=(.87, .47))
    k = step(.585, .66, XX / W)
    return over(x, lamp, k)


@shot(333, 334, "sky2", clear=.05)
def _(f):
    x = square("sky2", at(f, 333, 91, 1.0), .395, .40, 1.22, turn=14, to=(.50, .52), beyond="turned")
    x = lit(x, (.90, .50), .35, .55, fall=2)
    ground = step(-.03, .05, (YY / H - .66) - .249 * (XX / W - .5))
    b = bridge()
    h, w = b.shape
    beams = cv2.warpAffine(b, np.float32([[2.0, .10, .20 * W], [-.10, 1.25, -.17 * H]]), (W, H), flags=cv2.INTER_CUBIC)
    beams = np.maximum(beams, cv2.warpAffine(b, np.float32([[.5, -1.5, .30 * W], [1.9, .3, -.34 * H]]), (W, H), flags=cv2.INTER_CUBIC) * step(.30, .22, XX / W))
    x = x * (1 - .95 * np.clip(blur(beams, 1.5), 0, 1))[..., None]
    return x * (1 - .88 * ground)[..., None]


@shot(335, 339, "shoreb", clear=.0, sharp=.3)
def _(f):
    x = square("shoreb", at(f, 335, 116, 1.25), .680, .07, .86, to=(.20, .09))
    x = x * .62 + .34                                             # fog
    return lit(x, (.70, .10), .44, .60, fall=1.5, puff=.38, seed=37)


@shot(340, 344, "hand", clear=.25)
def _(f):
    x = square("hand", at(f, 340, 30, 1.25), .46, .36, 1.12, to=(.55, .33), beyond="dark")
    return dim(x, "foot", .55, .92, .06)


@shot(345, 349, "royalb", clear=.25)
def _(f):
    return square("royalb", at(f, 345, 112, 1.25), .49, .22, .84, mirror=True, to=(.42, .24))


@shot(350, 363, "talldoor", clear=.25)
def _(f):
    x = square("talldoor", at(f, 350, 12, 2.6), .675, .5, 1.0, to=(.50, .5))
    edge = .50
    out = step(edge + .010, edge + .03, XX / W)
    t = step(352, 355, f)                                         # their flash is over: the door falls back, the one who comes stands clear
    wood = np.clip(x * (3.4 - 1.7 * t), 0, 1) * (.55 + .75 * np.exp(-((XX / W - .40) / .30) ** 2))[..., None]
    return over(wood, x * (.20 + .22 * t), out)


@shot(368, 368, "hand-over", clear=.2)
def _(f):
    x = square("hand", 104, .53, .50, .80, to=(.55, .52), beyond="dark")
    k = np.exp(-(((XX / W - .60) / .30) ** 2 + ((YY / H - .46) / .22) ** 2))
    return x * (.10 + .9 * k)[..., None]


@shot(371, 384, "sinai", clear=.0, sharp=.2, amount=.7)
def _(f):
    # the icon of Christ of Sinai: nothing drawn on it, only how much of it stands in the light
    x = square("art:sinai", 1, .440, .2575, .262 / (1 + .0012 * (f - 371)), to=(.465, .42))
    eyes = np.exp(-(((XX / W - .47) / .31) ** 4 + ((YY / H - .41) / .115) ** 2))
    low = np.exp(-(((XX / W - .58) / .27) ** 2 + ((YY / H - .72) / .22) ** 2))
    return x * np.clip(.05 + .80 * eyes + .80 * low, 0, 1)[..., None]


@shot(385, 389, "nhelm", clear=.25)
def _(f):
    return square("nhelm", at(f, 385, 80, 1.2), .5, .5, 1.0)


@shot(390, 392, "rrain", clear=.2)
def _(f):
    i = at(f, 390, 100, 1.2)
    x = still("rrain", int(round(i)))
    h, w = x.shape[:2]
    gate = polygon([(.318, .80), (.318, .20), (.335, .13), (.365, .08), (.405, .055), (.445, .06), (.485, .09), (.515, .14), (.530, .21), (.530, .80), (.62, .93), (.62, 1), (.20, 1), (.24, .90)], h, w, 5)
    y = over(x * .20, np.clip(x * 1.1, 0, 1), gate)
    return square(y, i, .445, .575, 1.02, to=(.42, .57))


def bridge():
    """The film's own footbridge of poles, dark on a white sky, 1 where wood is."""
    def make():
        x = still("sky2", 91)
        l = blur(x @ PLAIN, 1)
        h, w = l.shape
        yy, xx = np.mgrid[0:h, 0:w]
        m = step(.42, .20, l) * step(.475, .455, yy / h)
        return m[:, :int(.325 * w)].astype(np.float32)
    return once("bridge", make)


def footbridge():
    """The film's footbridge where the man has already gone by: its rail, its crossed braces, its two posts that stand in the water."""
    x = still("sky2", 176)
    h, w = x.shape[:2]
    return x[:int(.79 * h), :int(.3735 * w)]                           # words stand below this in the film, he stands right of it


@shot(393, 403, "down", clear=.1)
def _(f):
    # a man from behind at the foot of the frame, a footbridge across behind him, dark boughs in at the upper right
    k = 1 + .003 * (f - 393)
    i = int(round(at(f, 393, 178, 2.0)))
    a = dict(cx=.400, cy=.24, size=1.90 / k, to=(.47, .74))
    x = square("down", i, beyond="edge", fade=30, **a)
    b = footbridge()
    h, w = b.shape[:2]
    s = .745 * W / w * k
    m = np.float32([[s, .035 * s, -.035 * s * .73 * h], [-.035 * s, s, .590 * H - .74 * h * s + .035 * s * .5 * w]])
    far = cv2.warpAffine(b, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    l = far @ PLAIN
    wood = step(.44, .22, l)
    sky = np.clip(.62 * clouds() ** 2.2 + .22, 0, 1.2)
    sky = lit(sky, (.26, .34), .42, .80, puff=.4, seed=39)
    air = step(.545, .525, YY / H)                                    # above the far shore: a sky of the same film, and the bridge on it
    far = np.where(air[..., None] > 0, far * (1 - air[..., None]) + np.repeat((sky * (1 - .92 * wood))[..., None], 3, -1) * air[..., None], far)
    t = step(.665, .735, YY / H)[..., None]
    x = far.astype(np.float32) * (1 - t) + x * t
    man = square("down", i, mask=dark_figure("down", i, .20, .53, .20), **a)
    x = over(x, square("down", i, beyond="dark", **a) * .4, man)
    def make():
        rough = .75 * (cloud(93, (4, 9, 19, 41, 83)) - .5) + .35 * (cloud(95, (60, 130, 260)) - .5)
        rock = step(-.015, .015, .72 * (XX / W - .53) - YY / H + .12 * rough)                          # the overhang at the upper right, and the bank at the right edge
        rock = np.maximum(rock, step(-.02, .02, XX / W - .86 - .10 * np.clip(YY / H - .55, 0, 1) + .16 * rough) * step(1.0, .86, YY / H))
        roots = np.maximum(np.maximum(limb((.655, .06, 17), (.69, .19, 15), (.675, .33, 15), (.715, .46, 14), (.80, .56, 13), (1.03, .63, 12)), limb((.80, .15, 14), (.87, .27, 13), (.95, .34, 12), (1.03, .37, 11))),
                           np.maximum(limb((.70, .43, 13), (.80, .455, 12), (.90, .52, 11), (1.03, .56, 10)), limb((.83, .10, 9), (.80, .30, 7), (.835, .52, 6), (.815, .78, 4))))
        leaves = twigs(394, (.665, .10, 130, .16, 4, 2), (.78, .16, 100, .30, 4, 2), (.93, .30, 120, .34, 5, 2), (1.03, .66, 190, .24, 5, 2), (.97, .55, 130, .34, 5, 2), soft=1.4)
        return np.maximum(rock, np.maximum(roots, leaves))
    vines = once("overhang", make)
    return over(x, np.full_like(x, .012), nearer(vines, 1 + .006 * (f - 393), (.5, .8)))


@shot(405, 411, "nbell", clear=.25)
def _(f):
    return square("nbell", at(f, 405, 30, 1.2), .33, .42, .84)


@shot(412, 414, "nhorn", clear=.25)
def _(f):
    x = square("nhorn", at(f, 412, 20, 1.2), .40, .66, .52)
    return dim(x, "left", .45, .65, .05)


@shot(415, 418, "embrace", clear=.1)
def _(f):
    x = square("embrace", at(f, 415, 150), .530, .58, .60, to=(.50, .56))
    x = x * (.35 + .85 * np.exp(-(((XX / W - .52) / .36) ** 2)))[..., None]
    x = x * (.04 + .96 * step(.13, .30, blur(x @ PLAIN, 2.2)))[..., None]            # they are two black shapes, as theirs are
    return lit(dim(x, "top", .60, 1.0, .35), (.48, .02), .16, .70, squash=1.6, puff=.6, seed=415)


@shot(419, 423, "drag", clear=.0, sharp=.15, g=.030)
def _(f):
    return blur(square("drag", at(f, 419, 285), .62, .62, .74), 1.1)


@shot(424, 428, "bowed", clear=.2, sharp=0)
def _(f):
    """His face in his hand, his arm across the dark: he weeps by the spring."""
    return blur(square("bowed", at(f, 424, 282, 1.5), .50, .36, .56, turn=-14, to=(.18, .42)), 3.5)


@shot(429, 430, "sil", clear=.05)
def _(f):
    return square("sil", at(f, 429, 280), .29, .47, .94, mirror=True)


@shot(431, 442, "light2", clear=.0, sharp=.3)
def _(f):
    x = square("light2", at(f, 431, 180), .765, .50, .86, to=(.58, .52))
    dark = step(.30, .16, x @ PLAIN)[..., None]
    white = lit(x, (.40, .14), .44, .95, fall=1.7, puff=.75, seed=433)
    return dim(white * (1 - dark) + x * .5 * dark, "right", .76, .93, .02)


def lattice():
    """The film's bell tower of poles, a ladder on it and a monk who climbs, as white edges on black."""
    def make():
        x = still("ladder", 130)
        h, w = x.shape[:2]
        l = blur(x @ PLAIN, .8)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        edge = np.clip((l - blur(l, 5)) * 9, 0, 1)
        snow = step(.44, .60, l)
        man = polygon([(.385, .24), (.41, .21), (.44, .22), (.452, .30), (.455, .52), (.43, .56), (.40, .54), (.385, .42), (.36, .32)], h, w, 3)
        m = np.clip(edge + snow, 0, 1) * (1 - man)
        a, b = int(.335 * w), int(.475 * w)
        return m[:int(.93 * h), a:b].astype(np.float32)
    return once("lattice", make)


LAMPS = ((.5745, .2265, .022), (.5775, .3860, .030))                                    # where it is in the photograph, and how wide


def plain_lamps():
    """The tower by night, its lamps without the star that the lens drew round them."""
    def make():
        x = still("art:lavratower", 1).copy()
        for cx, cy, r in LAMPS:
            h, w = x.shape[:2]
            k = np.exp(-((np.hypot(np.arange(w)[None] - cx * w, np.arange(h)[:, None] - cy * h) / (r * w)) ** 4)).astype(np.float32)[..., None]
            x = x * (1 - k) + np.minimum(cv2.medianBlur((x * 255).astype(np.uint8), 41).astype(np.float32) / 255, x) * k
        return x.astype(np.float32)
    return once("plain-lamps", make)


@shot(445, 462, "lavratower", clear=.45)
def _(f):
    k = 1 + .0025 * (f - 445)
    x = square(plain_lamps(), 1, .555, .50, .90 / k, to=(.62, .5))
    b = lattice()
    h, w = b.shape
    s = .235 * W / w * k
    side = np.zeros((H, W), np.float32)
    for n, y0 in ((0, -.02), (1, -.02 + h * s / H), (-1, -.02 - h * s / H)):                         # his ladder goes on above and below him
        part = b if n == 0 else np.concatenate([b[int(.60 * h):], b[int(.60 * h):], b[int(.60 * h):]])[:h]
        side = np.maximum(side, cv2.warpAffine(part, np.float32([[s, 0, -.02 * W], [0, s, (y0 + .10) * H]]), (W, H), flags=cv2.INTER_LINEAR))
    left = step(.225, .20, XX / W)
    return x * (1 - left)[..., None] + (left * side)[..., None]


@shot(463, 467, "moss", clear=.2)
def _(f):
    x = square("moss", at(f, 463, 99), .56, .50, .94, to=(.55, .50))
    x = dim(x, "foot", .62, .95, .35)
    x = x * (.35 + .65 * np.exp(-(((XX / W - .30) / .40) ** 2)))[..., None]
    return lit(x, (.03, .55), .16, 1.4, squash=3.2)


def hangs():
    """The man of the film as he hangs in his ropes, whole, 1 where he is: he is dark and the river behind him is not."""
    def make():
        l = still("rhang", 67) @ PLAIN
        h, w = l.shape
        near = polygon([(.366, .33), (.40, .20), (.52, .20), (.535, .42), (.535, .90), (.36, .90), (.348, .66), (.366, .60)], h, w, 3)
        k = step(.215, .165, blur(l, 1.0)) * near
        whole = polygon([(.374, .42), (.398, .385), (.424, .335), (.444, .295), (.466, .287), (.471, .272), (.478, .272), (.487, .315), (.489, .345), (.484, .37), (.484, .42), (.505, .395), (.518, .378), (.523, .39),
                         (.514, .41), (.500, .445), (.487, .465), (.483, .52), (.474, .51), (.452, .470), (.436, .49), (.441, .56), (.443, .63), (.437, .648), (.430, .66), (.420, .70), (.408, .725), (.405, .80), (.424, .855),
                         (.418, .868), (.405, .862), (.384, .845), (.386, .81), (.391, .72), (.386, .69), (.369, .665), (.369, .648), (.380, .635), (.375, .56), (.378, .50)], h, w, 1.2)
        return np.maximum(k, whole)
    return once("hangs", make)


@shot(468, 472, "rballoon", clear=.5, sharp=.4)
def _(f):
    # a white church of Vladimir's land seen from the air, straight down its wall, and the man who hangs in his ropes before it
    t = f - 468
    i = at(f, 468, 253, 1.2)

    def wall():
        y = cv2.fastNlMeansDenoising((still("rballoon", i) @ PLAIN * 255).astype(np.uint8), None, 5, 5, 15).astype(np.float32) / 255
        h, w = y.shape
        up, low = .835 + .0105 * (i - 250), .690 + .0081 * (i - 250)              # where its corner stands, at the top of the picture and at the foot
        ground = polygon([(up, -.01), (1.01, -.01), (1.01, 1.01), (low, 1.01)], h, w, 2)
        y = y * (.10 + .90 * step(.30, .47, blur(y, 2.0))) * (1 - .8 * ground)     # the ground is as black as their sky
        return np.repeat(y[..., None], 3, -1)
    a = dict(cx=.855 - .002 * t, cy=.45, size=.92 - .045 * t, turn=-81 + 5.0 * t, to=(.50, .40 - .028 * t))
    x = square(once(("wall", i), wall), 1, beyond="edge", **a)
    x = x + (.13 * t * step(.44, .74, cloud(468, (3, 6, 13, 27, 56))) * step(.60, .92, XX / W) * step(.10, .40, YY / H) * step(.20, .06, x @ PLAIN))[..., None]       # their smoke
    x = x * (1 - .45 * step(.50, .95, YY / H - .25 * XX / W))[..., None]
    a = dict(cx=.430, cy=.56, size=1.80 - .15 * t, turn=18 + 3.6 * t, to=(.575, .625 - .012 * t))
    k = square("rhang", 67, mask=hangs(), **a)
    man = square("rhang", 67, **a)
    return over(x, np.clip(man - .07, 0, 1) * 1.5, k)


FLIER = [(.340, 1.0), (.342, .93), (.352, .90), (.352, .80), (.360, .70), (.375, .64), (.400, .598), (.440, .575), (.468, .555), (.490, .525), (.510, .480), (.535, .430), (.565, .385), (.585, .350), (.605, .345),
         (.612, .315), (.625, .302), (.640, .308), (.648, .330), (.650, .360), (.662, .400), (.668, .440), (.668, .480), (.660, .510), (.657, .545), (.660, .565), (.652, .580), (.650, .600), (.640, .630), (.652, .655),
         (.680, .660), (.700, .645), (.715, .640), (.730, .600), (.748, .575), (.760, .585), (.758, .640), (.742, .680), (.742, .740), (.730, .775), (.705, .775), (.690, .790), (.690, .830), (.668, .850), (.655, .868),
         (.640, .870), (.610, .830), (.585, .765), (.560, .790), (.530, .850), (.530, .870), (.548, .905), (.548, .95), (.540, 1.0)]


@shot(473, 482, "rfly", clear=.6, steep=8)
def _(f):
    # a walled monastery and its churches from the air, and the man of the film who flies over them (Andrei Rublev)
    t = f - 473
    x = square("rfly", at(f, 473, 42, 1.2), .615, .40, .80 / (1 + .004 * t), turn=-22, to=(.62, .40), beyond="turned")
    x = cv2.bilateralFilter(x, 7, .08, 4)
    x = np.clip(x * .8 + 1.5 * np.clip(x - .50, 0, 1), 0, 1.2)
    a = dict(cx=.640, cy=.45, size=1.50 / (1 + .006 * t), turn=30 + .35 * t, to=(.36 + .0035 * t, .500 + .001 * t))
    man = still("rman", 52)
    h, w = man.shape[:2]
    k = square(man, 1, mask=polygon(FLIER, h, w, 2), **a)
    ropes = np.maximum(limb((.02, .52, 6), (.03, .25, 6), (.055, -.05, 6)), np.maximum(limb((.115, .46, 7), (.14, .20, 7), (.175, -.05, 7)), limb((.185, .44, 6), (.23, .19, 6), (.275, -.05, 6))))
    x = x * (1 - .93 * ropes * (1 - k))[..., None]
    y = square(man, 1, beyond="dark", **a)
    y = np.clip((y - .03) * .95, 0, 1) + .8 * np.clip(y - blur(y, 9), 0, 1)                         # his straps, his hood and his hands are seen
    return over(x, y, k)


def walkway(f):
    """A monk on a walkway of planks, over dark water, toward a white light on the far shore."""
    k = 1 + .012 * (f - 483)
    i = int(round(at(f, 483, 159)))
    a = dict(cx=.390, cy=.40, size=1.62 / k, to=(.60, .62))
    x = square("gangway", i, beyond="edge", fade=20, **a)
    sea = .62 - (.40 - .035) / 1.62 * k                            # where the far shore stands
    up = step(sea + .008, sea - .008, YY / H)
    puff = cloud(77, (3, 6, 13, 27, 60))
    night = np.repeat((.05 + .10 * puff ** 2)[..., None], 3, -1)
    x = x * (1 - up)[..., None] * .75 + night * up[..., None]
    r = np.hypot((XX / W - .40) / .20, (YY / H - sea) / np.where(YY / H < sea, .15, .05)) * (1.45 - .9 * puff)
    blast = np.clip(1.9 * np.exp(-r ** 1.8), 0, 1.5) + .16 * np.exp(-((YY / H - sea) / .06) ** 2)
    h, w = still("gangway", i).shape[:2]
    man = polygon([(.372, .085), (.378, .062), (.390, .052), (.402, .060), (.408, .085), (.412, .130), (.436, .165), (.446, .250), (.442, .42), (.432, .56), (.425, .70), (.335, .70), (.330, .55),
                   (.333, .30), (.340, .180), (.366, .130)], h, w, 2)
    man = square("gangway", i, mask=man, **a)
    return over(np.clip(x + blast[..., None], 0, 1.2), x * .4, man)


@shot(483, 483, "walkway-door", clear=.15)
def _(f):
    # the same, seen through a black doorway
    x = walkway(f)
    q = np.maximum(np.abs((XX / W - .66) / .37), np.abs((YY / H - .52) / .35))
    round_ = ((np.abs((XX / W - .66) / .37)) ** 7 + (np.abs((YY / H - .52) / .35)) ** 7) ** (1 / 7)
    return x * (.02 + .98 * step(1.01, .99, round_ if q.max() else q))[..., None]


@shot(484, 487, "walkway", clear=.15)
def _(f):
    return walkway(f)


def sparks(seed, n, low=0.0, high=1.0, small=1.2, large=4.5):
    """Embers in the air: plain round points of light, near ones larger and softer."""
    r = rng(seed)
    a, b = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
    for _ in range(n):
        x, y, z = r.uniform(0, W), r.uniform(low, high) * H, r.random() ** 3
        cv2.circle(b if z > .5 else a, (int(x * 16), int(y * 16)), int((small + (large - small) * z) * 16), int(r.uniform(120, 255)), -1, cv2.LINE_AA, 4)
    return np.clip(blur(a.astype(np.float32) / 255, .6) + .8 * blur(b.astype(np.float32) / 255, 2.6), 0, 1)


@shot(488, 490, "rails", clear=.2)
def _(f):
    # poles under snow, white on a black sky, and embers
    x = square("embrace", at(f, 488, 100), .185, .50, .84, turn=17, to=(.50, .60), beyond="dark")
    l = x @ PLAIN
    y = step(.36, .62, l) * .80 + l * .06
    y = y * step(1.12, .55, np.hypot(XX / W - .5, YY / H - .75))
    y = y + sparks(488 + int(f), 60, 0, .85) * .9
    return np.repeat(np.clip(y, 0, 1)[..., None], 3, -1).astype(np.float32)


@shot(491, 497, "rhaze", clear=.15)
def _(f):
    # a church that stands in the smoke and fire of Vladimir, and one who watches
    i = at(f, 491, 140, 1.2)
    n = int(round(i))
    x = still("rhaze", n)
    h, w = x.shape[:2]
    s_ = -.0006 * (n - 112)
    church = polygon([(a_ + s_, b_) for a_, b_ in ((.488, 1.02), (.485, .60), (.495, .585), (.520, .555), (.548, .560), (.560, .575), (.585, .545), (.596, .520), (.594, .300), (.602, .250), (.618, .205),
                                                  (.632, .188), (.634, .150), (.638, .150), (.640, .188), (.655, .205), (.675, .245), (.686, .300), (.690, .520), (.712, .545), (.735, .560), (.762, .575), (.765, 1.02))], h, w, 3)
    a = dict(cx=.60, cy=.5, size=1.0, mirror=True, turn=-7, to=(.36, .53))
    haze = blur(square(x, 1, beyond="turned", **a), 5) @ PLAIN
    own = blur(square(x, 1, beyond="turned", **a), 1.2) @ PLAIN
    k = square(x, 1, mask=church, **a)
    fl = np.zeros((H, W), np.float32)
    for m, (cx, cy, size, to, mir) in enumerate(((.72, .60, .72, (.30, .60), False), (.55, .55, .60, (.62, .56), True), (.86, .60, .78, (.10, .58), True))):
        y = square("rburn", at(f, 491, 108, 1.2) + m, cx, cy, size, mirror=mir, to=to, beyond="dark") @ PLAIN
        fl = np.maximum(fl, step(.42, .85, y) * step(.16, .34, YY / H) * step(.70, .58, YY / H))
    puff = cloud(91, (4, 9, 19, 41, 83))
    glow = np.exp(-(((XX / W - .36) / .36) ** 2 + ((YY / H - .46) / .20) ** 2))
    back = haze * .45 * (.5 + puff) + .55 * glow * puff ** 1.2 + .95 * fl * glow ** .3
    front = np.clip(own * .42 + 2.6 * (own - blur(own, 14)), 0, 1) * step(1.0, .55, YY / H) + .10
    y = back * (1 - k) + front * k
    y = y + .55 * fl * step(.52, .62, YY / H) * glow * k                                              # and some of it before the wall
    y = y * (1 - .8 * tree((.70, .22), .80, 2.0))
    y = dim(dim(y, "right", .60, .98, .30), "foot", .62, .95, .30)
    m = still("rmonk", 10)
    h, w = m.shape[:2]
    who = polygon([(.715, .160), (.735, .175), (.747, .215), (.748, .265), (.752, .305), (.778, .375), (.790, .55), (.800, .80), (.803, 1), (.600, 1), (.606, .80), (.620, .55), (.640, .375), (.678, .300),
                   (.686, .250), (.688, .205), (.700, .172)], h, w, 2.2)
    a = dict(cx=.715, cy=.17, size=1.18, to=(.845, .30))
    man, k = square(m, 1, beyond="dark", **a) @ PLAIN, square(m, 1, mask=who, **a)
    return np.repeat((y * (1 - k) + man * .22 * k)[..., None], 3, -1).astype(np.float32)


@shot(498, 500, "furnace", clear=.35, keep=.55)
def _(f):
    # the youth in the fire (Daniel 3): only light and tone, nothing drawn
    x = square("art:furnace", 1, .508, .43, .92 / (1 + .006 * (f - 498)), to=(.42, .46))
    cold = np.clip((x[..., 2] - x[..., 0]) * 6, 0, 1)[..., None]                                      # its blue ground goes grey, its fire stays red
    x = x * (1 - cold) + (x @ PLAIN)[..., None] * cold
    x = dim(x * .85, "left", .60, 1.0, .35)
    return lit(x, (.90, .16), .30, 1.0, fall=1.9, puff=.5, seed=499)


@shot(501, 502, "talldoor-in", clear=.3)
def _(f):
    x = square("talldoor", at(f, 501, 200), .565, .5, 1.0, mirror=True)
    door = step(.62, .70, XX / W)
    return over(x, np.clip(x * 1.7, 0, 1), door)


@shot(503, 503, "gospel-hands", clear=.3)
def _(f):
    return square("gospel", 300, .45, .5, .9, mirror=True)


@shot(504, 505, "bowed", clear=.25)
def _(f):
    return square("bowed", at(f, 504, 40), .5, .5, 1.0)


@shot(506, 509, "room", clear=.2)
def _(f):
    return square("room", at(f, 506, 190), .60, .45, .9, mirror=True, turn=12)


@shot(510, 513, "nfallen", clear=.25)
def _(f):
    x = square("nfallen", at(f, 510, 180, 1.2), .5, .5, 1.0, turn=10)
    return dim(x, "foot", .45, .95, .30)


@shot(514, 516, "torches", clear=.25)
def _(f):
    return square("torches", at(f, 514, 40, 1.25), .45, .5, .95)


@shot(517, 519, "taper", clear=.1)
def _(f):
    return dim(square("taper", at(f, 517, 34, 1.25), .52, .5, .8, turn=62), "top", .70, .86, .02)


@shot(520, 522, "profile", clear=.15, amount=.75, steep=2.6, sharp=.25)
def _(f):
    # his face from the side, the ear at the left and the light coming from the right, bent forward as theirs is
    x = still("profile", int(round(at(f, 520, 100, 1.25))))
    h, w = x.shape[:2]
    k = np.exp(-(((np.arange(w)[None] / w - .546) / .030) ** 2 + ((np.arange(h)[:, None] / h - .185) / .062) ** 2) ** 2)[..., None].astype(np.float32)
    x = x * (1 - k) + np.minimum(x, .012) * k                                        # a hair on the film, taken off
    x = square(x, 1, .615, .52, 1.10, turn=15, to=(.655, .50), beyond="dark", fade=90)
    return x + (.055 * step(.02, .20, blur(x @ PLAIN, 90)) + .03)[..., None] * step(.0, .5, 1 - x)      # their shadows are not empty


# ------------------------------------------------------------------
BLACK = (369, 370, 372, 373)                                         # theirs are black there: the face comes out of the dark twice


def picture(f):
    """The shot that stands at a frame, in the reference's light and colour of that moment."""
    if int(f) in BLACK:
        return np.clip(NIGHT + grain(f, .004)[..., None], 0, 1).astype(np.float32)
    s = next(s for s in SHOTS if s[0] <= int(f) <= s[1])
    return graded(s[3](f), f, **s[4])
