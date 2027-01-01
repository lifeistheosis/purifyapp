import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import look
from look import *
from multiprocessing import Pool
W, H = 1080, 1920
def put(a, name, fr=.0016, gr=.012):
    a = grain(fringe(np.clip(a, 0, 1), fr), gr)
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{S}make/tall/{name}.png")
def cut(p, box, **k): return crop(p, box, W, H, **k)
def gate():
    a = cut("loc/big/gate-full.jpg", (940, 1250, 2260, None)); g = levels(gray(a), .03, .93, .90)
    f = np.exp(-1.1 * field(g.shape, .546, .508, .125, .078, 2.2)); g = g * (1 - f) + np.clip(g * 1.25, 0, 1) ** .66 * f
    t = near(tone(g), .5, .6, .62, .42, 5); put(deep(edges(t, .5, .56, .74, .44, .95, 2.4), .88, .66, .80), "gate")
def bible():
    a = cut("pages/big/bible-1611.jpg", (760, 1700, 3160, None)); a = warm(sat(levels(a, .05, 1.0, 1.35), .9), .35)
    put(deep(edges(a, .5, .40, .84, .62, .6, 2.6), .95, .63, .76), "bible", .0022)
def shelf():
    a = cut("loc/big/shelf-full.jpg", (250, 400, 1950, None)); g = levels(gray(a), .06, 1.0, 1.7) * .60
    g = g * (1 + .9 * np.exp(-1.2 * field(g.shape, .70, .26, .40, .16, 2)) + .6 * np.exp(-1.2 * field(g.shape, .35, .76, .40, .16, 2)))
    t = near(tone(np.clip(g, 0, 1)), .5, .5, .6, .30, 5); put(edges(t, .5, .5, .84, .68, .85, 2.2), "shelf")
def monk():
    a = cut("loc/big/monk-tall.jpg", (0, 0, 1500, None)); g = levels(gray(a), .02, .97, 1.10)
    x = np.linspace(0, 1, W, dtype=np.float32)[None, :]; y = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    g = g * (1 - .80 * np.clip((.17 - x) / .15, 0, 1) * np.clip((y - .22) / .06, 0, 1))
    t = tone(g); put(deep(edges(t, .55, .36, .70, .44, .95, 2.3), .80, .64, .78), "monk")
def nadein():
    a = cut("loc/brum/04243.jpg", (330, 400, 1730, None)); a = red(warm(levels(a, .0, .80, 1.1), .35), 1.10, .90, .74) * .82
    put(edges(a, .5, .52, .80, .62, .9, 2.2), "nadein")
def solv():
    a = cut("loc/brum/03000.jpg", (200, 40, 1850, None)); a = red(warm(levels(a, .02, .84, 1.05), .35), 1.08, .92, .78) * .84
    put(edges(a, .5, .46, .80, .62, .85, 2.2), "solv")
def women():
    a = cut("loc/big/2019707572.jpg", (1830, 170, 3180, None)); g = levels(gray(a), .03, .97, 1.15)
    put(deep(edges(tone(g, PLAIN), .5, .46, .92, .70, .55, 2.6), .82, .64, .80), "women", .0030, .016)
def manger():
    a = cut("loc/big/manger-full.jpg", (1960, 200, 3330, None)); g = levels(gray(a), .05, .92, .98)
    g = g * (1 + .45 * np.exp(-1.2 * field(g.shape, .62, .42, .42, .26, 2)))
    put(deep(edges(tone(np.clip(g, 0, 1)), .54, .42, .78, .52, .9, 2.3), .80, .66, .82), "manger")
def tomb():
    a = cut("loc/big/2019704722.jpg", (1050, 200, 2344, None)); g = levels(gray(a), .05, 1.0, 1.5); g = np.minimum(g, .5 + (g - .5) * .35) * .88
    put(edges(tone(g, NIGHT), .5, .5, .80, .62, .9, 2.2), "tomb")
ALL = [gate, bible, shelf, monk, nadein, solv, women, manger, tomb]
def run(n): globals()[n]()
if __name__ == "__main__":
    want = sys.argv[1:] or [f.__name__ for f in ALL]
    with Pool(2) as p: p.map(run, want, 1)
