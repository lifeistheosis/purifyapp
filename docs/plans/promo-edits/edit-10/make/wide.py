import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
from multiprocessing import Pool

def gate():
    a = crop("loc/big/gate-full.jpg", (660, 2105, 2560, None))
    g = levels(gray(a), .03, .93, .90)
    f = np.exp(-1.1 * field(g.shape, .527, .315, .085, .17, 2.2)); g = g * (1 - f) + np.clip(g * 1.25, 0, 1) ** .66 * f
    t = tone(g); t = near(t, .5, .5, .46, .66, 5)
    save(deep(edges(t, .5, .44, .58, .78, .9, 2.6), .86, .74, .92), "gate")
def monk():
    a = crop("loc/big/monk.jpg", (10, 110, 2270, None))
    g = levels(gray(a), .02, .97, 1.12)
    t = tone(g); save(foot(edges(t, .62, .48, .62, .80, 1.05, 2.4), .5, .74), "monk")
def shelf():
    a = crop("loc/big/shelf-full.jpg", (190, 1180, 2440, None))
    g = levels(gray(a), .06, 1.0, 1.75) * .62
    g = g * (1 + 1.1 * np.exp(-1.2 * field(g.shape, .80, .28, .20, .34, 2)) + .55 * np.exp(-1.2 * field(g.shape, .20, .62, .20, .30, 2)))
    t = tone(np.clip(g, 0, 1)); t = near(t, .5, .5, .30, .5, 6)
    save(edges(t, .52, .48, .70, .82, .85, 2.2), "shelf")
def inherit():
    a = crop("loc/big/gate-full.jpg", (150, 560, 2730, None))
    g = levels(gray(a), .03, .98, 1.15) * .74
    t = tone(g); save(edges(t, .5, .5, .66, .78, .9, 2.2), "inherit")
def dark():
    a = crop("loc/big/shelf-full.jpg", (160, 1880, 1500, None))
    g = levels(gray(a), .07, 1.0, 1.6); g = np.minimum(g, .42 + (g - .42) * .25) * .66
    t = tone(g, NIGHT); save(edges(t, .5, .56, .54, .58, 1.15, 2.0, .0), "dark")
def sepulchre():
    a = crop("loc/big/2019704722.jpg", (170, 250, 3430, None))
    g = levels(gray(a), .05, .97, 1.25)
    t = tone(g); save(foot(edges(t, .48, .5, .62, .74, 1.0, 2.2), .5, .74), "sepulchre")
def candles():
    a = crop("loc/big/2019694721.jpg", (150, 250, 3450, None))
    g = levels(gray(a), .05, .95, 1.2)
    t = tone(g); save(foot(edges(t, .5, .46, .62, .76, 1.0, 2.2), .5, .74), "candles")
def solv():
    a = crop("loc/brum/03000.jpg", (70, 1330, 1990, None))
    a = warm(levels(a, .02, .80, .92), .25) * .88; save(edges(a, .5, .46, .66, .80, .85, 2.2), "solv")
def elijah():
    a = crop("loc/brum/04270.jpg", (150, 190, 2880, None))
    a = np.clip(levels(a, .0, .62, .82), 0, 1); a = red(warm(a, .75, (1.0, .78, .50)), 1.10, .93, .80) * .80
    a = np.clip(lamp(a, .495, .50, .13, .30, .55), 0, 1)
    save(edges(a, .5, .48, .66, .82, .85, 2.2), "elijah")
def tomb():
    a = crop("loc/big/2019704722.jpg", (170, 300, 3430, None))
    g = levels(gray(a), .05, 1.0, 1.5); g = np.minimum(g, .5 + (g - .5) * .35) * .88
    save(edges(tone(g, NIGHT), .5, .5, .64, .78, .9, 2.2), "tomb")
def nadein():
    a = crop("loc/brum/04243.jpg", (60, 1180, 1990, None))
    a = red(warm(levels(a, .0, .80, 1.1), .35), 1.10, .90, .74) * .84; save(edges(a, .5, .52, .62, .76, .9, 2.2), "nadein")
def nicaea():
    W, H = 1920, 1080
    c = crop("loc/color/gospel-old-cover.jpg", (1500, 1830, 3120, None))
    c = tone(levels(gray(c), .12, 1.0, 1.5) * .46)
    p = Image.open(S + "art/find/eu/Concil1.jpg").convert("RGB"); p = p.resize((1760, int(p.height * 1760 / p.width)), Image.LANCZOS)
    m = Image.new("L", p.size, 255); m = m.rotate(3.2, Image.BICUBIC, expand=True); q = p.rotate(3.2, Image.BICUBIC, expand=True)
    at = ((W - q.width) // 2 - 20, (H - q.height) // 2 - 10)
    sh = Image.new("L", (W, H), 0); sh.paste(m, (at[0] + 16, at[1] + 26)); sh = np.asarray(sh.filter(ImageFilter.GaussianBlur(26)), np.float32) / 255
    c = c * (1 - .85 * sh)[..., None]
    M = Image.new("L", (W, H), 0); M.paste(m, at); Q = Image.new("RGB", (W, H)); Q.paste(q, at)
    M = np.asarray(M, np.float32)[..., None] / 255; Q = np.asarray(Q, np.float32) / 255
    Q = warm(levels(Q, .03, 1.0, 1.55), 1.0, (1.0, .745, .455)) * .98
    a = c * (1 - M) + Q * M
    save(foot(edges(a, .47, .42, .52, .66, 1.2, 2.2, .03), .5, .76), "nicaea")
def women():
    a = crop("loc/big/2019707572.jpg", (380, 190, 3240, None))
    g = levels(gray(a), .03, .97, 1.15)
    t = tone(g, PLAIN); save(foot(edges(t, .55, .48, .80, .92, .55, 2.6), .5, .74), "women", .0030, .016)
def manger():
    a = crop("loc/big/manger-full.jpg", (190, 330, 3830, None))
    g = levels(gray(a), .05, .92, .98)
    g = g * (1 + .55 * np.exp(-1.2 * field(g.shape, .70, .42, .20, .44, 2)))
    t = tone(np.clip(g, 0, 1)); save(foot(edges(t, .62, .46, .60, .78, 1.0, 2.2), .55, .74), "manger")
def icono():
    a = crop("loc/color/iconostasis-yaroslavl.jpg", (60, 420, 3140, None))
    a = warm(sat(levels(a, .02, .92, 1.2), .95), .8, (1.0, .74, .44)) * .86
    a = near(a, .5, .5, .34, .55, 6); save(edges(a, .5, .48, .62, .78, .9, 2.2), "icono")
def book():
    a = crop("loc/color/gospel-old-page.jpg", (560, 610, 2960, None), turn=5)
    l = gray(a)[..., None]; sa = (a.max(-1) - a.min(-1))[..., None]
    a = warm(levels(a, .03, 1.0, 1.35), .75, (1.0, .80, .55))
    save(deep(edges(a, .56, .44, .50, .62, 1.25, 2.2, .02) * 1.08, .8, .76, .93), "book")
def paul():
    a = crop("art/src/paul-rembrandt.jpg", (330, 2360, 1990, None))
    a = warm(levels(a, .02, .74, .86), .30); save(foot(edges(a, .5, .48, .66, .80, .85, 2.3), .5, .76), "paul")
def martyrs():
    a = crop("art/src/christian-martyrs-gerome.jpg", (20, 20, 1780, None))
    a = warm(sat(levels(a, .04, 1.0, 1.45), 1.05), .35); save(foot(edges(a, .46, .54, .64, .74, .95, 2.2), .5, .76), "martyrs")
def ambrose():
    a = crop("art/find/eu/Theodo6.jpg", (60, 330, 1120, None))
    a = warm(sat(levels(a, .03, 1.0, 1.3), 1.02), .30); save(foot(edges(a, .5, .46, .66, .80, .9, 2.3), .5, .76), "ambrose")
def council():
    a = crop(os.environ.get("REPO", "/home/user/purifyapp") + "/public/history/media/first-council-of-constantinople.v1.jpg", (10, 168, 937, None))
    a = warm(sat(levels(a, .03, 1.0, 1.25), .95), .30); save(deep(edges(a, .5, .44, .70, .84, .8, 2.4), .88, .74, .93), "council")
def page(src, box, name, g=1.25, k=.3, f=.93, hi=1.0, lo=.05, s=.9):
    a = crop("pages/big/" + src, box)
    a = warm(sat(levels(a, lo, hi, g), s), k); save((deep(edges(a, .5, .44, .74, .92, .62, 2.6), f) if f > .5 else foot(edges(a, .5, .44, .74, .92, .62, 2.6), f, .70)), name, .0022)
def bible(): page("bible-1611.jpg", (560, 2400, 3180, None), "bible", 1.35, .35)
def epistles(): page("epistles-1719.jpg", (120, 1290, 1960, None), "epistles", 1.3, .2)
def justin(): page("justin-1709.jpg", (110, 190, 1750, None), "justin", 1.3, .2, .2)
def macarius(): page("macarius-1721.jpg", (90, 260, 1930, None), "macarius", 1.3, .2, .2)
def philokalia(): page("philokalia-1893.jpg", (380, 560, 1800, None), "philokalia", 1.35, .3, .2)
def slavonic(): page("bible-slavonic-1751.jpg", (360, 1180, 1880, None), "slavonic", 1.3, .2, .2)
def athanasius(): page("athanasius-1891.jpg", (220, 540, 1830, None), "athanasius", 1.3, .35, .2, s=.35)
def gold():
    a = crop("loc/color/gospel-varsonofia.jpg", (250, 560, 2750, None))
    l = gray(a); s = a.max(-1) - a.min(-1)
    h, w = l.shape; x = np.arange(w, dtype=np.float32) / w
    inside = np.clip((x - .175) / .03, 0, 1) * np.clip((.815 - x) / .02, 0, 1)
    a = warm(levels(a, .04, 1.0, 1.5), .30) * .74
    a = a * (.03 + .97 * inside[None, :, None])
    save(edges(a, .5, .5, .46, .74, 1.0, 2.0), "gold")
ALL = [manger, candles, solv, elijah, tomb, nadein, nicaea, gate, monk, shelf, inherit, dark, sepulchre, women, icono, book, paul, martyrs, ambrose, council, bible, epistles, justin, macarius, philokalia, slavonic, athanasius, gold]
def run(n): globals()[n]()
if __name__ == "__main__":
    want = sys.argv[1:] or [f.__name__ for f in ALL]
    with Pool(2) as p: p.map(run, want, 1)
