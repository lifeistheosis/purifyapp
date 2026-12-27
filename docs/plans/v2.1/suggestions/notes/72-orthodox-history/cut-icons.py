# The line's icons that are parts of the pictures the app already shows, three wide by four tall, cut from the files their
# rights are recorded for in lib/saints/iconRights.ts (each row's evidenceUrl). Nothing in a picture is changed, and a cut
# smaller than the wall's size is kept at its own: it stands smaller on the page, and is never stretched.
#
#   python3 -I cut-icons.py <folder of originals> <the app's public/saints/icons> <out: public/history/line>
import os
import sys

from PIL import Image

ORIGINALS, APP, OUT = sys.argv[1:4]
W, H = 440, 587
# name.version: (folder, file, the middle across, the top, the width), in the pixels of the file as the picture's host gives
# it: its own size, or 960 wide where the original is larger (Andrew)
CUTS = {
    "andrew.v1": (ORIGINALS, "apostle-andrew.jpg", 400, 118, 690),
    "onesimos.v2": (ORIGINALS, "apostle-onesimus.jpg", 1488, 700, 320),
    "alexandros.v1": (APP, "patriarchs-alexander-john-paul.jpg", 137, 4, 206),
    "paul-i.v1": (ORIGINALS, "paul-the-confessor.jpg", 395, 16, 720),
    "nicholas-i-mysticos.v1": (ORIGINALS, "nicholas-mystikos-of-constantinople.jpg", 198, 22, 216),
    "euthymios.v1": (ORIGINALS, "euthymius-of-constantinople.jpg", 188, 20, 322),
}
for name, (folder, file, middle, top, w) in CUTS.items():
    im = Image.open(os.path.join(folder, file)).convert("RGB")
    h = w * H / W
    x = max(0, min(im.width - w, middle - w / 2))
    y = max(0, min(im.height - h, top))
    cut = im.crop((round(x), round(y), round(x + w), round(y + h)))
    if w > W:
        cut = cut.resize((W, H), Image.LANCZOS)
    cut.save(os.path.join(OUT, f"{name}.webp"), quality=84 if w > W else 90, method=6)
    print(f"{name:24} from {im.width}x{im.height} at {round(x)},{round(y)}, saved {cut.width}x{cut.height}")
