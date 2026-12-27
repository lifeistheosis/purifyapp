# The twelve pictures of "From Christ to today", five wide by six tall: the saint each Church began with, and for Romania its
# old princely church. Each is a part of its own file, never changed and never enlarged: the head and its halo about half the
# height, so all the faces are seen at one size. Where each comes from, and its rights: README.md, "The twelve pictures".
#
#   python3 -I cut-churches.py <folder of originals> <the app's public> <out: public/history/churches>
import os
import sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
FROM, APP, OUT = sys.argv[1:4]
W, H = 540, 648
# name: (folder, file, the middle across, the top, the width) in the file's own pixels
CUTS = {
    "jerusalem": (FROM, "st-james.jpg", 620, 74, 340),
    "antioch": (APP, "covers/saints/apostle-peter.v1.jpg", 610, 10, 700),
    "alexandria": (APP, "covers/authors/apostle-mark.v1.jpg", 290, 0, 560),
    "rome": (FROM, "st-peter-of-sinai.jpg", 375, 195, 640),
    "constantinople": (APP, "covers/saints/apostle-andrew.v1.jpg", 440, 10, 760),
    "cyprus": (FROM, "st-barnabas.jpg", 410, 85, 470),
    "greece": (FROM, "st-dionysius.jpg", 1055, 210, 960),
    "georgia": (FROM, "st-nino.jpg", 241, 31, 430),
    "bulgaria": (FROM, "st-boris-icon.jpg", 252, 20, 452),
    "russia": (FROM, "st-vladimir.jpg", 1170, 150, 800),
    "serbia": (FROM, "st-sava.jpg", 460, 0, 720),
    "romania": (FROM, "curtea-de-arges.jpg", 480, 40, 900),
}
for name, (folder, file, middle, top, w) in CUTS.items():
    im = Image.open(os.path.join(folder, file)).convert("RGB")
    h = w * H / W
    x = max(0, min(im.width - w, middle - w / 2))
    y = max(0, min(im.height - h, top))
    cut = im.crop((round(x), round(y), round(x + w), round(y + h)))
    if w > W:
        cut = cut.resize((W, H), Image.LANCZOS)
    small = cut.resize((300, 360), Image.LANCZOS)
    for part, picture in ((name, cut), (f"{name}-s", small)):
        picture.save(os.path.join(OUT, f"{part}.v1.webp"), quality=80, method=6)
        picture.save(os.path.join(OUT, f"{part}.v1.avif"), quality=58)
    print(f"{name:15} from {im.width}x{im.height} at {round(x)},{round(y)}, saved {cut.width}x{cut.height}")
