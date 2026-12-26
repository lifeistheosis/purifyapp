import numpy as np, sys
from PIL import Image
d = sys.argv[1]
def g(n): return np.asarray(Image.open(f"{d}/{n}.png").convert("L"), dtype=np.float32)
for k in ("phone", "desk"):
    for n in ("old", "new"):
        f = [g(f"{k}-{n}-{t}") for t in (0, 1, 2, 3, 4)]
        ch = [np.abs(b - a) for a, b in zip(f, f[1:])]
        mist = np.max(np.stack(ch), axis=0) > 0
        one = np.mean([c[mist].mean() for c in ch]); seen = np.mean([(c > 2).mean() for c in ch]) * 100; top = np.mean([np.percentile(c[mist], 99) for c in ch])
        print(k, n, f"in one second: mean change {one:.2f} of 255 where the mist is, its strongest hundredth {top:.1f}, {seen:.1f}% of the screen changes by more than 2")
