"""grain.py: the files a browser gets of the front page's dark pictures (front-path.mjs, and the door of components/marketing/front/path/PathClose.tsx), with their fine grain kept as AV1's own recipe (a table of about a hundred bytes), laid on when the picture is opened.
   python3 -I grain.py <master.png> <out.avif> <width> <quality> [strength] [floor]"""
import sys, os, tempfile
from PIL import Image, ImageFilter
import numpy as np
src, out, width, q = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
k = float(sys.argv[5]) if len(sys.argv) > 5 and sys.argv[5] != "floor" else 1.0
im = Image.open(src).convert("RGB")
if "floor" in sys.argv: im = Image.fromarray(np.maximum(np.asarray(im), np.array([16, 16, 19], "uint8")))  # nothing darker than the page's own night
if im.size[0] != width: im = im.resize((width, round(im.size[1] * width / im.size[0])), Image.LANCZOS)
# scaling 8 at shift 8 is about one grey: strongest in the night, a little less in the light
s = lambda v: max(0, min(255, round(v * k)))
points = [(0, s(9)), (40, s(9)), (90, s(8)), (160, s(7)), (255, s(5))]
table = "filmgrn1\nE 0 9223372036854775807 1 7391 1\n\tp 0 7 0 8 0 1 128 192 256 128 192 256\n\tsY %d %s\n\tsCb 0\n\tsCr 0\n\tcY\n\tcCb 0\n\tcCr 0\n" % (len(points), " ".join(f"{a} {b}" for a, b in points))
with tempfile.NamedTemporaryFile("w", suffix=".tbl", delete=False) as f: f.write(table)
im.save(out, quality=q, speed=3, subsampling="4:2:0", advanced={"film-grain-table": f.name})
print(out, os.path.getsize(out))
back = np.asarray(Image.open(out).convert("L")).astype(float)
h, w = back.shape; c = back[: int(h * .45), : int(w * .26)]
print("same as its neighbour: %.3f" % np.mean(c[:, 1:] == c[:, :-1]))
Image.fromarray(np.clip((c - 14) * 14, 0, 255).astype("uint8")).save(os.path.splitext(out)[0] + "-corner.png")
