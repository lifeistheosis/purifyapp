# psstripes.py <picture>... : the faint lines in the soft edges, as an eye may meet them: the ground's own column (left edge, 6 to 12 points in, the mean of its columns), in relative luminance, seen through the eye's own blur (one minute of arc at 30 cm, 1.5 rows of his phone) against its trend (40 rows). The largest contrast of a line, how many over 1 %, and where.
import sys, math
sys.path = [p for p in sys.path if p not in ("", ".")]
from PIL import Image
def lin(v):
    v /= 255
    return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
def blur(a, s):
    r = int(3 * s) + 1; k = [math.exp(-(i * i) / (2 * s * s)) for i in range(-r, r + 1)]; t = sum(k); n = len(a); out = []
    for i in range(n):
        out.append(sum(k[j + r] * a[min(n - 1, max(0, i + j))] for j in range(-r, r + 1)) / t)
    return out
for f in sys.argv[1:]:
    im = Image.open(f).convert("RGB"); w, h = im.size; s = w / 434; x0, x1 = round(5 * s), round(12 * s)
    y0, y1 = round(120 * s), round(790 * s); px = im.load(); col = []
    for y in range(y0, y1):
        q = [px[x, y] for x in range(x0, x1)]; col.append(sum(0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) for r, g, b in q) / len(q))
    eye = blur(col, 1.5); trend = blur(col, 40); c = [(e - t) / (t + 0.0005) for e, t in zip(eye, trend)]
    # a line: a local peak of |c| against its neighbours six rows away
    peaks = [(abs(c[i] - (c[i - 6] + c[i + 6]) / 2), i) for i in range(6, len(c) - 6)]
    peaks.sort(reverse=True); worst, at = peaks[0]; over = 0; last = -99
    for v, i in sorted(peaks, key=lambda p: p[1]):
        if v > 0.02 and i - last > 5: over += 1; last = i
    print(f"{f.split('/')[-1]}: the largest line {worst * 100:.1f} % at {round((at + y0) / s)}, lines over 2 %: {over}, raw step {max(abs(a - b) for a, b in zip(col, col[1:])):.5f}, ground {col[len(col) // 2]:.5f}")
