# The sheets of the note's record: each part's versions side by side, the computer over the phone.
#   python3 -I parts.py <folder of whole64.mjs> <folder for the sheets> <DM Sans file> [the old door, computer] [the old door, phone]
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
Image.MAX_IMAGE_PIXELS = None
src, out, face = sys.argv[1:4]
old = sys.argv[4:6]
GROUND, INK, QUIET = (32, 32, 36), (255, 255, 255), (170, 170, 176)
COL, GAP, PHONE = 820, 28, 430
os.makedirs(out, exist_ok=True)

def font(size):
    f = ImageFont.truetype(face, size)
    try: f.set_variation_by_axes([600])
    except Exception: pass
    return f

def cut(tag, a, b):
    j = json.load(open(f"{src}/{tag}.json")); im = Image.open(f"{src}/{tag}.png").convert("RGB"); d = j["dpr"]
    lo = round(j[a] * d) if isinstance(a, str) else round(a * d)
    hi = min(im.height, round(j[b] * d) if isinstance(b, str) else round((j[a] + b) * d))
    return im.crop((0, lo, im.width, hi))

def fit(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

def sheet(name, cols, quality=86):
    """cols: [(label, computer picture, phone picture)]"""
    top, desk, phone = 64, [fit(c[1], COL) for c in cols], [fit(c[2], PHONE) for c in cols]
    dh, ph = max(i.height for i in desk), max(i.height for i in phone)
    w = len(cols) * COL + (len(cols) + 1) * GAP
    s = Image.new("RGB", (w, top + dh + GAP + ph + GAP), GROUND); pen = ImageDraw.Draw(s)
    for i, (label, _, _) in enumerate(cols):
        x = GAP + i * (COL + GAP)
        pen.text((x, 20), label, font=font(26), fill=INK)
        s.paste(desk[i], (x, top)); s.paste(phone[i], (x, top + dh + GAP))
    s.save(f"{out}/{name}.jpg", quality=quality, optimize=True, progressive=True, subsampling=0)
    print(name, s.size, round(os.path.getsize(f"{out}/{name}.jpg") / 1024), "KB")

A = [("Four Apostles", 5), ("The names", 1), ("The years", 2), ("The Our Father", 3)]; B = ["One phone", "Three phones", "Front and side"]
sheet("a", [(label, cut(f"{n}-desk", "a", "learn"), cut(f"{n}-phone", "a", "learn")) for label, n in A])
sheet("b", [(B[i], cut(f"{i+1}-desk", "app", "said"), cut(f"{i+1}-phone", "app", "said")) for i in range(3)])
doors = [("The church", cut("1-desk", "close", 827), cut("1-phone", "close", 514.67)), ("The door alone", cut("1-desk-night", "close", 827), cut("1-phone-night", "close", 514.67))]
if len(old) == 2:
    d, p = (Image.open(f).convert("RGB") for f in old)
    doors.append(("What he saw", d.crop((0, 146, 2880, 1800)), p.crop((0, 222, 1170, 1766))))
sheet("door", doors)
sheet("discover", [("", cut("5-desk", "discover", "app"), cut("5-phone", "discover", "app"))])
sheet("learn-chalice", [("", cut("5-desk", "learn", "sing"), cut("5-phone", "learn", "sing"))])
if os.path.exists(f"{src}/4-desk.json"): sheet("four-apostles-words", [("", cut("4-desk", "a", "learn"), cut("4-phone", "a", "learn"))])  # kept/: the same part, words alone

# the whole page with our three picks: a phone in columns, a computer beside it
def columns(im, n, w):
    im = fit(im, w); h = -(-im.height // n); s = Image.new("RGB", (n * w + (n - 1) * GAP, h), GROUND)
    for i in range(n): s.paste(im.crop((0, i * h, w, min(im.height, (i + 1) * h))), (i * (w + GAP), 0))
    return s
for k, n, w in (("phone", 6, 390), ("desk", 3, 900)):
    s = columns(Image.open(f"{src}/5-{k}.png").convert("RGB"), n, w); f = f"{out}/whole-{'phone' if k == 'phone' else 'computer'}.jpg"
    s.save(f, quality=84, optimize=True, progressive=True); print(f, s.size, round(os.path.getsize(f) / 1024), "KB")
