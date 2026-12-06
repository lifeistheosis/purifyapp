"""Hold our frames' tone and cast to the reference shot each stands in for.

  python grade_check.py STILLS_DIR 60,150,300,...

For each still: L* at the 25th, 50th, 75th and 95th percentiles and the mean a*, b*, ours against the
reference shot's (grade_ref.json), the intro's words and the end's subtitle left out of both.
"""
import json, os, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render as R  # noqa: E402


def stats(img, mask):
    lab = cv2.cvtColor(img.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)[mask]
    q = np.percentile(lab[:, 0], [25, 50, 75, 95])
    return q, lab[:, 1].mean(), lab[:, 2].mean()


def main():
    d, frames = sys.argv[1], [int(x) for x in sys.argv[2].split(",")]
    print(f"{'frame':>5} {'shot':14} {'L25':>11} {'L50':>11} {'L75':>11} {'L95':>11} {'a*':>11} {'b*':>11}   (ours / reference)")
    for f in frames:
        shot = R.shot_at(f)
        key = "END_figure" if shot == "END" else shot
        if key not in R.GRADE:
            continue
        im = cv2.cvtColor(cv2.imread(os.path.join(d, f"f{f:04d}.png")), cv2.COLOR_BGR2RGB)
        m = np.ones(im.shape[:2], bool)
        if shot.startswith("intro"):
            m[int(0.865 * 1080):int(0.975 * 1080)] = False
        if shot == "END":
            g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)
            m = cv2.GaussianBlur(g, (0, 0), 3) > 20
            m[int(0.86 * 1080):int(0.91 * 1080)] = False
        q, a, b = stats(im, m)
        rq = np.array(R.GRADE[key]["Lq"])[[250, 500, 750, 950]]
        ra, rb = R.GRADE[key]["a"][0], R.GRADE[key]["b"][0]
        cells = [f"{x:5.1f}/{y:5.1f}" for x, y in zip(q, rq)] + [f"{a:+5.1f}/{ra:+5.1f}", f"{b:+5.1f}/{rb:+5.1f}"]
        print(f"{f:5d} {shot:14} " + " ".join(f"{c:>11}" for c in cells))


if __name__ == "__main__":
    main()
