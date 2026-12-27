# Cuts the line's ten closer or sharper icons (three wide, four tall) from the originals their rights are recorded for in
# lib/saints/iconRights.ts (each row's evidenceUrl), fetched first into a folder of their own. Nothing in a picture is
# changed: each is a part of the same picture the saint's page shows.
#
#   python3 -I cut-icons.py <folder of originals> <the app's public/saints/icons> <out: public/history/line>
import os
import sys

from PIL import Image

ORIGINALS, APP, OUT = sys.argv[1:4]
W, H = 440, 587
# name: (folder, file, the middle across, the top, the width), in the pixels of the file as the picture's host gives it:
# its own size, or 960 wide where the original is larger (Andrew)
CUTS = {
    "andrew": (ORIGINALS, "apostle-andrew.jpg", 400, 118, 690),
    "onesimos": (ORIGINALS, "apostle-onesimus.jpg", 1440, 655, 560),
    "alexandros": (APP, "patriarchs-alexander-john-paul.jpg", 137, 4, 206),
    "paul-i": (ORIGINALS, "paul-the-confessor.jpg", 395, 16, 720),
    "proclus": (ORIGINALS, "proclus-of-constantinople.png", 282, 120, 430),
    "germanos-i": (ORIGINALS, "germanus-of-constantinople.jpg", 200, 36, 220),
    "tarasios": (ORIGINALS, "tarasius-of-constantinople.jpg", 418, 6, 760),
    "nikiforos-i": (ORIGINALS, "nicephorus-of-constantinople.jpg", 482, 292, 392),
    "nicholas-i-mysticos": (ORIGINALS, "nicholas-mystikos-of-constantinople.jpg", 198, 22, 216),
    "euthymios": (ORIGINALS, "euthymius-of-constantinople.jpg", 188, 20, 322),
}
for name, (folder, file, middle, top, w) in CUTS.items():
    im = Image.open(os.path.join(folder, file)).convert("RGB")
    h = w * H / W
    x = max(0, min(im.width - w, middle - w / 2))
    y = max(0, min(im.height - h, top))
    cut = im.crop((round(x), round(y), round(x + w), round(y + h))).resize((W, H), Image.LANCZOS)
    cut.save(os.path.join(OUT, f"{name}.v1.webp"), quality=84, method=6)
