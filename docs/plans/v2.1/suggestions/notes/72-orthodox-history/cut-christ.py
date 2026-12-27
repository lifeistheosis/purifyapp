# Christ of the Vysotsky row, for the lines and for History's door: a part of the icon, never changed.
from PIL import Image
import os
D = "/tmp/claude-0/s/437071957538/scratchpad"
OUT = f"{D}/draw/public/history/line"
im = Image.open(f"{D}/commons/look/vysotsky.jpg").convert("RGB")
k = im.width / 768
x, y, w = round(84 * k), round(58 * k), round(614 * k)
h = round(w * 674 / 640)
c = im.crop((x, y, x + w, y + h))
print("from", im.size, "at", x, y, w, h)
c.save(f"{OUT}/christ-2x.v1.webp", quality=82, method=6)
c.save(f"{OUT}/christ-2x.v1.avif", quality=60)
s = c.resize((640, 674), Image.LANCZOS)
s.save(f"{OUT}/christ.v1.webp", quality=82, method=6)
s.save(f"{OUT}/christ.v1.avif", quality=60)
o = Image.open(f"{D}/originals/apostle-onesimus.jpg").convert("RGB")
ow, oh = 320, round(320 * 4 / 3)
oc = o.crop((1488 - ow // 2, 700, 1488 + ow // 2, 700 + oh))
oc.save(f"{OUT}/onesimos.v2.webp", quality=88, method=6)
print("onesimos from", o.size, oc.size)
for f in ("christ-2x.v1.avif", "christ-2x.v1.webp", "christ.v1.avif", "christ.v1.webp", "onesimos.v2.webp"):
    print(f, os.path.getsize(f"{OUT}/{f}") // 1024, "KB")
