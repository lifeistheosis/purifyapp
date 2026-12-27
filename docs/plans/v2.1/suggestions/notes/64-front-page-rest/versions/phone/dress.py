# dress.py <body prefix> <screen png> <out png> : lays the app's own screen into a rendered body, once, from its full size
#   The screen's four corners give one plane-to-plane map; each point of the picture is read from the screen 4 by 4 times.
import sys, json
import numpy as np
from PIL import Image, ImageDraw
body, shot, out = sys.argv[1:4]
J = json.load(open(body + ".json"))
im = np.asarray(Image.open(body + ".png").convert("RGBA")).astype(np.float64) / 255
H, W = im.shape[:2]
src = Image.open(shot).convert("RGB"); sw, sh = src.size
S = (np.asarray(src).astype(np.float64) / 255)
lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)
def homography(a, b):
    M = []
    for (x, y), (u, v) in zip(a, b):
        M.append([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); M.append([0, 0, 0, x, y, 1, -v * x, -v * y, v])
    M = np.array(M); h = np.linalg.solve(M[:, :8], M[:, 8]); return np.append(h, 1).reshape(3, 3)
C = J["corners"]; unit = [(0, 0), (1, 0), (1, 1), (0, 1)]
K = homography(C, unit); F = homography(unit, C)
# the screen's own outline, 8 times as fine
k = 8; m = Image.new("L", (W * k // 2, H * k // 2), 0)
pts = []
for x, y in J["shape"]:
    q = F @ np.array([x, y, 1]); pts.append((q[0] / q[2] * k / 2, q[1] / q[2] * k / 2))
ImageDraw.Draw(m).polygon(pts, fill=255)
mask = np.asarray(m.resize((W, H), Image.BOX)).astype(np.float64) / 255
# how much of the source falls on one pixel: made smaller first where it is more than one, so nothing flickers
wide = np.hypot(C[1][0] - C[0][0], C[1][1] - C[0][1]); step = sw / wide
if step > 1.15:
    nw, nh = int(round(wide * 1.6)), int(round(wide * 1.6 * sh / sw))
    if nw < sw: src = src.resize((nw, nh), Image.LANCZOS); S = np.asarray(src).astype(np.float64) / 255; sw, sh = src.size
S = lin(S); N = 4
acc = np.zeros((H, W, 3))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
for j in range(N):
    for i in range(N):
        X = xx + (i + .5) / N; Y = yy + (j + .5) / N
        d = K[2, 0] * X + K[2, 1] * Y + K[2, 2]
        u = np.clip((K[0, 0] * X + K[0, 1] * Y + K[0, 2]) / d * sw - .5, 0, sw - 1.001); v = np.clip((K[1, 0] * X + K[1, 1] * Y + K[1, 2]) / d * sh - .5, 0, sh - 1.001)
        u0 = u.astype(int); v0 = v.astype(int); fu = (u - u0)[..., None]; fv = (v - v0)[..., None]
        acc += (S[v0, u0] * (1 - fu) + S[v0, u0 + 1] * fu) * (1 - fv) + (S[v0 + 1, u0] * (1 - fu) + S[v0 + 1, u0 + 1] * fu) * fv
scr = acc / (N * N)
a = mask[..., None]
rgb = srgb(lin(im[..., :3]) * (1 - a) + scr * a)
alpha = np.maximum(im[..., 3], mask)
Image.fromarray((np.dstack([np.clip(rgb, 0, 1), alpha]) * 255 + .5).astype(np.uint8), "RGBA").save(out)
b = Image.open(out).getbbox(); print(out, (W, H), "body", b)
