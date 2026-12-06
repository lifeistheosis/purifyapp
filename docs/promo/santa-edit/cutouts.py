"""The two figures this edit lifts from their ground, as alpha mattes beside the pictures.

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


if __name__ == "__main__":
    nast()
    oslo()
    print("cutouts written")
