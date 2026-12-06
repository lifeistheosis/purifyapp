"""Clean figures: every St Nicholas (and Santa) cut from his picture by a segmentation model, not by hand.

  python matte.py            writes cut_<name>.png (8-bit alpha, the picture's size) under .promo/santa-edit/
  python matte.py --finish   only the finishing (halos, necks) again, from the outlines already made
  Run after cutouts.py (the rough guides) and before render.py.

His word on the third version (2026-12-06): "he is cropped weirdly (he must have a clean figure". GrabCut
followed the checkered robes in steps and lost hands and books. BiRefNet (MIT licence; the ONNX export
onnx-community/BiRefNet-ONNX, fp16 weights) segments the figure: each picture is cropped to the figure's
panel (so the life scenes round a vita icon stay out), padded to a square, run at 1024 px, and its matte
brought back. Then: the largest piece kept, its holes filled, the outline smoothed a little, the halo a
whole disc where it belongs, the edge soft by a pixel or two.
"""
import hashlib, os, sys, urllib.request
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
ROOT = os.environ.get("SANTA_WORK") or os.path.join(REPO, ".promo", "santa-edit")
MODEL_URL = "https://huggingface.co/onnx-community/BiRefNet-ONNX/resolve/main/onnx/model_fp16.onnx"
MODEL_SHA = "3654c741eb80bd926ada8fed1713b506ccf8d30eb1f6487e87eb9f234f33df09"
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)

# name: (picture, the figure's panel (x0, y0, x1, y1), halo (x, y, r) or None). Where the model takes the
# whole painted panel for the figure (the icons whose saint stands in a framed field), it is guided: a rough
# outline of the saint (guides/<name>.png, from cutouts.py) is widened and everything beyond it greyed out,
# so the model only has to find his exact edge.
GUIDED = {"novg": 0.035, "owczary": 0.03, "rusmuseum": 0.03, "khol": 0.03}   # how far the rough outline is widened
FIGURES = {
    "nast": ("nast_1881.jpg", None, None),
    "sinai13": ("wikiart_868807.jpg", None, None),
    "novg": ("wikiart_868823.jpg", (40, 100, 1160, 1868), (600, 560, 300)),
    "sinai11": ("wikiart_868812.jpg", (60, 90, 615, 800), (305, 270, 135)),
    "owczary": ("sanok_owczary.jpg", (360, 120, 1440, 2360), (900, 330, 150)),
    "rusmuseum": ("rusmuseum_14c.jpg", (380, 300, 820, 1660), (585, 430, 110)),
    "zaraysk": ("zaraysk_1513.jpg", (360, 400, 940, 1330), (622, 515, 80)),
    "khol": ("kholmogorets_1685.jpg", (560, 560, 1440, 2080), (1000, 690, 90)),
    "oslo": ("oslo_zaraysk.jpg", (780, 780, 2420, 3250), (1600, 1062, 212)),
}


def model_path():
    path = os.path.join(ROOT, "models", "birefnet_fp16.onnx")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = urllib.request.urlopen(urllib.request.Request(MODEL_URL, headers={"User-Agent": "Mozilla/5.0"}),
                                      timeout=900).read()
        open(path, "wb").write(data)
    if hashlib.sha256(open(path, "rb").read()).hexdigest() != MODEL_SHA:
        sys.exit("refused: the segmentation model is not the file this edit was made with")
    return path


def segment(sess, rgb):
    """The model's matte of the figure in rgb (any size), 0 to 1, the same size."""
    h, w = rgb.shape[:2]
    side = max(h, w)
    pad = np.zeros((side, side, 3), np.float32) + rgb.reshape(-1, 3).mean(0)
    y0, x0 = (side - h) // 2, (side - w) // 2
    pad[y0:y0 + h, x0:x0 + w] = rgb
    x = cv2.resize(pad, (1024, 1024), interpolation=cv2.INTER_AREA if side > 1024 else cv2.INTER_CUBIC)
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)
    out = sess.run(None, {"input_image": x})[0][0, 0]
    m = 1 / (1 + np.exp(-out.astype(np.float32)))
    m = cv2.resize(m, (side, side), interpolation=cv2.INTER_CUBIC)
    return np.clip(m[y0:y0 + h, x0:x0 + w], 0, 1)


def clean(m):
    """The largest piece, its holes filled, the outline smoothed a little, the soft edge kept."""
    hard = (m > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(hard, 8)
    if n > 1:
        k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        hard = (lab == k).astype(np.uint8)
    h, w = hard.shape
    flood = hard.copy() * 255
    cv2.floodFill(flood, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 255)
    hard = np.maximum(hard, (flood == 0).astype(np.uint8))
    r = max(2, int(0.004 * max(h, w)))
    se = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    hard = cv2.morphologyEx(cv2.morphologyEx(hard, cv2.MORPH_CLOSE, se), cv2.MORPH_OPEN, se)
    smooth = cv2.GaussianBlur(hard.astype(np.float32), (0, 0), max(1.0, r * 0.6))
    # keep the model's own soft edge where it agrees with the cleaned shape
    return np.clip(np.minimum(np.maximum(smooth, m * (smooth > 0.05)), smooth + 0.15), 0, 1)


# Where an icon's neck is narrower than the beard and halo, the cut-out shows the place behind through two
# notches beside it, and the head looks pasted on (his word: "small issues for example his neck"). So the
# notches are filled with the picture's own paint: the outline's convex hull, from the head's centre down to
# the shoulders, within the halo's width. (head centre x, y, halo radius, how far down the shoulders are, in radii)
# (Owczary, Zaraysk and Oslo are left as they are: their collar and halo already cover the neck, and a fill
# there takes in blocks of their pale or blue ground.)
NECKS = {"novg": (600, 560, 315, 1.45), "sinai11": (305, 270, 135, 1.5), "khol": (1000, 690, 90, 1.6)}
HALOS = {"owczary": (900, 330, 150), "zaraysk": (622, 515, 80), "oslo": (1600, 1062, 212)}
# Novgorod keeps its first outline (GrabCut, guides/novg.png): the model took the whole silvered panel for him.
KEEP_GUIDE = {"novg"}


def finish(name):
    """The model's (or the kept) outline, made whole: the halo a full disc, the neck's notches filled."""
    pic, box, halo = FIGURES[name]
    raw = cv2.imread(os.path.join(ROOT, "guides" if name in KEEP_GUIDE else "", f"{name}.png" if name in KEEP_GUIDE
                                  else f"cut_raw_{name}.png"), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    h, w = raw.shape
    a = raw.copy()
    if name in HALOS:
        cx, cy, r = HALOS[name]
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        a = np.maximum(a, np.clip((r - np.hypot(xx - cx, yy - cy)) / 2.5, 0, 1))
    if name in NECKS:
        cx, cy, r, down = NECKS[name]
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        a = np.maximum(a, np.clip((r - np.hypot(xx - cx, yy - cy)) / 2.5, 0, 1))
        band = np.zeros((h, w), np.uint8)
        y0, y1 = int(cy), int(min(h, cy + down * r))
        x0, x1 = int(max(0, cx - 1.25 * r)), int(min(w, cx + 1.25 * r))
        band[y0:y1, x0:x1] = 1
        part = ((a > 0.5) & (band > 0)).astype(np.uint8)
        pts = cv2.findNonZero(part)
        if pts is not None:
            hull = np.zeros((h, w), np.uint8)
            cv2.fillConvexPoly(hull, cv2.convexHull(pts), 1)
            hull = cv2.GaussianBlur((hull & band).astype(np.float32), (0, 0), 1.5)
            a = np.maximum(a, hull)
    return np.clip(a, 0, 1)


def main():
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.enable_cpu_mem_arena = False      # the large model at 1024 px needs its memory back between pictures
    so.enable_mem_pattern = False
    so.intra_op_num_threads = 4
    sess = ort.InferenceSession(model_path(), so, providers=["CPUExecutionProvider"])
    names = sys.argv[1:] or list(FIGURES)
    if names and names[0] == "--finish":   # only redo the finishing, from the outlines already made
        for name in names[1:] or list(FIGURES):
            a = finish(name)
            cv2.imwrite(os.path.join(ROOT, f"cut_{name}.png"), (a * 255).astype(np.uint8))
            print("finished", name, flush=True)
        return
    for name in names:
        pic, box, halo = FIGURES[name]
        img = cv2.cvtColor(cv2.imread(os.path.join(ROOT, "src", pic)), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        H_, W_ = img.shape[:2]
        x0, y0, x1, y1 = box or (0, 0, W_, H_)
        m = np.zeros((H_, W_), np.float32)
        src = img
        if name in GUIDED:
            rough = cv2.imread(os.path.join(ROOT, "guides", f"{name}.png"), cv2.IMREAD_GRAYSCALE) > 127
            r = max(3, int(GUIDED[name] * max(H_, W_)))
            wide = cv2.dilate(rough.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
            soft = cv2.GaussianBlur(wide.astype(np.float32), (0, 0), r * 0.3)[..., None]
            src = img * soft + np.float32(0.5) * (1 - soft)
        m[y0:y1, x0:x1] = segment(sess, src[y0:y1, x0:x1])
        if name in GUIDED:
            m *= cv2.GaussianBlur(wide.astype(np.float32), (0, 0), 2)
        if halo:
            yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32)
            disc = np.clip((halo[2] - np.hypot(xx - halo[0], yy - halo[1])) / 2.5, 0, 1)
            m = np.maximum(m, disc * (m.max() > 0))
        if name not in KEEP_GUIDE:
            a = clean(m)
            cv2.imwrite(os.path.join(ROOT, f"cut_raw_{name}.png"), (a * 255).astype(np.uint8))
        a = finish(name)
        cv2.imwrite(os.path.join(ROOT, f"cut_{name}.png"), (a * 255).astype(np.uint8))
        print("matte", name, pic, "figure share %.3f" % float((a > 0.5).mean()), flush=True)


if __name__ == "__main__":
    main()
