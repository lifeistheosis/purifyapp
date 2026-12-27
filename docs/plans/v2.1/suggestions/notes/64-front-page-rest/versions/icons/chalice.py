# chalice.py <the museum's photograph PL1_57.636_Prof_TR_T86IA.jpg> <out> [width] [left,top,width of the cut] [how far the ground goes down]
#   What stands in the page: chalice.py <photograph> chalice.png 1190 150,95,1190 0.75, and then chalice-files.mjs
# The chalice of Kaper Koraon (Walters 57.636, early 7th century; the museum's own photograph, CC0) cut to the frame of "Learn.".
# Its ground runs from black to white; the white is brought down to the dark of the upper part, by one curve from top to bottom
# read off the bare ground at both sides. Nothing is painted, nothing is added, and the bowl keeps its own light.
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 1290
im = Image.open(src).convert("RGB"); w, h = im.size
x0, y0, cw = [int(v) for v in (sys.argv[4].split(",") if len(sys.argv) > 4 else (112, 40, 1268))]
ch = round(cw * 1359 / 1290)
a = np.asarray(im).astype(np.float32) / 255
lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
# the bare ground, row by row: the median of the two outer strips
strip = np.concatenate([lin[:, 8:70], lin[:, w - 70:w - 8]], axis=1); ground = np.median(strip, axis=1)
k = 61; pad = np.pad(ground, ((k // 2, k // 2), (0, 0)), mode="edge"); ground = np.stack([np.convolve(pad[:, c], np.ones(k) / k, "valid") for c in range(3)], axis=1)
dark = np.array([0.0056, 0.0056, 0.0069])  # about the page's own night, #111114
lift = float(sys.argv[5]) if len(sys.argv) > 5 else 0.62
lum = ground.mean(axis=1, keepdims=True)
f = np.clip(dark.mean() * 2.2 / np.maximum(lum, 1e-4), 0, 1) ** lift
o = lin * f[:, None, :]
o = np.clip(np.where(o <= 0.0031308, o * 12.92, 1.055 * np.power(np.maximum(o, 1e-9), 1 / 2.4) - 0.055), 0, 1)
r = Image.fromarray((o * 255 + 0.5).astype(np.uint8)).crop((x0, y0, x0 + cw, y0 + ch)).resize((W, 1359 * W // 1290), Image.LANCZOS)
r.save(out, quality=88, method=6) if out.endswith(".webp") else r.save(out, quality=93)
print(im.size, "cut", (x0, y0, cw, ch), "->", r.size, "foot of the ground", [round(float(v), 3) for v in f[min(h - 1, y0 + ch - 1)]])
