# Christ of the Vysotsky row (1387 to 1395, the Tretyakov Gallery, public domain), for the lines and for History's door: a part
# of the icon, never changed.
#
#   python3 -I cut-christ.py <the icon's file> <out: public/history/line>
import os
import sys

from PIL import Image

FROM, OUT = sys.argv[1:3]
im = Image.open(FROM).convert("RGB")
k = im.width / 768
x, y, w = round(84 * k), round(58 * k), round(614 * k)
h = round(w * 674 / 640)
large = im.crop((x, y, x + w, y + h))
small = large.resize((640, 674), Image.LANCZOS)
for name, cut in (("christ-2x.v1", large), ("christ.v1", small)):
    cut.save(os.path.join(OUT, f"{name}.webp"), quality=82, method=6)
    cut.save(os.path.join(OUT, f"{name}.avif"), quality=60)
    print(name, "from", im.size, "at", x, y, "saved", cut.size)
