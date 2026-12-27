# The saints of the line from the fresco archive of the BLAGO Fund (CC BY 4.0): each a part of one photograph, three wide by
# four tall, brought to the wall's size and never above its own. Nothing in a picture is changed.
import json
from PIL import Image
D = "/tmp/claude-0/s/437071957538/scratchpad"
OUT = f"{D}/draw/public/history/line"
F, G = f"{D}/frescoes", f"{D}/gracanica"
# name: (file, x of the middle, top, width) in the photograph's own pixels
CUTS = {
  "metrophanes-i": (f"{F}/CX4K3172.jpg", 726, 470, 430),
  "gregory-the-theologian": (f"{F}/CX4K3082.jpg", 813, 340, 1440),
  "nectarius": (f"{G}/GRACANICA_1_090A7383.JPG", 500, 150, 700),
  "arsacius": (f"{G}/GRACANICA_1_090A0121.JPG", 344, 190, 470),
  "atticus": (f"{G}/GRACANICA_1_090A7384.JPG", 587, 120, 700),
  "maximian": (f"{F}/SNAGORICANE_1_080A5527.JPG", 445, 0, 760),
  "proclus": (f"{F}/SNAGORICANE_1_080A5528.JPG", 664, 10, 780),
  "flavian": (f"{F}/SNAGORICANE_1_080A6334.JPG", 540, 0, 760),
  "anatolios": (f"{F}/SNAGORICANE_1_080A5502.JPG", 526, 0, 820),
  "gennadios-i": (f"{F}/SNAGORICANE_1_080A5500.JPG", 625, 0, 760),
  "john-iv": (f"{F}/CX4K3386.jpg", 941, 330, 260),
  "germanos-i": (f"{F}/GRACANICA_1_090A7007.JPG", 465, 0, 760),
  "tarasios": (f"{F}/CX4K3032.jpg", 861, 590, 1240),
  "nikiforos-i": (f"{F}/STNIKITAS_BANJANE_1_080A8000.JPG", 600, 0, 780),
}
W, H = 440, 587
S = Image.new("RGB", (7 * (W // 2 + 8), 2 * (H // 2 + 8)), "#111")
for k, (name, (src, cx, top, w)) in enumerate(CUTS.items()):
    im = Image.open(src).convert("RGB")
    h = w * H / W
    x = max(0, min(im.width - w, cx - w / 2)); y = max(0, min(im.height - h, top))
    c = im.crop((round(x), round(y), round(x + w), round(y + h)))
    c = c.resize((W, H), Image.LANCZOS)
    v = 2 if name in ("germanos-i", "tarasios", "nikiforos-i", "proclus") else 1
    c.save(f"{OUT}/{name}.v{v}.webp", quality=84, method=6)
    S.paste(c.resize((W // 2, H // 2), Image.LANCZOS), ((k % 7) * (W // 2 + 8), (k // 7) * (H // 2 + 8)))
    print(f"{name:24} {im.width}x{im.height} at {round(x)},{round(y)} {w}x{round(h)}  {W / w:.2f}x")
S.save(f"{D}/pics/cutsaints.jpg", quality=90)
