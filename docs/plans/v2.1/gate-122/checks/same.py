#!/usr/bin/env python3
"""same.py <tag of one build> <tag of the other> [how far down, in the phone's points] [numbers a,b,c]
The pictures of eyes.mjs on two builds, laid one over the other down to where the bottom bar begins (780 of 964): how much of each differs, and where. What is new shows here even when the eye reads past it."""
import sys, os, re, json
from PIL import Image, ImageChops
import numpy as np
A, B = sys.argv[1:3]; deep = float(sys.argv[3]) if len(sys.argv) > 3 else 780; only = set(map(int, sys.argv[4].split(","))) if len(sys.argv) > 4 else None
P = os.environ.get("PICS", "/home/user/122/pics"); names = {}
src = open("/home/user/122/eyes.mjs").read(); body = src[src.index("const S = ["):src.index("];\nconst arg")]
for i, m in enumerate(re.finditer(r'\["([^"]+)", "(/[^"]*)"', body)): names[i] = (m.group(1), m.group(2))
same, far = 0, []
for i in sorted(names):
    if only and i not in only: continue
    a, b = f"{P}/eye-{A}-{i}.png", f"{P}/eye-{B}-{i}.png"
    if not (os.path.exists(a) and os.path.exists(b)): far.append((101, i, "one of the two is missing", None)); continue
    x, y = Image.open(a).convert("RGB"), Image.open(b).convert("RGB"); k = x.width / 434; h = int(deep * k)
    d = np.asarray(ImageChops.difference(x.crop((0, 0, x.width, h)), y.crop((0, 0, x.width, h)))).max(axis=2) > 24
    n = d.mean() * 100
    if n < 0.02: same += 1; continue
    ys, xs = np.where(d); far.append((n, i, "", (int(xs.min() / k), int(ys.min() / k), int(xs.max() / k), int(ys.max() / k))))
print(f"{same} of {same + len(far)} are the same down to {deep:.0f}")
for n, i, why, box in sorted(far, key=lambda r: -r[0]): print(f"  {i:3d} {names[i][0]} ({names[i][1]}): {why or f'{n:.2f} % differs, within {box}'}")
