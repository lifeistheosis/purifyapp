# More scenes for the saints' stories: cuts each old photograph, tones it and writes it, as the shelf's own scenes.py does.
#
#   python3 -I more.py <folder to write into> [word ...]      (PLATES=<folder> keeps the plates it fetched)
#
# The look, the cut, the light and the edges are all the shelf's: its functions are taken from system/today/scenes/scenes.py
# and nothing of them is changed here. Only the table is ours, and the way to a plate, since these come from more than one
# collection of the Library of Congress. A cut smaller than 1200 across is written at its own size and never enlarged.
import importlib.util, io, os, sys, time, urllib.request
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("scenes", os.path.join(HERE, "..", "..", "..", "system", "today", "scenes", "scenes.py"))
s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)

#  word: (the plate's path at the Library, (left, top, width), (darkest, lightest, curve), (across, down, reach across, reach down))
SCENES = {
 "jordan":         ("matpc/06700/06779u", (1587, 1160, 3320), (.04, 1.0, 1.25), (.5, .40, .84, .70)),
 "judea":          ("matpc/17800/17821u", (1492, 385, 2190), (.05, 1.0, 1.2), (.5, .38, .84, .70)),
 "choziba":        ("matpc/04900/04954u", (915, 310, 3090), (.04, .97, 1.1), (.5, .38, .84, .68)),
 "jerusalem":      ("matpc/06600/06603u", (330, 310, 5050), (.05, 1.05, 1.4), (.5, .44, .84, .70)),
 "prison":         ("matpc/02500/02502u", (3150, 690, 1645), (.04, 1.0, 1.5), (.55, .40, .80, .66)),
 "flock":          ("matpc/05400/05406u", (1640, 890, 2310), (.04, .92, 1.2), (.5, .40, .86, .68)),
 "ship":           ("matpc/05300/05368u", (440, 290, 2290), (.05, 1.0, 1.2), (.5, .40, .84, .68)),
 "dawn":           ("matpc/18900/18955u", (1660, 390, 2125), (.06, .95, 1.25), (.48, .40, .84, .68)),
 "gate":           ("matpc/02400/02499u", (2515, 980, 1230), (.04, 1.0, 1.3), (.5, .44, .84, .70)),
 "vault":          ("matpc/06600/06646u", (600, 900, 3300), (.05, 1.05, 1.7), (.55, .40, .82, .62)),
 "bread":          ("matpc/01200/01247u", (719, 1712, 995), (.015, 1.0, .95), (.5, .36, .86, .62)),
 "danube":         ("ppmsc/09500/09518u", (110, 500, 1500), (.05, 1.0, 1.3), (.5, .42, .84, .68)),
 "palms":          ("matpc/07200/07237u", (1660, 930, 2135), (.05, .97, 1.3), (.5, .42, .84, .68)),
 "columns":        ("matpc/12900/12976u", (1290, 780, 2150), (.05, .97, 1.35), (.52, .42, .84, .70)),
 "forest":         ("prok/10200/10201u", (1010, 135, 2270), (.06, .98, 1.7), (.5, .45, .82, .64)),
 "constantinople": ("matpc/15100/15141u", (1900, 240, 2340), (.06, 1.0, 1.55), (.5, .42, .84, .62)),
}
# Made and kept, not on the shelf: a monument in Italy (lib/marketing/heritagePictures.ts).
KEPT = {
 "rome":           ("stereo/1s50000/1s53000/1s53700/1s53772u", (940, 335, 1575), (.10, 1.0, 1.9), (.45, .38, .82, .60)),
}
# Bright spots held back, as a printer does: word: [(across, down, reach across, reach down, how much)].
HELD = {"gate": [(.385, .535, .09, .10, .62)], "bread": [(1, .47, .05, .12, .6), (1, .66, .045, .06, .7), (.40, .187, .085, .055, .68)], "danube": [(.04, .975, .10, .03, .55)]}
# Plates whose specks of dust are spotted out, on smooth ground alone: word: how far down the picture (sky, still water).
DUST = {"jordan": .22, "judea": .09, "flock": .21, "ship": .55, "dawn": .44, "danube": .22, "palms": .28, "columns": .55, "constantinople": .18, "rome": .18}
# Faults of the plate (a ring, a speck, a scratch) spotted out by hand, as on a print: word: [(from across, from down,
# to across, to down, how wide, where the grain is taken: across, down)], in the finished picture's own dots. The tone is
# the middle one of what lies round the fault, the grain is the same plate's own just beside it; nothing is drawn.
FAULTS = {
 "flock": [(186, 163, 334, 249, 6, 18, -30), (0, 58, 52, 86, 5, 10, -22), (613, 46, 613, 46, 7, 24, 0), (747, 199, 747, 199, 8, 26, 0),
           (788, 319, 788, 319, 5, 24, 0), (655, 179, 655, 179, 5, 20, 0), (733, 171, 733, 171, 5, 20, 0), (1086, 87, 1086, 87, 5, 20, 0),
           (1110, 159, 1128, 153, 5, 0, 20), (1191, 252, 1191, 252, 5, -20, 0), (741, 1327, 780, 1326, 8, 0, 34), (757, 1302, 790, 1287, 6, 60, 10),
           (790, 1287, 814, 1299, 6, 60, 10), (786, 1290, 785, 1312, 5, 40, 10), (785, 1312, 772, 1328, 5, 50, 10), (1013, 1059, 1013, 1059, 8, -30, 0),
           (1096, 1294, 1096, 1294, 6, 24, 0)],
 "dawn": [(340, 319, 332, 335, 4, -40, 0), (321, 350, 297, 398, 8, -40, 0), (344, 516, 344, 516, 10, -40, 0),
          (305, 566, 305, 566, 12, -36, 0), (269, 611, 269, 611, 13, -44, 0), (223, 645, 223, 645, 8, -36, 0),
          (224, 670, 224, 670, 11, -40, 0), (170, 711, 170, 711, 14, 46, 0), (160, 734, 153, 746, 7, 46, 0),
          (262, 708, 262, 708, 6, 30, 0), (212, 518, 212, 518, 6, -36, 0), (231, 499, 226, 511, 5, -40, 0),
          (306, 1133, 323, 1159, 6, 30, 0), (666, 62, 688, 49, 6, 0, 30), (656, 65, 658, 77, 5, -24, 0), (706, 58, 706, 58, 5, 24, 0),
          (1106, 404, 1129, 466, 6, -34, 0), (1138, 466, 1140, 553, 6, -34, 0)],
 "gate": [(240, 886, 240, 886, 11, -26, 0)],
 "vault": [(889, 1422, 904, 1409, 7, -70, 0), (904, 1409, 930, 1414, 7, -70, 0), (930, 1414, 937, 1436, 7, -70, 0), (937, 1436, 922, 1460, 7, -70, 0),
           (898, 1503, 928, 1503, 8, -70, 0), (36, 530, 36, 530, 6, 24, 0),
           ],
 "danube": [(1046, 86, 1069, 77, 6, 0, 26), (412, 270, 412, 283, 6, 24, 0), (416, 247, 416, 247, 5, 24, 0),
            (386, 280, 386, 280, 4, -24, 0), (632, 217, 632, 217, 9, 30, 0), (325, 200, 325, 200, 5, 24, 0),
            (343, 314, 343, 314, 5, 24, 0), (693, 156, 693, 156, 4, 24, 0), (585, 394, 585, 394, 5, 24, 0),
            (1014, 481, 1014, 481, 5, 24, 0), (1023, 74, 1023, 74, 4, 16, 0), (20, 226, 20, 226, 4, 16, 0),
            (316, 207, 316, 207, 4, 16, 0), (359, 282, 359, 282, 4, 16, 0), (383, 282, 383, 282, 4, 16, 0),
            (394, 365, 394, 365, 4, 16, 0), (673, 180, 673, 180, 4, 16, 0), (771, 311, 771, 311, 4, 16, 0),
            (756, 406, 756, 406, 4, 16, 0), (722, 435, 722, 435, 4, 16, 0), (1021, 370, 1021, 370, 4, 16, 0),
            (880, 497, 880, 497, 4, 16, 0), (442, 91, 442, 91, 4, 16, 0), (797, 241, 797, 241, 4, 16, 0), (625, 279, 625, 279, 4, 16, 0),
            (540, 220, 540, 220, 4, 16, 0)],
 "palms": [(864, 457, 864, 457, 4, 24, 0)],
 "rome": [(940, 204, 940, 204, 9, 30, 0), (579, 196, 583, 207, 7, 24, 0), (1069, 97, 1069, 97, 5, 20, 0), (906, 293, 906, 293, 5, 20, 0), (1056, 202, 1056, 202, 4, 20, 0), (1118, 204, 1118, 204, 4, 20, 0),
           (74, 1107, 77, 1124, 2, -7, 0), (77, 1124, 86, 1133, 2, 0, 7), (86, 1133, 101, 1135, 2, 0, 7),
           (101, 1135, 111, 1130, 2, 0, 7), (111, 1130, 123, 1124, 2, 0, 7), (123, 1124, 137, 1122, 2, 0, 7),
           (137, 1122, 148, 1127, 2, 0, 7), (148, 1127, 158, 1138, 2, -7, 0), (158, 1138, 163, 1154, 2, -7, 0),
           (163, 1154, 158, 1171, 2, -7, 0), (158, 1171, 150, 1186, 2, -7, 0), (150, 1186, 140, 1203, 2, -7, 0)],
 "forest": [(601, 200, 618, 214, 7, 26, 14), (644, 200, 646, 214, 4, 14, 4), (628, 292, 628, 300, 4, 12, 0)],
 "columns": [(389, 153, 389, 153, 9, 30, 0), (452, 785, 452, 785, 8, 30, 0), (463, 99, 463, 99, 5, 24, 0), (414, 277, 414, 277, 5, 24, 0),
             (524, 43, 524, 43, 5, 24, 0), (507, 73, 507, 73, 4, 24, 0), (111, 193, 111, 193, 4, 24, 0)],
}

def plate(path):
    keep = os.environ.get("PLATES"); f = os.path.join(keep, path.rsplit("/", 1)[-1] + ".jpg") if keep else None
    if f and os.path.exists(f): return Image.open(f)
    u = f"https://tile.loc.gov/image-services/iiif/master:pnp:{path.replace('/', ':')}/full/full/0/default.jpg"
    for t in range(5):
        try: b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "picture-research/1.0"}), timeout=300).read(); break
        except Exception as e: err = e; time.sleep(15 * (t + 1))
    else: raise SystemExit(f"no answer for {path}: {err}")
    time.sleep(6)
    if f: os.makedirs(keep, exist_ok=True); open(f, "wb").write(b)
    return Image.open(io.BytesIO(b))

def mend(g, faults):
    im = Image.fromarray((np.clip(g, 0, 1) * 255 + .5).astype(np.uint8)); out = g.copy()
    for x0, y0, x1, y1, wide, dx, dy in faults:
        far = 40 + wide + max(abs(dx), abs(dy))
        l, r, a, b = max(min(x0, x1) - far, 0), min(max(x0, x1) + far, s.W), max(min(y0, y1) - far, 0), min(max(y0, y1) + far, s.H)
        y, x = np.mgrid[a:b, l:r].astype(np.float32)
        near = np.asarray(im.crop((l, a, r, b)).filter(ImageFilter.MedianFilter(41)).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
        t = np.clip(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / max((x1 - x0) ** 2 + (y1 - y0) ** 2, 1), 0, 1)
        m = np.clip((wide + 1.5 - np.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0))) / 3, 0, 1)
        out[a:b, l:r] = out[a:b, l:r] * (1 - m) + (near + np.roll(g[a:b, l:r] - near, (-dy, -dx), (0, 1))) * m
    return out

def scene(word):
    path, box, light, eye = {**SCENES, **KEPT}[word]
    s.W, s.H = (1200, 1600) if box[2] >= 1200 else (box[2], round(box[2] * 4 / 3))  # Never enlarged.
    g = s.gray(s.cut(plate(path), *box))
    if word in DUST: n = round(s.H * DUST[word]); g = np.vstack([s.spot(g)[:n], g[n:]])
    if word in FAULTS: g = mend(g, FAULTS[word])
    return s.edges(s.tone(s.hold(s.levels(g, *light), HELD.get(word, []))), *eye)

if __name__ == "__main__":
    out, words = sys.argv[1], sys.argv[2:] or list(SCENES); os.makedirs(out, exist_ok=True)
    for w in words:
        p = os.path.join(out, f"{w}.v1.jpg")
        Image.fromarray((np.clip(scene(w), 0, 1) * 255 + .5).astype(np.uint8)).save(p, quality=86, optimize=True, progressive=True)
        print(w, f"{s.W} by {s.H}", os.path.getsize(p) // 1024, "KB")
