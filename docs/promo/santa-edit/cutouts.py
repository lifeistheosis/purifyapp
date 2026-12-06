"""Rough outlines of the figures, by GrabCut: the guides matte.py starts from (guides/<name>.png).

Since the fourth version the outlines the film uses come from matte.py (a segmentation model); these rough
ones guide it where the model would otherwise take a whole painted panel for the saint, and Novgorod's is
kept as it is. Run before matte.py.

  python cutouts.py

Nast's Santa (1881) comes off his paper: the paper, graded to the reference's dark, turned into a
mottled grey. The Oslo St Nicholas (NG.M.01773) comes off his gold for the end, where the reference's
figure stands on black. Both by GrabCut from marked regions, kept to the largest piece, smoothed.
Writes cutout_nast_alpha.png and cutout_oslo_alpha.png under .promo/santa-edit/ (SANTA_WORK).
"""
import os
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
ROOT = os.environ.get("SANTA_WORK") or os.path.join(REPO, ".promo", "santa-edit")


def largest(fg):
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg, 8)
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    return np.where(lab == k, 255, 0).astype(np.uint8)


def fill_holes(fg):
    h, w = fg.shape
    flood = fg.copy()
    m = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(flood, m, (0, 0), 255)
    return fg | cv2.bitwise_not(flood)


def nast():
    im = cv2.imread(os.path.join(ROOT, "src", "nast_1881.jpg"))
    h, w = im.shape[:2]
    k = 0.5
    sm = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] * 100 / 255
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    mask = np.full(sm.shape[:2], cv2.GC_PR_FGD, np.uint8)
    mask[(L > 86) & (C < 9)] = cv2.GC_PR_BGD           # the paper
    mask[:4, :] = cv2.GC_BGD
    mask[:, :4] = cv2.GC_BGD
    mask[:, -4:] = cv2.GC_BGD
    for a, b, c, d in ((600, 250, 900, 500), (450, 650, 1150, 1100)):   # face and beard; the suit
        mask[int(b * k):int(d * k), int(a * k):int(c * k)] = cv2.GC_FGD
    bgd, fgd = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(sm, mask, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    fg = largest(np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    big = cv2.GaussianBlur(cv2.resize(fg, (w, h), interpolation=cv2.INTER_LINEAR), (0, 0), 1.5)
    cv2.imwrite(os.path.join(ROOT, "cutout_nast_alpha.png"), big)


def oslo():
    im = cv2.imread(os.path.join(ROOT, "src", "oslo_zaraysk.jpg"))
    x0, y0, x1, y1 = 780, 780, 2420, 3250
    crop = im[y0:y1, x0:x1]
    k = 0.4
    sm = cv2.resize(crop, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    h, w = sm.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    mask[:6, :] = mask[-6:, :] = cv2.GC_BGD
    mask[:, :6] = mask[:, -6:] = cv2.GC_BGD

    def box(a, b, c, d, v):
        mask[int((b - y0) * k):int((d - y0) * k), int((a - x0) * k):int((c - x0) * k)] = v
    box(1250, 1250, 1950, 3100, cv2.GC_PR_FGD)     # body
    box(1450, 1300, 1800, 3050, cv2.GC_FGD)        # the stole down the middle
    box(1530, 980, 1690, 1180, cv2.GC_FGD)         # face
    box(1400, 850, 1800, 1300, cv2.GC_PR_FGD)      # halo and head
    box(860, 1430, 1250, 1700, cv2.GC_PR_FGD)      # blessing arm
    box(1950, 1250, 2330, 2100, cv2.GC_PR_FGD)     # the book and the cloth on the right
    bgd, fgd = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(sm, mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
    fg = largest(np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8))
    # the robe's edge follows its checkered crosses in steps: close them into one outline
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    fg = fill_holes(fg)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    big = cv2.resize(fg, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LINEAR)
    big = cv2.GaussianBlur(big, (0, 0), 2.5)
    cv2.imwrite(os.path.join(ROOT, "cutout_oslo_alpha.png"), big)


# ---------------------------------------------------------------- the icons' figures, for the layered shots
# name: (picture, the figure's box, certain-figure boxes, certain-ground boxes, halo (x, y, r) or None)
# GROUND: a box of the icon's plain ground; pixels near its colour are taken as probable ground
FIGURES = {
    "sinai13": ("wikiart_868807.jpg", (20, 60, 874, 1501), [(330, 200, 560, 620), (200, 760, 700, 1400)],
                [(0, 0, 255, 640), (630, 0, 894, 640)], None),
    "novg": ("wikiart_868823.jpg", (70, 130, 1130, 1800), [(470, 420, 740, 930), (250, 1050, 950, 1700)],
             [(0, 0, 70, 1868), (1130, 0, 1200, 1868), (0, 0, 1200, 120), (70, 120, 300, 700), (900, 120, 1130, 700)],
             (600, 560, 300)),
    "sinai11": ("wikiart_868812.jpg", (105, 140, 580, 790), [(250, 190, 370, 420), (180, 470, 520, 760)],
                [(0, 0, 105, 800), (580, 0, 615, 800), (0, 0, 615, 135)], (305, 270, 135)),
    "owczary": ("sanok_owczary.jpg", (400, 160, 1400, 2320), [(840, 700, 960, 2100), (840, 260, 960, 420)],
                [(0, 0, 380, 2789), (1420, 0, 1920, 2789), (0, 2360, 1920, 2789)], (900, 330, 150)),
    "rusmuseum": ("rusmuseum_14c.jpg", (400, 320, 800, 1640), [(560, 800, 640, 1500), (540, 400, 630, 520)],
                  [(0, 0, 380, 1821), (820, 0, 1280, 1821), (0, 1660, 1280, 1821)], (585, 430, 110)),
    "zaraysk": ("zaraysk_1513.jpg", (380, 430, 920, 1300), [(590, 650, 660, 1250), (590, 470, 660, 590)],
                [(0, 0, 360, 1722), (940, 0, 1280, 1722), (0, 1320, 1280, 1722)], (622, 515, 80)),
    "dlugie": ("sanok_dlugie.jpg", (480, 200, 1400, 2080), [(850, 700, 960, 1900), (820, 280, 950, 460)],
               [(0, 0, 460, 2677), (1420, 0, 1920, 2677), (0, 2120, 1920, 2677)], (880, 370, 150)),
    "khol": ("kholmogorets_1685.jpg", (600, 590, 1400, 2050), [(960, 800, 1040, 1950), (960, 650, 1040, 760)],
             [(0, 0, 580, 2597), (1420, 0, 2000, 2597), (0, 2080, 2000, 2597)], (1000, 690, 90)),
}
GROUND = {"owczary": (450, 200, 650, 500), "dlugie": (500, 300, 700, 900), "khol": (700, 620, 880, 860),
          "novg": (100, 150, 330, 500)}


def figure(name, spec, k=None):
    pic, (x0, y0, x1, y1), fgs, bgs, halo = spec
    im = cv2.imread(os.path.join(ROOT, "src", pic))
    h, w = im.shape[:2]
    k = k or min(1.0, 900 / max(h, w))
    sm = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    mask = np.full(sm.shape[:2], cv2.GC_BGD, np.uint8)
    mask[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = cv2.GC_PR_FGD
    if name in GROUND:
        a, b, c, d = GROUND[name]
        lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
        ref = lab[int(b * k):int(d * k), int(a * k):int(c * k)].reshape(-1, 3)
        mu, sd = ref.mean(0), ref.std(0) + 4
        near = (np.abs(lab - mu) / sd).max(axis=2) < 2.2
        mask[near & (mask == cv2.GC_PR_FGD)] = cv2.GC_PR_BGD
    for a, b, c, d in bgs:
        mask[int(b * k):int(d * k), int(a * k):int(c * k)] = cv2.GC_BGD
    for a, b, c, d in fgs:
        mask[int(b * k):int(d * k), int(a * k):int(c * k)] = cv2.GC_FGD
    bgd, fgd = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(sm, mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
    fg = largest(np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8))
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    fg = fill_holes(fg)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    big = cv2.resize(fg, (w, h), interpolation=cv2.INTER_LINEAR).astype(np.float32)
    if halo:
        cx, cy, r = halo
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        big = np.maximum(big, np.clip((r - np.hypot(xx - cx, yy - cy)) / 2.5, 0, 1) * 255)
    big = cv2.GaussianBlur(big, (0, 0), max(1.2, 1.6 / k * 0.6))
    os.makedirs(os.path.join(ROOT, "guides"), exist_ok=True)
    cv2.imwrite(os.path.join(ROOT, "guides", f"{name}.png"), np.clip(big, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    nast()
    oslo()
    for n, spec in FIGURES.items():
        figure(n, spec)
    print("cutouts written")
