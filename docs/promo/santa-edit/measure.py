"""Measure the reference edit, so that ours moves and is lit as it does.

Reads the reference's frames (1080 square, 60 fps, saved at 540 as f/0001.jpg ...),
never kept in git, and writes motion_ref.json beside this file:

  shots      every shot's first and last frame (by eye on a frame grid, then
             checked against the frame differences)
  cam        each shot's camera, frame by frame: the move of the picture
             since the shot's first clean frame (similarity: zoom, roll, drift),
             from SIFT matches between neighbouring frames (ECC where SIFT
             finds too little), chained, cleaned of outliers, smoothed
  flash      each white flash: how white each frame is, over the picture
  invert     each negative frame: its lightness, so ours is held to it
  dark_wipe  the black shape that crosses shot H (663 to 673), per frame
  boxes      the black boxes that close shot AC (1274 to 1283), per frame
  end        the end figure on black: its height and place, per frame
  streak     the vertical smear that carries X into Y (1131 to 1152)
  grade      each shot's tone (L* in 1001 quantiles) and cast (a*, b*)

  python measure.py            (SANTA_REF_FRAMES points at the frames)
"""
import json, os, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "meek-edit"))
import look as LK  # noqa: E402  (the meek edit's grade functions: ref_stats)

REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
FR = os.environ.get("SANTA_REF_FRAMES") or os.path.join(REPO, ".promo", "santa-edit", "ref", "f")
N = 1387

SHOTS = [  # name, first, last (inclusive), reference frames at 60 fps
    ("intro_santa", 0, 199), ("intro_nicholas", 200, 434),
    ("A", 435, 480), ("B", 481, 507), ("C", 508, 522), ("D", 523, 553), ("E", 554, 569),
    ("F", 570, 574), ("G", 575, 626), ("H", 627, 678), ("I", 679, 692), ("J", 693, 718),
    ("K", 719, 762), ("K2", 763, 822), ("L", 823, 849), ("M", 850, 868), ("N", 869, 912),
    ("O", 913, 930), ("P", 931, 936), ("Q", 937, 958), ("R", 959, 982), ("R2", 983, 1003),
    ("S", 1004, 1027), ("T", 1028, 1043), ("U", 1044, 1073), ("V", 1074, 1100), ("W", 1101, 1120),
    ("X", 1121, 1146), ("Y", 1147, 1168), ("Z", 1169, 1193), ("Z2", 1194, 1220), ("AA", 1221, 1239),
    ("AB", 1240, 1265), ("AC", 1266, 1283), ("END", 1284, 1315), ("OUT", 1316, 1386),
]
WHITE = [(435, 446), (519, 530), (674, 685), (715, 727), (863, 875), (954, 966), (999, 1011), (1311, 1322)]
INVERT = [760, 761, 762, 911, 912, 934, 935, 936, 1118, 1119, 1120, 1219, 1220, 1238, 1239]
CAPTION_BAND = (0.865, 0.975)   # the intro's words, masked out of every measure
SUBTITLE_BAND = (0.86, 0.91)    # the end's subtitle


def frame(i, gray=False):
    im = cv2.imread(os.path.join(FR, f"{i + 1:04d}.jpg"))
    return cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) if gray else cv2.cvtColor(im, cv2.COLOR_BGR2RGB)


def luma(i):
    return float(frame(i, True).mean())


def mask_for(name, h, w):
    m = np.full((h, w), 255, np.uint8)
    if name.startswith("intro"):
        m[int(CAPTION_BAND[0] * h):int(CAPTION_BAND[1] * h)] = 0
    if name == "END":
        m[int(SUBTITLE_BAND[0] * h):int(SUBTITLE_BAND[1] * h)] = 0
    return m


def clean_frames(f0, f1):
    bad = set(INVERT)
    for a, b in WHITE:
        bad.update(range(a, b + 1))
    return [f for f in range(f0, f1 + 1) if f not in bad]


SIFT = cv2.SIFT_create(4000)


def step(a, b, m):
    """Similarity carrying frame a's content to frame b, in frame units, or None."""
    h, w = a.shape
    ka, da = SIFT.detectAndCompute(a, m)
    kb, db = SIFT.detectAndCompute(b, m)
    M = None
    if da is not None and db is not None and len(ka) >= 10 and len(kb) >= 10:
        good = [x for x, y in cv2.BFMatcher().knnMatch(da, db, k=2) if x.distance < 0.75 * y.distance]
        if len(good) >= 10:
            pa = np.float32([ka[x.queryIdx].pt for x in good])
            pb = np.float32([kb[x.trainIdx].pt for x in good])
            M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=2.0,
                                                 maxIters=6000, confidence=0.999)
            if M is not None and inl.sum() < 12:
                M = None
    if M is None:  # ECC on the blurred pair, for frames the features miss
        s = 270 / w
        A = cv2.GaussianBlur(cv2.resize(a, None, fx=s, fy=s).astype(np.float32) / 255, (0, 0), 1.2)
        B = cv2.GaussianBlur(cv2.resize(b, None, fx=s, fy=s).astype(np.float32) / 255, (0, 0), 1.2)
        W = np.eye(2, 3, dtype=np.float32)
        try:
            _, W = cv2.findTransformECC(A, B, W, cv2.MOTION_AFFINE,
                                        (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 150, 1e-6),
                                        cv2.resize(m, None, fx=s, fy=s), 5)
            # ECC: B(W x) ~ A(x); W maps A's coordinates into B, i.e. carries content forward
            M = W.astype(np.float64)
            M[:, 2] /= s
        except cv2.error:
            return None
    N_ = np.diag([1 / w, 1 / h, 1.0])
    return N_ @ np.vstack([M, [0, 0, 1]]) @ np.linalg.inv(N_)


def params(M):
    s = float(np.hypot(M[0, 0], M[1, 0]))
    r = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
    p = M @ np.array([0.5, 0.5, 1.0])
    return s, r, float(p[0] - 0.5), float(p[1] - 0.5)


def from_params(s, r, tx, ty):
    c, sn = s * np.cos(np.radians(r)), s * np.sin(np.radians(r))
    A = np.array([[c, -sn], [sn, c]])
    t = np.array([0.5 + tx, 0.5 + ty]) - A @ np.array([0.5, 0.5])
    return np.vstack([np.hstack([A, t[:, None]]), [0, 0, 1]])


def match(fa, fb, w, h, thr=2.5):
    """Similarity from features fa to fb (frame units) and its inlier count."""
    ka, da = fa
    kb, db = fb
    if da is None or db is None or len(ka) < 10 or len(kb) < 10:
        return None, 0
    good = [x for x, y in cv2.BFMatcher().knnMatch(da, db, k=2) if x.distance < 0.75 * y.distance]
    if len(good) < 10:
        return None, 0
    pa = np.float32([ka[x.queryIdx].pt for x in good])
    pb = np.float32([kb[x.trainIdx].pt for x in good])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=thr,
                                         maxIters=8000, confidence=0.999)
    if M is None:
        return None, 0
    N_ = np.diag([1 / w, 1 / h, 1.0])
    return N_ @ np.vstack([M, [0, 0, 1]]) @ np.linalg.inv(N_), int(inl.sum())


DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)


def flow_step(a, b, m):
    """Similarity carrying frame a's content to frame b, fitted to dense optical flow that agrees
    forwards and backwards (blurred, dark game frames defeat features; flow holds better)."""
    s = 270 / a.shape[1]
    A, B = cv2.resize(a, None, fx=s, fy=s), cv2.resize(b, None, fx=s, fy=s)
    mk = cv2.resize(m, None, fx=s, fy=s) > 0
    fl, bl = DIS.calc(A, B, None), DIS.calc(B, A, None)
    h, w = A.shape
    ys, xs = np.mgrid[6:h - 6:6, 6:w - 6:6]
    keep = mk[ys, xs]
    p = np.stack([xs, ys], -1).astype(np.float32)
    f = fl[ys, xs]
    q = p + f
    qi = np.clip(np.round(q).astype(int), [0, 0], [w - 1, h - 1])
    keep &= np.linalg.norm(f + bl[qi[..., 1], qi[..., 0]], axis=-1) < 1.0
    if keep.sum() < 30:
        return None
    M, inl = cv2.estimateAffinePartial2D(p[keep], q[keep], method=cv2.RANSAC, ransacReprojThreshold=1.0,
                                         maxIters=4000, confidence=0.999)
    if M is None or inl.sum() < 25:
        return None
    N_ = np.diag([1 / w, 1 / h, 1.0])
    return N_ @ np.vstack([M, [0, 0, 1]]) @ np.linalg.inv(N_)


def track_shot(name, f0, f1):
    """The shot's camera: flow steps between neighbouring clean frames (features where flow fails),
    chained, outlier steps replaced by their neighbours' median, smoothed over three frames, and carried
    on through white and negative frames from the motion beside them."""
    fr = clean_frames(f0, f1)
    if len(fr) < 2:
        return {str(f): [1.0, 0.0, 0.0, 0.0] for f in range(f0, f1 + 1)}
    prev = frame(fr[0], True)
    m = mask_for(name, *prev.shape)
    M = np.eye(3)
    P = [params(M)]
    for f in fr[1:]:
        g = frame(f, True)
        S = flow_step(prev, g, m)
        if S is None:
            S = step(prev, g, m)
        if S is not None:
            M = S @ M
        P.append(params(M))
        prev = g
    arr = np.array(P)
    # The reference's footage moves at 30 frames a second inside 60, so its steps alternate (a step,
    # then almost none) and its shake jumps are real: no median filter here, it would throw half the
    # motion away. Only a step no camera makes is refused (a failed match), then a 1-2-1 smoothing
    # spreads each step over the frame pair.
    d = np.diff(arr, axis=0)
    lim = np.array([0.18, 6.0, 0.12, 0.12])
    d = np.clip(d, -lim, lim)
    arr = np.vstack([arr[:1], arr[0] + np.cumsum(d, axis=0)])
    if len(arr) >= 3:
        sm = arr.copy()
        sm[1:-1] = (arr[:-2] + 2 * arr[1:-1] + arr[2:]) / 4
        arr = sm
    # A roll the stabilised frames do not confirm (the fast close-ups J, K, K2 and L drift to 15 to 28
    # degrees, and their frames do not line up when held still by it) is kept in its direction and
    # timing but scaled so it never passes 8 degrees.
    rmax = np.abs(arr[:, 1]).max()
    if rmax > 8:
        arr[:, 1] *= 8 / rmax
    res = {k: np.interp(np.arange(f0, f1 + 1), fr, arr[:, k]) for k in range(4)}
    if fr[-1] < f1 and len(fr) >= 3:
        v = (arr[-1] - arr[max(0, len(arr) - 5)]) / max(1, min(4, len(arr) - 1))
        for i, f in enumerate(range(fr[-1] + 1, f1 + 1), 1):
            for k in range(4):
                res[k][f - f0] = arr[-1, k] + v[k] * min(i, 6)
    if fr[0] > f0 and len(fr) >= 3:
        v = (arr[min(4, len(arr) - 1)] - arr[0]) / max(1, min(4, len(arr) - 1))
        for i, f in enumerate(range(fr[0] - 1, f0 - 1, -1), 1):
            for k in range(4):
                res[k][f - f0] = arr[0, k] - v[k] * min(i, 6)
    return {str(f): [round(float(res[k][f - f0]), 5) for k in range(4)] for f in range(f0, f1 + 1)}


def helmet():
    """The intro's subject: the red helmet's centre and size, frame by frame (0 to 434), in frame units.
    Ours puts its subject where the helmet is and grows it as the helmet grows."""
    out = {}
    for f in range(0, 435):
        im = frame(f)
        hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV)
        h, s, v = hsv[..., 0].astype(int), hsv[..., 1], hsv[..., 2]
        red = (((h <= 8) | (h >= 170)) & (s > 80) & (v > 35)).astype(np.uint8)
        H_, W_ = red.shape
        red[int(0.70 * H_):] = 0
        red = cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        n, lab, st, cen = cv2.connectedComponentsWithStats(red, 8)
        if n <= 1:
            continue
        k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        if st[k, cv2.CC_STAT_AREA] < 150:
            continue
        out[str(f)] = [round(float(cen[k][0] / W_), 4), round(float(cen[k][1] / H_), 4),
                       round(float(np.sqrt(st[k, cv2.CC_STAT_AREA]) / W_), 4)]
    return out


def check(cam, name, a, b):
    """How well a track holds: the structure of frame b brought back onto frame a, raw and stabilised
    (correlation of gradient magnitude, 1 is a perfect hold)."""
    A, B = frame(a, True).astype(np.float32), frame(b, True).astype(np.float32)
    h, w = A.shape
    Ma, Mb = from_params(*cam[name][str(a)]), from_params(*cam[name][str(b)])
    N_ = np.diag([w, h, 1.0])
    P = N_ @ Mb @ np.linalg.inv(Ma) @ np.linalg.inv(N_)
    Bs = cv2.warpAffine(B, np.linalg.inv(P)[:2], (w, h))
    def g(x):
        gx, gy = cv2.Sobel(x, cv2.CV_32F, 1, 0), cv2.Sobel(x, cv2.CV_32F, 0, 1)
        m = cv2.GaussianBlur(np.hypot(gx, gy), (0, 0), 2)
        return (m - m.mean()) / (m.std() + 1e-6)
    mk = mask_for(name, h, w) > 0
    ga = g(A)
    return float((ga * g(B))[mk].mean()), float((ga * g(Bs))[mk].mean())


def flashes():
    out = []
    for a, b in WHITE:
        c0 = b + 1
        Lc = np.mean([luma(f) for f in range(c0, min(c0 + 5, N))])
        al = []
        for f in range(a, b + 1):
            L = luma(f)
            al.append(round(float(np.clip((L - Lc) / max(255 - Lc, 1), 0, 1)), 4))
        out.append({"from": a, "to": b, "alpha": al, "under": round(float(Lc), 2)})
    return out


def inverts():
    out = {}
    for f in INVERT:
        g = frame(f, True).astype(np.float32)
        out[str(f)] = {"mean": round(float(g.mean() / 255), 4), "std": round(float(g.std() / 255), 4)}
    return out


def dark_wipe():
    out = {}
    for f in range(660, 674):
        g = cv2.GaussianBlur(frame(f, True), (0, 0), 2)
        m = (g < 10).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        if n <= 1:
            continue
        k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        if st[k, cv2.CC_STAT_AREA] < 0.01 * g.size:
            continue
        cs, _ = cv2.findContours((lab == k).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        c = max(cs, key=cv2.contourArea)
        poly = cv2.approxPolyDP(c, 0.01 * cv2.arcLength(c, True), True)[:, 0, :]
        h, w = g.shape
        out[str(f)] = [[round(float(x) / w, 4), round(float(y) / h, 4)] for x, y in poly]
    return out


def boxes():
    out = {}
    for f in range(1270, 1285):
        g = cv2.GaussianBlur(frame(f, True), (0, 0), 1)
        m = (g < 6).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
        h, w = g.shape
        rects = []
        for k in range(1, n):
            x, y, bw, bh, a = st[k]
            if a > 0.004 * h * w and a > 0.6 * bw * bh:
                rects.append([round(x / w, 4), round(y / h, 4), round((x + bw) / w, 4), round((y + bh) / h, 4)])
        out[str(f)] = rects
    return out


def end_figure():
    out = {}
    for f in range(1284, 1311):
        g = frame(f, True).astype(np.float32)
        h, w = g.shape
        g[int(SUBTITLE_BAND[0] * h):int(SUBTITLE_BAND[1] * h)] = 0
        g[:, :int(0.25 * w)] = 0  # a small lamp at the far left is not the figure
        ys, xs = np.where(g > 28)
        if len(ys) < 30:
            continue
        y0, y1 = np.percentile(ys, 1), np.percentile(ys, 99.5)
        x0, x1 = np.percentile(xs, 2), np.percentile(xs, 98)
        out[str(f)] = [round(float(v), 4) for v in (x0 / w, y0 / h, x1 / w, y1 / h)]
    return out


def streak():
    """How much the picture is smeared up and down: the vertical gradient's share of the gradient."""
    out = {}
    for f in range(1124, 1156):
        g = frame(f, True).astype(np.float32)
        gx = np.abs(cv2.Sobel(g, cv2.CV_32F, 1, 0)).mean()
        gy = np.abs(cv2.Sobel(g, cv2.CV_32F, 0, 1)).mean()
        out[str(f)] = round(float(gy / (gx + 1e-6)), 4)
    return out


def grade():
    out = {}
    for name, f0, f1 in SHOTS:
        if name == "OUT":
            continue
        fr = clean_frames(f0, f1)
        if name == "END":
            fr = [f for f in fr if f <= 1310]
        pick = fr[:: max(1, len(fr) // 8)][:10]
        ims, ms = [], []
        for f in pick:
            im = frame(f).astype(np.float32) / 255
            ims.append(im)
            ms.append(mask_for(name, *im.shape[:2]) > 0)
        out[name] = LK.ref_stats(ims, ms)
    return out


def burst():
    """The muzzle flash in shot H: where the light is and how big, frame by frame (a soft pool in ours)."""
    out = {}
    for f in range(630, 662):
        g = cv2.GaussianBlur(frame(f, True), (0, 0), 2).astype(np.float32)
        m = (g > 235).astype(np.uint8)
        n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
        if n <= 1:
            continue
        k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        a = st[k, cv2.CC_STAT_AREA] / g.size
        if a < 0.002:
            continue
        h, w = g.shape
        out[str(f)] = [round(float(cen[k][0] / w), 4), round(float(cen[k][1] / h), 4), round(float(np.sqrt(a)), 4)]
    return out


def end_figure_grade():
    """The end figure's own tone, the black around it left out."""
    ims, ms = [], []
    for f in range(1299, 1311, 2):
        im = frame(f).astype(np.float32) / 255
        g = frame(f, True)
        h, w = g.shape
        m = cv2.GaussianBlur(g, (0, 0), 3) > 20
        m[int(SUBTITLE_BAND[0] * h):int(SUBTITLE_BAND[1] * h)] = False
        ims.append(im)
        ms.append(m)
    return LK.ref_stats(ims, ms)


if __name__ == "__main__":
    res = {"fps": 60, "frames": N, "size": 1080,
           "shots": [{"name": n, "from": a, "to": b} for n, a, b in SHOTS]}
    res["flash"] = flashes()
    res["invert"] = inverts()
    res["dark_wipe"] = dark_wipe()
    res["boxes"] = boxes()
    res["end"] = end_figure()
    res["streak"] = streak()
    res["helmet"] = helmet()
    res["burst"] = burst()
    res["cam"] = {}
    for name, f0, f1 in SHOTS:
        if name == "OUT":
            continue
        res["cam"][name] = track_shot(name, f0, f1)
        c = res["cam"][name][str(f1)]
        print(f"{name:15} {f0}-{f1}  zoom {c[0]:.3f}  roll {c[1]:+.2f}  drift ({c[2]:+.3f},{c[3]:+.3f})", flush=True)
    json.dump(res, open(os.path.join(HERE, "motion_ref.json"), "w"), separators=(",", ":"))
    g = grade()
    g["END_figure"] = end_figure_grade()
    json.dump(g, open(os.path.join(HERE, "grade_ref.json"), "w"), separators=(",", ":"))
    print("written motion_ref.json and grade_ref.json")
