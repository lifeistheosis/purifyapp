"""Set our frames against the reference's, the same frame numbers, the reference above and ours below.

  python compare.py --ref REF_FRAMES_DIR --ours STILLS_OR_VIDEO --frames 60,150,... --out sheet.jpg

REF_FRAMES_DIR holds the reference's frames as 0001.jpg ... (never kept in git). --ours is a folder of
f0060.png stills, or the rendered film (frames are read from it).
"""
import argparse, os
import cv2
import numpy as np


def ours_frames(src, frames):
    if os.path.isdir(src):
        return {f: cv2.imread(os.path.join(src, f"f{f:04d}.png")) for f in frames}
    cap = cv2.VideoCapture(src)
    out, i, want = {}, 0, set(frames)
    while want:
        ok, im = cap.read()
        if not ok:
            break
        if i in want:
            out[i] = im
            want.discard(i)
        i += 1
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True)
    ap.add_argument("--ours", required=True)
    ap.add_argument("--frames", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--size", type=int, default=240)
    ap.add_argument("--cols", type=int, default=8)
    a = ap.parse_args()
    fs = [int(x) for x in a.frames.split(",")]
    ours = ours_frames(a.ours, fs)
    s, cols = a.size, a.cols
    rows = (len(fs) + cols - 1) // cols
    sheet = np.zeros((rows * (2 * s + 22), cols * s, 3), np.uint8)
    for n, f in enumerate(fs):
        r = cv2.imread(os.path.join(a.ref, f"{f + 1:04d}.jpg"))
        o = ours.get(f)
        x, y = (n % cols) * s, (n // cols) * (2 * s + 22)
        if r is not None:
            sheet[y + 20:y + 20 + s, x:x + s] = cv2.resize(r, (s, s), interpolation=cv2.INTER_AREA)
        if o is not None:
            sheet[y + 20 + s:y + 20 + 2 * s, x:x + s] = cv2.resize(o, (s, s), interpolation=cv2.INTER_AREA)
        cv2.putText(sheet, str(f), (x + 4, y + 15), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1)
    cv2.imwrite(a.out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 85])


if __name__ == "__main__":
    main()
