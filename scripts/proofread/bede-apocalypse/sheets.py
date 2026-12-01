"""Contact sheets: each doubtful word cut from its page, boxed in red, with its readings.

Run: python3 -I sheets.py <bede dir> <items.json> <out prefix> [per sheet]
items: [{"id": "...", "page": 41, "box": [l, t, r, b], "label": "..."}]
"""

import json
import sys

from PIL import Image, ImageDraw, ImageFont

BEDE, ITEMS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
PER = int(sys.argv[4]) if len(sys.argv) > 4 else 24
with open(ITEMS) as f:
    items = json.load(f)

FONT = ImageFont.load_default(size=20)
CELL_W, CELL_H, COLS = 760, 118, 2
cache = {}


def page(n):
    if n not in cache:
        cache.clear()
        import os
        up = f"{BEDE}/up/{n:04d}.png"
        cache[n] = Image.open(up if os.path.exists(up) else f"{BEDE}/tif/explanationapoc00bedegoog_tif/explanationapoc00bedegoog_{n:04d}.tif").convert("L")
    return cache[n]


def cell(it):
    img = page(it["page"])
    l, t, r, b = it["box"]
    x0, x1 = max(0, l - 420), min(img.width, r + 420)
    y0, y1 = max(0, t - 30), min(img.height, b + 30)
    crop = img.crop((x0, y0, x1, y1)).convert("RGB")
    d = ImageDraw.Draw(crop)
    d.rectangle((l - x0 - 6, t - y0 - 6, r - x0 + 6, b - y0 + 6), outline=(220, 0, 0), width=5)
    scale = min((CELL_W - 10) / crop.width, (CELL_H - 34) / crop.height)
    crop = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))))
    c = Image.new("RGB", (CELL_W, CELL_H), "white")
    c.paste(crop, (5, 30))
    ImageDraw.Draw(c).text((6, 4), f"{it['id']}  {it['label']}"[:70], fill=(0, 0, 160), font=FONT)
    return c


sheets = 0
for s in range(0, len(items), PER):
    chunk = items[s : s + PER]
    rows = (len(chunk) + COLS - 1) // COLS
    sheet = Image.new("RGB", (CELL_W * COLS, CELL_H * rows), (235, 235, 235))
    for k, it in enumerate(sorted(chunk, key=lambda x: x["page"])):
        sheet.paste(cell(it), ((k % COLS) * CELL_W, (k // COLS) * CELL_H))
    sheet.save(f"{OUT}{sheets + 1:02d}.png")
    sheets += 1
print(f"{len(items)} items, {sheets} sheets")
