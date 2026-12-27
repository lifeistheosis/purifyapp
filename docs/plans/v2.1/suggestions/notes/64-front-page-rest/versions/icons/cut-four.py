# Cuts the five icons for "Where did the Church of the Apostles go?" (5 wide, 6 tall), each a part of the picture its rights are
# recorded for: nothing in it is changed. The Apostles' eyes stand on one line and their heads are of one size, so that icons of
# three hands read as one row.
#   python3 -I cut-four.py <the app's public/> <St. James's original, 1244 by 1550> <out>
import os, sys
from PIL import Image
PUB, JAMES, OUT = sys.argv[1:4]
# name: (file, the middle across, the eyes' height, the width), in the pixels of that file
CUTS = {
    "james": (JAMES, 621, 243, 330, .355),
    "peter": (PUB + "/covers/saints/apostle-peter.v1.jpg", 655, 232, 560, .325),
    "mark": (PUB + "/covers/authors/apostle-mark.v1.jpg", 318, 238, 470, .355),
    "andrew": (PUB + "/covers/saints/apostle-andrew.v1.jpg", 372, 272, 604, .355),
}
for name, (file, middle, eyes, w, line) in CUTS.items():
    im = Image.open(file).convert("RGB"); h = w * 6 / 5
    x = max(0, min(im.width - w, middle - w / 2)); y = max(0, min(im.height - h, eyes - h * line))
    c = im.crop((round(x), round(y), round(x + w), round(y + h)))
    print(name, im.size, "cut", (round(x), round(y), round(w), round(h)), "eyes at", round((eyes - y) / h, 3))
    c.resize((400, 480), Image.LANCZOS).save(os.path.join(OUT, f"four-{name}.webp"), quality=86, method=6)
# Christ of the Vysotsky row: a little above the white corner of His book.
im = Image.open(PUB + "/shop/media/deesis-wooden-diptych.jpg").convert("RGB")
im.crop((121, 60, 664, 712)).resize((560, 672), Image.LANCZOS).save(os.path.join(OUT, "four-christ.webp"), quality=88, method=6)
print("christ", im.size, "cut", (121, 60, 543, 652))
