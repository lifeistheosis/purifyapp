import sys
sys.path = [p for p in sys.path if p not in ("", ".")]
from PIL import Image, ImageDraw
P = "/home/user/122/pics/"; out = Image.new("RGB", (1980, 1180), (90, 90, 90)); d = ImageDraw.Draw(out); x = 10
for l in ["default", "candlelight", "monastery", "councils", "nightsky", "incense"]:
    im = Image.open(f"{P}pslook-m7on-{l}-start.png").convert("RGB"); s = im.size[0] / 434
    c = im.crop((0, round(110 * s), 320, round(110 * s) + 560)); out.paste(c, (x, 30)); d.text((x, 12), l + " as it is", fill="white")
    b = c.getpixel((20, 300)); e = c.point(lambda v: v)
    px = e.load()
    for yy in range(e.size[1]):
        for xx in range(e.size[0]):
            r = px[xx, yy]; px[xx, yy] = tuple(max(0, min(255, 128 + (r[k] - b[k]) * 24)) for k in range(3))
    out.paste(e, (x, 610)); d.text((x, 592), "24 times the contrast", fill="white"); x += 328
out.save(P + "psstripes.png")
