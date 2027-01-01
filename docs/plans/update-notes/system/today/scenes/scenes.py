# The shelf of scenes: cuts each old photograph, tones it and writes it, 1200 by 1600, ready for public/covers/scenes/.
#
#   python3 -I scenes.py <folder to write into> [word ...]      (PLATES=<folder> keeps the plates it fetched)
#
# A new scene is one row in SCENES: its word, the Library of Congress' folder and number, the cut (left, top and width in
# the plate's own pixels; the height follows, three by four), how its light is set (darkest, lightest, curve), and where the
# eye goes (across, down, and how far the light reaches from there). Look at the plate whole before it is cut, and at the
# scene on a phone after. Then `node scripts/covers-avif.mjs` writes the lighter copy beside it, and the scene gets its row in
# lib/today/stories/scenes.ts and in docs/licensing/STORY_SCENES.md. A scene that is replaced gets a new name (.v2).
#
# The look is that of the stills of edit 10 (docs/plans/promo-edits/edit-10/STILLS.md), a little quieter, because words are
# read under it: brown-black shadows, warm lights, the edges falling into the dark. Nothing is drawn or moved, and nothing is taken out but dust on a plate.
import io, os, sys, time, urllib.request
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
W, H = 1200, 1600
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *[".."] * 6))
TONES = [(0, (5, 4, 4)), (.20, (33, 21, 16)), (.45, (108, 74, 51)), (.70, (184, 140, 99)), (.88, (230, 196, 152)), (1, (248, 230, 200))]

#  word: (folder, number, (left, top, width), (darkest, lightest, curve), (across, down, reach across, reach down))
SCENES = {
    "nile":   ("01500", "01514", (3200, 680, 2600), (.04, .97, .76), (.5, .42, .84, .74)),
    "church": ("05900", "05910", (1616, 476, 2670), (.04, 1.0, 1.35), (.5, .46, .78, .70)),
    "tomb":   ("02500", "02527", (2610, 458, 2128), (.04, 1.0, 1.35), (.5, .44, .74, .66)),
    "cave":   ("05400", "05413", (1640, 140, 2960), (.03, 1.0, 1.15), (.5, .40, .84, .70)),
    "desert": ("16300", "16341", (390, 272, 2250), (.05, .92, 1.15), (.5, .42, .84, .72)),
}

# A bright spot that would draw the eye from what the card tells is held back, as a printer does in the darkroom:
# word: [(across, down, reach across, reach down, how much)]. In the church it is a window behind the lamp's chain.
HELD = {"church": [(.488, .217, .034, .050, .36)]}
# Plates whose specks of dust are spotted out: bright, a few pixels wide, and on smooth ground alone (the sand, never the ridge).
DUST = {"desert"}

def plate(folder, number):
    keep = os.environ.get("PLATES"); f = os.path.join(keep, f"{number}.jpg") if keep else None
    if f and os.path.exists(f): return Image.open(f)
    u = f"https://tile.loc.gov/image-services/iiif/master:pnp:matpc:{folder}:{number}u/full/full/0/default.jpg"
    for t in range(5):  # The server answers 503 now and then.
        try: b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "picture-research/1.0"}), timeout=180).read(); break
        except Exception as e: err = e; time.sleep(8 * (t + 1))
    else: raise SystemExit(f"no answer for {number}: {err}")
    time.sleep(4)
    if f: os.makedirs(keep, exist_ok=True); open(f, "wb").write(b)
    return Image.open(io.BytesIO(b))

def cut(im, x, y, w):
    h = w * H / W
    if x < 0 or y < 0 or x + w > im.width or y + h > im.height: raise SystemExit(f"the cut leaves the plate {im.size}: {(x, y, x + w, y + h)}")
    return np.asarray(im.convert("RGB").crop((x, y, x + w, round(y + h))).resize((W, H), Image.LANCZOS), np.float32) / 255

def gray(a): return a @ np.array([.30, .59, .11], np.float32)
def levels(x, lo, hi, curve): return np.clip((x - lo) / (hi - lo), 0, 1) ** curve
def hold(g, spots):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    for cx, cy, rx, ry, much in spots: g = g * (1 - much * np.exp(-((x / W - cx) / rx) ** 2 - ((y / H - cy) / ry) ** 2))
    return g
def spot(g):
    to, px = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)), lambda i: np.asarray(i, np.float32) / 255
    near, mean = px(to(g).filter(ImageFilter.MedianFilter(21))), px(to(g).filter(ImageFilter.BoxBlur(24)))
    rough = px(to(np.abs(g - mean) * 5).filter(ImageFilter.BoxBlur(24))) / 5
    dust = ((g - near > .11) & (rough < .05)).astype(np.uint8) * 255
    m = px(Image.fromarray(dust).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2)))
    return g * (1 - m) + near * m
def tone(g): return np.stack([np.interp(g, [t[0] for t in TONES], [t[1][c] / 255 for t in TONES]) for c in range(3)], -1).astype(np.float32)

def edges(a, cx, cy, rx, ry, k=.9):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x / W - cx) / rx) ** 2 + ((y / H - cy) / ry) ** 2)
    return a * (.04 + .96 * np.exp(-k * np.clip(d, 0, 4) ** 2.6))[..., None]

def smooth(lo, hi, x): t = np.clip((x - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)

def constantine():
    """St. Constantine with his city, from History's own picture of the mosaic: its gold stays gold. The Mother of God sits at
    his side with Christ, and the cut leaves them whole and out. The corner over the city falls into the dark as the vault
    does on his other side: a fragment of her name stood there, and in Arabic the story's way out lay on it."""
    a = cut(Image.open(os.path.join(ROOT, "public/history/media/foundation-of-constantinople.v1.jpg")), 752, 53, 448)
    g = gray(a)[..., None]
    a = edges((g + (levels(a, .03, 1.0, 1.25) - g) * .92) * np.array([1.03, .97, .88], np.float32), .53, .38, .62, .62)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    corner = smooth(1, 1.7, np.sqrt((x / W / .135) ** 2 + (y / H / .23) ** 2))
    return a * ((.07 + .93 * corner) * (.3 + .7 * smooth(-.02, .05, x / W)))[..., None]

if __name__ == "__main__":
    out, words = sys.argv[1], sys.argv[2:] or [*SCENES, "constantine"]; os.makedirs(out, exist_ok=True)
    for w in words:
        if w == "constantine": a = constantine()
        else: f, n, box, light, eye = SCENES[w]; g = gray(cut(plate(f, n), *box)); a = edges(tone(hold(levels(spot(g) if w in DUST else g, *light), HELD.get(w, []))), *eye)
        p = os.path.join(out, f"{w}.v1.jpg")
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
        if w == "constantine": im = im.resize((900, 1200), Image.LANCZOS)  # Its source is 448 across: more would be weight and no detail.
        im.save(p, quality=86, optimize=True, progressive=True)
        print(w, os.path.getsize(p) // 1024, "KB")
