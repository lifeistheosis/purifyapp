"""Where a small picture sits in its large original: the cut, in the original's own pixels.

    python3 -I scripts/lib/find-cut.py <small picture> <original>

Used by scripts/share-pictures.mjs to measure, once, the cut of a picture whose cut was never written down
(a carried icon cut by hand, a tile made from another photograph of the same icon), so the same view can be
cut again at more of its pixels. Prints one line of JSON: the cut {left, top, width, height}, the scale from
the small picture to the original, the turn in degrees, and how many points agreed. It refuses (exit 1) a
match that is turned, mirrored or carried by too few points to trust; the script then checks the new cut
against the small picture again, pixel for pixel, before anything is written.

The pictures are only read as pixels (OpenCV's SIFT features, matched both ways, then a similarity
transform fitted with RANSAC). Nothing in them is run.
"""

import json
import math
import sys

import cv2
import numpy as np

WORK = 2400  # the original is searched at this size at most, then the cut is given at its full size


def grey(path: str) -> np.ndarray:
    data = np.fromfile(path, dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise SystemExit(f"cannot read {path}")
    return image


def main() -> None:
    small_path, original_path = sys.argv[1], sys.argv[2]
    small = grey(small_path)
    original = grey(original_path)
    oh, ow = original.shape
    shrink = min(1.0, WORK / max(oh, ow))
    work = cv2.resize(original, (round(ow * shrink), round(oh * shrink)), interpolation=cv2.INTER_AREA) if shrink < 1 else original
    # The small picture brought up to about the size it has in the search, so both are read at one scale.
    sh, sw = small.shape
    up = max(1.0, min(4.0, 900 / max(sh, sw)))
    probe = cv2.resize(small, (round(sw * up), round(sh * up)), interpolation=cv2.INTER_CUBIC) if up > 1 else small

    sift = cv2.SIFT_create(nfeatures=8000)
    kp1, d1 = sift.detectAndCompute(probe, None)
    kp2, d2 = sift.detectAndCompute(work, None)
    if d1 is None or d2 is None or len(kp1) < 8 or len(kp2) < 8:
        raise SystemExit("too few features to match")
    matcher = cv2.BFMatcher(cv2.NORM_L2)
    good = []
    for pair in matcher.knnMatch(d1, d2, k=2):
        if len(pair) == 2 and pair[0].distance < 0.75 * pair[1].distance:
            good.append(pair[0])
    if len(good) < 12:
        raise SystemExit(f"only {len(good)} matches")
    src = np.float32([kp1[m.queryIdx].pt for m in good]).reshape(-1, 1, 2) / up
    dst = np.float32([kp2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2) / shrink
    matrix, inliers = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4.0 / shrink, maxIters=20000, confidence=0.999)
    if matrix is None:
        raise SystemExit("no transform")
    agreed = int(inliers.sum())
    a, b = matrix[0, 0], matrix[1, 0]
    scale = math.hypot(a, b)
    turn = math.degrees(math.atan2(b, a))
    corners = np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]).reshape(-1, 1, 2)
    placed = cv2.transform(corners, matrix).reshape(-1, 2)
    left, top = placed[:, 0].min(), placed[:, 1].min()
    right, bottom = placed[:, 0].max(), placed[:, 1].max()
    out = {
        "left": int(round(left)),
        "top": int(round(top)),
        "width": int(round(right - left)),
        "height": int(round(bottom - top)),
        "scale": round(float(scale), 4),
        "turn": round(float(turn), 3),
        "agreed": agreed,
        "matches": len(good),
        "original": [ow, oh],
    }
    print(json.dumps(out))
    if abs(turn) > 0.6 or agreed < 25 or out["left"] < -2 or out["top"] < -2 or right > ow + 2 or bottom > oh + 2:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
