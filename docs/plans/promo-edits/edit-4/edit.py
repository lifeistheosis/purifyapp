"""Promo edit 4, "Ticking": reference A's hypercar edit, copied in full for Purify.

His word, 2026-12-01: "I actually wanted 2 different edits one each with the audio provided", "clips from web
and public domain rule isn't needed", and on the footage: "You find clips yourself". Reference A is TRIMZ's
Regera edit to "Ticking" by TIN, sped up and bass boosted (tiktok.com/@tr1mzedits_/video/7714062244555787553).
Its sound and its shape are kept: one hero filmed from every side, a held opening with punch-ins, a metronomic
first half, the drop at 14.1 s, a name stamped across the hero one beat later, quick cuts, a closing shot.
The hero is the Solovetsky Monastery in winter, in the monastery's own clips (clips.json); where reference A
goes black for its last three seconds, ours shows Purify's Morning prayers and the address.

Every beat carries a cut or a hard punch-in (his rule of 2026-11-25). A punch-in is a cut to a closer crop of the
same shot, never an animated zoom; nothing eases, settles or springs (CLAUDE.md, "No bounce").

  python3 docs/plans/promo-edits/edit-4/edit.py            # render the master
  python3 docs/plans/promo-edits/edit-4/edit.py --frames   # check frames only
"""
import json
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-4")
CLIPS = os.path.join(ROOT, ".promo", "clips")
UI = os.path.join(WORK, "ui")
OUT = os.path.join(WORK, "out")
FONT_PATH = os.path.join(ROOT, ".promo", "edit-5", "assets", "DMSans-var.ttf")
AUDIO = os.path.join(WORK, "refA.mp4")  # the reference itself: its sound is the edit's sound
W, H, FPS = 1080, 1920, 30
DUR = 29.28

# The song's grid, measured (RECORD.md): 81.1 bpm, a beat every 0.7395 s from 0.06 s; the bass drops on beat 19.
def B(k):
    return round(0.06 + 0.7395 * k, 3)


HALF = 0.37
STEP = 1.15  # a punch-in: the same shot, cut 15% closer

# (start, clip, seconds into the clip, [(time of a punch-in, scale)], focus x, focus y, base scale, note)
SHOTS = [
    (0.00, "bells-before-vigil", 0.4, [(B(1), 1.10), (B(2), 1.21), (B(3), 1.33)], 0.55, 0.33, 1.0, "held opening"),
    (B(4), "gates", 0.9, [(B(5), STEP)], 0.50, 0.45, 1.0, "wide"),
    (B(6), "russian-winter", 0.2, [(B(7), STEP)], 0.50, 0.55, 1.0, "motion"),
    (B(8), "bells-count", 0.3, [(B(9), STEP)], 0.40, 0.40, 1.0, "macro"),
    (B(10), "monks-from-service", 0.6, [(B(11), STEP)], 0.50, 0.50, 1.0, "motion"),
    (B(12), "fire-from-altar", 0.9, [(B(13), STEP)], 0.50, 0.50, 1.0, "macro"),
    (B(14), "monks-service", 0.8, [(B(15), STEP)], 0.50, 0.45, 1.0, "wide"),
    (B(16), "censer-bells-2", 1.4, [(B(17), STEP)], 0.50, 0.60, 1.0, "macro"),
    (B(18), "fire-from-altar", 5.6, [], 0.5, 0.5, 1.0, "the lantern"),
    (B(18) + HALF, "fire-from-altar", 9.6, [], 0.5, 0.5, 1.0, "the dark church"),
    (B(19), "procession", 3.0, [], 0.5, 0.5, 1.0, "the drop"),
    (14.48, "monks-where-going", 1.0, [], 0.5, 0.5, 1.0, "kick"),
    (B(20), "winter-beauty", 4.4, [], 0.5, 0.5, 1.0, "the name"),
    (B(21), "bells-count", 6.2, [], 0.5, 0.5, 1.0, ""),
    (B(22), "gates", 4.7, [], 0.5, 0.5, 1.0, ""),
    (B(23), "monks-service", 6.6, [], 0.5, 0.5, 1.0, ""),
    (B(24), "censer-bells", 1.8, [], 0.5, 0.5, 1.0, "the censer, close"),
    (18.12, "candles-in-hands", 8.3, [], 0.5, 0.5, 1.0, "kick"),
    (B(25), "lights-count", 8.6, [], 0.5, 0.5, 1.0, "the prostration"),
    (B(26), "vigil-meeting", 7.2, [], 0.5, 0.5, 1.0, ""),
    (19.77, "evening-service", 1.0, [], 0.5, 0.5, 1.0, "kick"),
    (B(27), "vigil-meeting", 12.0, [], 0.5, 0.5, 1.0, "the chandelier"),
    (20.49, "censer-bells-2", 8.5, [], 0.5, 0.5, 1.0, "kick"),
    (B(28), "cross-procession", 3.5, [], 0.5, 0.5, 1.0, ""),
    (B(29), "montage", 11.2, [], 0.5, 0.5, 1.0, ""),
    (B(30), "montage", 20.6, [], 0.5, 0.5, 1.0, "the blessing of the waters"),
    (B(31), "domes-crosses", 6.0, [], 0.5, 0.0, 1.4, "its caption cropped away"),
    (23.38, "monks-from-service", 4.3, [], 0.5, 0.5, 1.0, "kick"),
    (B(32), "lights-count", 1.3, [], 0.5, 0.5, 1.0, "the reading"),
    (B(33), "russian-winter", 2.0, [], 0.5, 0.5, 1.0, ""),
    (B(34), "candles-count", 8.9, [], 0.5, 0.5, 1.0, ""),
    (B(35), "monk-candles-praying", 9.0, [], 0.5, 0.5, 1.0, "the close"),
    (B(36), "@ui:morning-top-clean", 0.0, [], 0.5, 0.5, 1.0, "Purify: Morning prayers"),
    (B(37), "@ui:after-begin-1800", 0.0, [], 0.5, 0.5, 1.0, "Purify: after Begin"),
    (B(38), "@end", 0.0, [], 0.5, 0.5, 1.0, "the address"),
]
URL_AT = B(39)
STAMP = (B(20), B(21))
NEAR_BLACK = (16, 16, 19)  # the app's own near-black, #101013


def font(size, weight):
    f = ImageFont.truetype(FONT_PATH, size)
    f.set_variation_by_axes([min(40, max(9, size / 2)), weight])
    return f


# ------------------------------------------------------------------ pictures
def cover_crop(src, scale, fx, fy):
    """Fill 1080x1920 from a frame: fit to cover, then cut `scale` closer around the focus point."""
    h, w = src.shape[:2]
    base = max(W / w, H / h) * scale
    cw, ch = W / base, H / base
    x0 = min(max(fx * w - cw / 2, 0), w - cw)
    y0 = min(max(fy * h - ch / 2, 0), h - ch)
    m = np.float32([[base, 0, -x0 * base], [0, base, -y0 * base]])
    return cv2.warpAffine(src, m, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)


def grade(img, rng):
    """One light grade for every clip, so the cut reads as one film: a touch of contrast, a little less colour,
    a soft unsharp mask after the upscale, and fine grain."""
    x = img.astype(np.float32) / 255
    blur = cv2.GaussianBlur(x, (0, 0), 1.4)
    x = np.clip(x + 0.45 * (x - blur), 0, 1)
    lum = x @ np.float32([0.2126, 0.7152, 0.0722])
    x = lum[..., None] + (x - lum[..., None]) * 0.9
    x = (x - 0.5) * 1.06 + 0.5
    x = x + rng.normal(0, 0.012, (H, W, 1)).astype(np.float32)
    return (np.clip(x, 0, 1) * 255).astype(np.uint8)


def frames_of(clip, start, n):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{start:.3f}", "-i", os.path.join(CLIPS, clip + ".mp4"),
                          "-frames:v", str(n), "-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True).stdout
    w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                    "stream=width,height", "-of", "csv=p=0", os.path.join(CLIPS, clip + ".mp4")],
                                   capture_output=True, text=True).stdout.strip().split(","))
    arr = np.frombuffer(raw, np.uint8)
    got = len(arr) // (w * h * 3)
    if got < n:
        raise SystemExit(f"{clip}: asked for {n} frames from {start:.2f}s, got {got}")
    return arr[: n * w * h * 3].reshape(n, h, w, 3)


# ------------------------------------------------------------------ type
class Type:
    def __init__(self):
        self.stamp_f = font(300, 950)
        while self.stamp_f.getlength("PURIFY") > 960:
            self.stamp_f = font(self.stamp_f.size - 6, 950)
        self.url_f = font(44, 500)
        mark = Image.open(os.path.join(ROOT, "public", "purify-cross-mark.png")).convert("RGBA")
        self.mark = mark.resize((int(mark.width * 150 / mark.height), 150), Image.LANCZOS)

    def stamp(self, img):
        """Reference A's stamp, with Purify's name in it: on the frame at once and off at once, no scale."""
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        tw = self.stamp_f.getlength("PURIFY")
        ImageDraw.Draw(lay).text(((W - tw) / 2, 560), "PURIFY", font=self.stamp_f, fill=(255, 255, 255, 214),
                                 stroke_width=7, stroke_fill=(0, 0, 0, 170))
        base = Image.fromarray(img).convert("RGBA")
        base.alpha_composite(lay)
        return np.asarray(base.convert("RGB"))

    def end(self, t):
        img = Image.new("RGB", (W, H), NEAR_BLACK)
        img.paste(self.mark, ((W - self.mark.width) // 2, 760), self.mark)
        if t >= URL_AT:
            tw = self.url_f.getlength("purifyapp.net")
            ImageDraw.Draw(img).text(((W - tw) / 2, 970), "purifyapp.net", font=self.url_f, fill=(232, 232, 232))
        return np.asarray(img)


def ui_frames(name, n):
    """A real screen of the live site, moved up at one steady speed (about 60 px a second) so it lives."""
    im = np.asarray(Image.open(os.path.join(UI, name + ".png")).convert("RGB"))
    pad = np.concatenate([im, np.full((80, W, 3), im[-1].mean(axis=0), np.uint8)], axis=0)
    return [pad[int(round(i * 2)): int(round(i * 2)) + H] for i in range(n)]


# ------------------------------------------------------------------ the cut
def render(check=False):
    os.makedirs(OUT, exist_ok=True)
    ty = Type()
    rng = np.random.default_rng(4)
    total = int(round(DUR * FPS))
    starts = [int(round(s[0] * FPS)) for s in SHOTS] + [total]
    checks = {int(round(t * FPS)) for t in (1.0, 3.9, 14.3, 15.0, 22.5, 27.0, 28.5, 29.1)}
    enc = None
    if not check:
        master = os.path.join(OUT, "edit-4-ticking.mp4")
        enc = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r",
             str(FPS), "-i", "-", "-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow",
             "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "320k", "-t", f"{DUR}", "-movflags",
             "+faststart", master], stdin=subprocess.PIPE)
    log = []
    for si, (t0, clip, src_in, steps, fx, fy, base, note) in enumerate(SHOTS):
        f0, f1 = starts[si], starts[si + 1]
        n = f1 - f0
        log.append(f"{t0:6.2f}  {n / FPS:4.2f}s  {clip}@{src_in}  {note}")
        if check and not any(f0 <= c < f1 for c in checks):
            continue
        if clip == "@end":
            seq = [ty.end((f0 + i) / FPS) for i in range(n)]
        elif clip.startswith("@ui:"):
            seq = [grade(fr, rng) for fr in ui_frames(clip[4:], n)]
        else:
            raw = frames_of(clip, src_in, n)
            seq = []
            for i in range(n):
                t = (f0 + i) / FPS
                scale = base
                for (ts, sc) in steps:
                    if t >= ts - 1e-6:
                        scale = base * sc
                seq.append(grade(cover_crop(raw[i], scale, fx, fy), rng))
        for i, fr in enumerate(seq):
            t = (f0 + i) / FPS
            if STAMP[0] - 1e-6 <= t < STAMP[1] - 1e-6:
                fr = ty.stamp(fr)
            if check:
                if f0 + i in checks:
                    Image.fromarray(fr).save(os.path.join(OUT, f"check-{t:05.2f}.png"))
            else:
                enc.stdin.write(np.ascontiguousarray(fr).tobytes())
    with open(os.path.join(OUT, "cut-list.txt"), "w") as fh:
        fh.write("\n".join(log) + "\n")
    if enc:
        enc.stdin.close()
        enc.wait()
        print(os.path.join(OUT, "edit-4-ticking.mp4"))
    else:
        print("check frames in", OUT)


if __name__ == "__main__":
    with open(os.path.join(HERE, "clips.json")) as fh:
        json.load(fh)  # the sources must be recorded before anything renders
    render(check="--frames" in sys.argv)
