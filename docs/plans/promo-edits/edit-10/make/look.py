# One look for every still: a warm, dark library by lamplight. Crops, tones, darkens the edges, a fine red and cyan fringe, a little grain.
import os
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
# The folder with the pictures of ../STILLS.md, and make/base, make/tall, make/out in it.
S = os.environ["STILLS"].rstrip("/") + "/"
RNG = np.random.default_rng(10)

def crop(path, box=None, W=1920, H=1080, turn=0, flip=False):
    a = Image.open(path if path.startswith("/") else S + path).convert("RGB")
    if turn: a = a.rotate(turn, Image.BICUBIC, expand=False)
    if box:
        x0, y0, x1, y1 = box
        if y1 is None: y1 = y0 + (x1 - x0) * H / W
        a = a.crop(tuple(int(round(v)) for v in (x0, y0, x1, y1)))
    k = max(W / a.width, H / a.height)
    b = a.resize((max(W, round(a.width * k)), max(H, round(a.height * k))), Image.LANCZOS)
    l, t = (b.width - W) // 2, (b.height - H) // 2
    b = b.crop((l, t, l + W, t + H))
    return np.asarray(b, np.float32) / 255

def gray(a): return a @ np.array([0.30, 0.59, 0.11], np.float32)

def levels(x, lo=0.0, hi=1.0, g=1.0): return np.clip((x - lo) / (hi - lo), 0, 1) ** g

WARM = [(0, (7, 4, 3)), (.18, (38, 18, 10)), (.42, (112, 58, 28)), (.66, (190, 119, 62)), (.86, (233, 184, 122)), (1, (251, 229, 188))]
NIGHT = [(0, (6, 4, 4)), (.22, (38, 20, 13)), (.5, (120, 68, 37)), (.78, (206, 144, 84)), (1, (248, 222, 178))]
PLAIN = [(0, (6, 6, 7)), (.5, (118, 117, 116)), (1, (247, 246, 244))]

def tone(g, stops=WARM):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(g, xs, [s[1][c] / 255 for s in stops]) for c in range(3)], -1).astype(np.float32)

def field(shape, cx, cy, rx, ry, soft=2.0):
    h, w = shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((x / w - cx) / rx) ** 2 + ((y / h - cy) / ry) ** 2)
    return np.clip(d, 0, 4) ** soft

def edges(a, cx=.5, cy=.5, rx=.72, ry=.78, k=.9, soft=2.4, floor=.05):
    m = np.exp(-k * field(a.shape, cx, cy, rx, ry, soft))
    return a * (floor + (1 - floor) * m)[..., None]

def lamp(a, cx, cy, rx, ry, k):
    """More light where a lamp would stand."""
    return a * (1 + k * np.exp(-1.2 * field(a.shape, cx, cy, rx, ry, 2)))[..., None]

def red(a, r=1.07, g=.95, b=.84):
    return a * np.array([r, g, b], np.float32)

def near(a, cx, cy, rx, ry, blur=6.0, soft=1.6):
    """Shallow depth: sharp where the eye goes, soft toward the edges."""
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    b = np.asarray(im.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255
    m = np.clip(field(a.shape, cx, cy, rx, ry, 1) - 1, 0, 1)[..., None] ** (1 / soft)
    return a * (1 - m) + b * m

def warm(a, k=.25, tint=(1.0, .80, .56)):
    return a * (1 - k + k * np.array(tint, np.float32) * 1.12)

def sat(a, k):
    g = gray(a)[..., None]
    return np.clip(g + (a - g) * k, 0, 1)

def foot(a, k=.62, start=.66):
    """A little darker at the foot, where the words of the voice stand."""
    h = a.shape[0]; y = np.linspace(0, 1, h, dtype=np.float32)
    m = 1 - k * np.clip((y - start) / (1 - start), 0, 1) ** 1.1
    return a * m[:, None, None]

def deep(a, k=.95, start=.70, end=.87):
    """A printed page falls into the dark before the words of the voice begin."""
    h = a.shape[0]; y = np.clip((np.linspace(0, 1, h, dtype=np.float32) - start) / (end - start), 0, 1)
    return a * (1 - k * (y * y * (3 - 2 * y)))[:, None, None]

def fringe(a, k=.0016):
    h, w = a.shape[:2]
    def scale(c, s):
        im = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8))
        W2, H2 = w * s, h * s
        l, t = (W2 - w) / 2 / s, (H2 - h) / 2 / s
        return np.asarray(im.transform((w, h), Image.AFFINE, (1 / s, 0, l, 0, 1 / s, t), Image.BICUBIC), np.float32) / 255
    return np.stack([scale(a[..., 0], 1 + k * 1.4), a[..., 1], scale(a[..., 2], 1 + k * .1)], -1)

def grain(a, s=.012):
    n = RNG.normal(0, 1, a.shape[:2]).astype(np.float32)
    n = np.asarray(Image.fromarray(((n * 24) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)), np.float32)
    n = (n - 128) / 24
    return a + (n * s * 1.7)[..., None]

def save(a, name, fr=.0016, gr=.012):
    a = grain(fringe(np.clip(a, 0, 1), fr), gr)
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{S}make/base/{name}.png")
