# The saints of the line from the fresco archive of the BLAGO Fund (blagofund.org/Archives, CC BY 4.0), three wide by four
# tall: each a part of one photograph, brought down to the wall's size and never up. Nothing in a picture is changed.
#
#   python3 -I cut-frescoes.py <folder of the photographs> <out: public/history/line>
import os
import sys

from PIL import Image

FROM, OUT = sys.argv[1:3]
W, H = 440, 587
# name.version: (file, the middle across, the top, the width) in the photograph's own pixels. The church each stands in is the
# start of its file's name: CX4K, Dečani; GRACANICA; SNAGORICANE, Staro Nagoričane; STNIKITAS_BANJANE, St. Nikita near Banjane.
CUTS = {
    "metrophanes-i.v1": ("CX4K3172.jpg", 726, 470, 430),
    "gregory-the-theologian.v1": ("CX4K3082.jpg", 813, 340, 1440),
    "nectarius.v1": ("GRACANICA_1_090A7383.JPG", 500, 150, 700),
    "arsacius.v1": ("GRACANICA_1_090A0121.JPG", 344, 190, 470),
    "atticus.v1": ("GRACANICA_1_090A7384.JPG", 587, 120, 700),
    "maximian.v1": ("SNAGORICANE_1_080A5527.JPG", 445, 0, 760),
    "proclus.v2": ("SNAGORICANE_1_080A5528.JPG", 664, 10, 780),
    "flavian.v1": ("SNAGORICANE_1_080A6334.JPG", 540, 0, 760),
    "anatolios.v1": ("SNAGORICANE_1_080A5502.JPG", 526, 0, 820),
    "gennadios-i.v1": ("SNAGORICANE_1_080A5500.JPG", 625, 0, 760),
    "john-iv.v1": ("CX4K3386.jpg", 941, 330, 260),
    "germanos-i.v2": ("GRACANICA_1_090A7007.JPG", 465, 0, 760),
    "tarasios.v2": ("CX4K3032.jpg", 861, 590, 1240),
    "nikiforos-i.v2": ("STNIKITAS_BANJANE_1_080A8000.JPG", 600, 0, 780),
    "methodius-i.v1": ("SNAGORICANE_2_D39A2430.JPG", 153, 12, 291),
}
for name, (file, middle, top, w) in CUTS.items():
    im = Image.open(os.path.join(FROM, file)).convert("RGB")
    h = w * H / W
    x = max(0, min(im.width - w, middle - w / 2))
    y = max(0, min(im.height - h, top))
    cut = im.crop((round(x), round(y), round(x + w), round(y + h)))
    if w > W:
        cut = cut.resize((W, H), Image.LANCZOS)
    cut.save(os.path.join(OUT, f"{name}.webp"), quality=84 if w > W else 90, method=6)
    print(f"{name:26} from {im.width}x{im.height} at {round(x)},{round(y)}, saved {cut.width}x{cut.height}")
