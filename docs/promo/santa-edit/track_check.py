"""Track our film with the same tracker as the reference, and set the two cameras side by side.

  python track_check.py OUR_FILM.mp4 WORK_DIR [shot,shot,...]

Writes our frames at 540 to WORK_DIR/f (as the reference's are kept), runs measure.track_shot on them
for each shot named, and prints, for each, the reference's measured zoom, roll and drift at the shot's
end against ours, and the largest gap between the two over the shot.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    film, work = sys.argv[1], sys.argv[2]
    shots = sys.argv[3].split(",") if len(sys.argv) > 3 else ["intro_santa", "intro_nicholas", "D", "G", "N", "U", "Z2", "AB"]
    fdir = os.path.join(work, "f")
    os.makedirs(fdir, exist_ok=True)
    if not os.path.exists(os.path.join(fdir, "1387.jpg")):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", film, "-vf", "scale=540:540", "-q:v", "2",
                        os.path.join(fdir, "%04d.jpg")], check=True)
    os.environ["SANTA_REF_FRAMES"] = fdir
    sys.path.insert(0, HERE)
    import measure as ME  # noqa: E402  (reads SANTA_REF_FRAMES at import)
    ref = json.load(open(os.path.join(HERE, "motion_ref.json")))["cam"]
    spans = {n: (a, b) for n, a, b in ME.SHOTS}
    print(f"{'shot':15} {'reference at end':>30} {'ours at end':>30}   largest gap: zoom, roll, drift")
    for n in shots:
        a, b = spans[n]
        ours = ME.track_shot(n, a, b)
        r, o = ref[n][str(b)], ours[str(b)]
        gz = max(abs(ref[n][str(f)][0] - ours[str(f)][0]) for f in range(a, b + 1))
        gr = max(abs(ref[n][str(f)][1] - ours[str(f)][1]) for f in range(a, b + 1))
        gd = max(((ref[n][str(f)][2] - ours[str(f)][2]) ** 2 + (ref[n][str(f)][3] - ours[str(f)][3]) ** 2) ** 0.5
                 for f in range(a, b + 1))
        fmt = lambda c: f"{c[0]:.3f} {c[1]:+6.2f} ({c[2]:+.3f},{c[3]:+.3f})"  # noqa: E731
        print(f"{n:15} {fmt(r):>30} {fmt(o):>30}   {gz:.3f}, {gr:.2f} deg, {gd:.3f} of the frame")


if __name__ == "__main__":
    main()
