"""Promo edit 5, "August": reference D's translated-lyrics edit, copied in full for Purify.

His word, 2026-12-01: "I actually wanted 2 different edits one each with the audio provided", and "clips from
web and public domain rule isn't needed". Reference D is kiddie!'s edit of "August" by Intelligency
(tiktok.com/@bykiddie/video/7712530565769088287). Its sound, its build of each line word by word, its flips on
the beat and its marquee are kept; its record and cover become a record with Purify's name and a real gold
chandelier filmed from below at the Solovetsky Monastery (tiktok.com/@solovki_mon/video/7065228974607109378).

Every time below was measured from the reference's own frames (docs/plans/promo-edits/edit-5/RECORD.md).
Nothing moves except at one steady speed: the discs turn, the marquee runs, a word fades in over four frames.

  python3 docs/plans/promo-edits/edit-5/edit.py            # render the master
  python3 docs/plans/promo-edits/edit-5/edit.py --frames   # write five check frames only
"""
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-5")
CLIPS = os.path.join(ROOT, ".promo", "clips")
OUT = os.path.join(WORK, "out")
W, H, FPS = 1080, 1920, 30
AUDIO = os.path.join(WORK, "refD.mp4")  # the reference itself: its sound is the edit's sound
DUR = 34.667

INK, PAPER = (0, 0, 0), (255, 255, 255)

# The line as the reference shows it after each moment (its own English, word by word; "learn"/"learned" and
# "a"/"about" are its syllable steps). Times are the frame each step first shows, less two frames of fade.
STEPS = [
    (2.10, 0, "From the"), (2.33, 0, "From the plastic"), (3.10, 0, "From the plastic cliffs"),
    (4.63, 1, "I"), (4.86, 1, "I learn"), (5.33, 1, "I learned"), (6.46, 1, "I learned a"),
    (6.80, 1, "I learned about"), (7.00, 1, "I learned about life"),
    (7.76, 2, "(Ooh"), (8.20, 2, "(Ooh-ooh"), (8.70, 2, "(Ooh-ooh-ooh)"),
    (9.55, 3, "I"), (9.86, 3, "I poured"), (10.13, 3, "I poured the"), (10.36, 3, "I poured the sea"),
    (10.60, 3, "I poured the sea into"), (10.83, 3, "I poured the sea into a"),
    (11.00, 3, "I poured the sea into a bathtub"),
    (12.30, 4, "And"), (12.56, 4, "And I"), (13.00, 4, "And I learned"), (14.16, 4, "And I learned a"),
    (14.40, 4, "And I learned about"), (14.63, 4, "And I learned about love"),
]
GREY_AT, GONE_AT = 16.47, 16.60  # the last line greys, then leaves, as in the reference
# The flips: the reference's own cut frames, one on each beat; the first goes to black.
FLIPS = [16.93, 17.47, 17.90, 18.37, 18.83, 19.33, 19.83, 20.27, 20.80, 21.23, 21.70, 22.17, 22.67, 23.13,
         23.67, 24.13, 24.63, 25.07, 25.57, 26.07, 26.53, 27.03, 27.50, 27.97, 28.47, 28.97, 29.40, 29.87,
         30.37, 30.83, 31.33, 31.77]
DISCS_OFF = 32.90  # the reference empties its stage here; ours carries the address instead of a blank page

FADE = 4 / FPS
SPIN = 72.0  # degrees a second, one steady speed
MARQUEE_SPEED = 46.0  # pixels a second

FONT_PATH = os.path.join(WORK, "assets", "DMSans-var.ttf")


def font(size, weight):
    f = ImageFont.truetype(FONT_PATH, size)
    f.set_variation_by_axes([min(40, max(9, size / 2)), weight])
    return f


# ------------------------------------------------------------------ assets
def make_font():
    if os.path.exists(FONT_PATH):
        return
    from fontTools.ttLib import TTFont

    os.makedirs(os.path.dirname(FONT_PATH), exist_ok=True)
    f = TTFont(os.path.join(ROOT, "public", "invest", "fonts", "dm-sans-latin.woff2"))
    f.flavor = None
    f.save(FONT_PATH)


def chandelier_disc(r):
    """The chandelier, filmed from below, cut to a disc. Its ceiling goes to a neutral grey (no sepia cast);
    the gold keeps its own colour. Nothing in it is redrawn."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "12.80", "-i", os.path.join(CLIPS, "vigil-meeting.mp4"),
                          "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(1280, 720, 3).astype(np.float32) / 255
    cx, cy, rr = 356, 600, 340
    g = cv2.cvtColor((a * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    d = cv2.dilate(np.abs(g - cv2.GaussianBlur(g, (0, 0), 14)), np.ones((5, 5), np.uint8))
    m = np.clip((cv2.GaussianBlur(d, (0, 0), 2.0) - 0.035) / 0.05, 0, 1)
    yy, xx = np.mgrid[0:1280, 0:720]
    m = np.maximum(m, np.clip((95 - np.hypot(xx - cx, yy - cy)) / 15, 0, 1))
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    grey = (0.62 + (lum - np.median(lum[m < 0.05])) * 0.9)[..., None].repeat(3, 2)
    # dark recesses keep their depth but lose their brown: desaturate what is both masked and dim
    dim = np.clip((0.42 - lum) / 0.2, 0, 1)[..., None]
    col = a * 1.08 * (1 - dim) + lum[..., None].repeat(3, 2) * dim
    out = np.clip(m[..., None] * col + (1 - m[..., None]) * grey, 0, 1)
    pad = np.full((2 * rr, 2 * rr, 3), np.median(out[m < 0.05], axis=0), np.float32)
    x0, y0 = cx - rr, cy - rr
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(720, cx + rr), min(1280, cy + rr)
    pad[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = out[sy0:sy1, sx0:sx1]
    im = Image.fromarray((pad * 255).astype(np.uint8)).convert("RGBA").resize((2 * r, 2 * r), Image.LANCZOS)
    mask = Image.new("L", (2 * r * 4, 2 * r * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 8 * r - 1, 8 * r - 1), fill=255)
    im.putalpha(mask.resize((2 * r, 2 * r), Image.LANCZOS))
    return im


def arc_text(img, text, cx, cy, radius, fnt, fill, start_deg):
    """Letters set round a circle, reading clockwise, as the reference's handle is set on its record."""
    ang = math.radians(start_deg)
    for ch in text:
        w = fnt.getlength(ch)
        a_mid = ang + (w / 2) / radius
        tile = Image.new("RGBA", (int(w) + 40, fnt.size * 2), (0, 0, 0, 0))
        ImageDraw.Draw(tile).text((20, fnt.size * 0.4), ch, font=fnt, fill=fill)
        tile = tile.rotate(-math.degrees(a_mid) - 90, resample=Image.BICUBIC, expand=True)  # letters' tops outward
        x = cx + radius * math.cos(a_mid) - tile.width / 2
        y = cy + radius * math.sin(a_mid) - tile.height / 2
        img.alpha_composite(tile, (int(round(x)), int(round(y))))
        ang += w / radius


def record_disc(r):
    s = 4  # draw large, then reduce, for clean edges
    R = r * s
    im = Image.new("RGBA", (2 * R, 2 * R), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    dr.ellipse((0, 0, 2 * R - 1, 2 * R - 1), fill=(14, 14, 14, 255))
    for k, rad in enumerate(np.arange(0.36 * R, 0.97 * R, 3.2 * s)):
        tone = 24 + (k * 7) % 9
        dr.ellipse((R - rad, R - rad, R + rad, R + rad), outline=(tone, tone, tone, 255), width=s)
    lab = 0.34 * R
    dr.ellipse((R - lab, R - lab, R + lab, R + lab), fill=(250, 250, 250, 255))
    hole = 0.035 * R
    dr.ellipse((R - hole, R - hole, R + hole, R + hole), fill=(14, 14, 14, 255))
    arc_text(im, "@PURIFY.APP", R, R, 0.64 * R, font(int(0.2 * R), 800), (150, 150, 150, 255), 200)
    return im.resize((2 * r, 2 * r), Image.LANCZOS)


def black_mark(height):
    m = Image.open(os.path.join(ROOT, "public", "purify-cross-mark.png")).convert("RGBA")
    a = m.split()[3]
    k = Image.new("RGBA", m.size, INK + (0,))
    k.putalpha(a)
    return k.resize((int(m.width * height / m.height), height), Image.LANCZOS)


# ------------------------------------------------------------------ the frame
class Stage:
    def __init__(self):
        make_font()
        self.r = 230
        self.record = record_disc(self.r)
        self.chand = chandelier_disc(self.r)
        self.lyric = font(66, 500)
        self.marquee_f = font(36, 400)
        self.url_f = font(40, 500)
        self.mark = black_mark(120)
        unit = "made by purify     "
        self.unit_w = self.marquee_f.getlength(unit)
        reps = int(W * 2 / self.unit_w) + 3
        self.marquee_text = unit * reps

    def marquee(self, img, t, colour):
        off = (t * MARQUEE_SPEED) % self.unit_w
        row = Image.new("RGBA", (W, 60), (0, 0, 0, 0))
        ImageDraw.Draw(row).text((-off, 6), self.marquee_text, font=self.marquee_f, fill=colour)
        img.alpha_composite(row, (0, 272))
        img.alpha_composite(row.rotate(180), (0, 1430))  # the second row upside down, as in the reference

    def discs(self, img, t, cy):
        ang = -t * SPIN
        rec = self.record.rotate(ang, resample=Image.BICUBIC)
        cha = self.chand.rotate(ang, resample=Image.BICUBIC)
        img.alpha_composite(rec, (395 - self.r, cy - self.r))
        img.alpha_composite(cha, (685 - self.r, cy - self.r))

    def words(self, img, t):
        if t >= GONE_AT:
            return
        shown, prev, start = None, "", None
        for k, (ts, line, text) in enumerate(STEPS):
            if ts <= t:
                same_line_prev = STEPS[k - 1][2] if k > 0 and STEPS[k - 1][1] == line else ""
                shown, prev, start = text, same_line_prev, ts
        if shown is None:
            return
        grey = t >= GREY_AT
        a_new = min(1.0, (t - start) / FADE)
        self.draw_line(img, prev, shown, a_new, grey)

    def draw_line(self, img, prev, text, a_new, grey):
        x0, y0, maxw, lh = 150, 1032, 800, 84
        words, lines, cur = text.split(" "), [], ""
        for wd in words:
            trial = (cur + " " + wd).strip()
            if self.lyric.getlength(trial) > maxw and cur:
                lines.append(cur)
                cur = wd
            else:
                cur = trial
        lines.append(cur)
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dr = ImageDraw.Draw(layer)
        n_old = len(prev)
        col = (190, 190, 190) if grey else INK
        drawn = 0
        for i, ln in enumerate(lines):
            x = x0
            for j, ch in enumerate(ln):
                alpha = 255 if drawn < n_old else int(255 * a_new)
                dr.text((x, y0 + i * lh), ch, font=self.lyric, fill=col + (alpha,))
                x += self.lyric.getlength(ch)
                drawn += 1
            drawn += 1  # the space a wrap took
        img.alpha_composite(layer)

    def end_field(self, img, t):
        a = int(255 * min(1.0, (t - DISCS_OFF) / FADE))
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        m = self.mark.copy()
        m.putalpha(Image.eval(m.split()[3], lambda v: v * a // 255))
        lay.alpha_composite(m, ((W - m.width) // 2, 760))
        tw = self.url_f.getlength("purifyapp.net")
        ImageDraw.Draw(lay).text(((W - tw) / 2, 930), "purifyapp.net", font=self.url_f, fill=INK + (int(a * 0.72),))
        img.alpha_composite(lay)

    def frame(self, t):
        n_flips = sum(1 for f in FLIPS if f <= t)
        dark = n_flips % 2 == 1
        bg, fg = (INK, PAPER) if dark else (PAPER, INK)
        img = Image.new("RGBA", (W, H), bg + (255,))
        self.marquee(img, t, fg + (255,))
        if t < FLIPS[0]:
            self.discs(img, t, 690)
            self.words(img, t)
        elif t < DISCS_OFF:
            self.discs(img, t, 880)
        else:
            self.end_field(img, t)
        return img.convert("RGB")


def main():
    os.makedirs(OUT, exist_ok=True)
    st = Stage()
    if "--frames" in sys.argv:
        for t in (1.0, 11.5, 15.0, 17.2, 17.6, 33.5):
            st.frame(t).save(os.path.join(OUT, f"check-{t:05.2f}.png"))
        print("check frames in", OUT)
        return
    n = int(round(DUR * FPS))
    master = os.path.join(OUT, "edit-5-august.mp4")
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", "-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "320k", "-t", f"{DUR}", "-movflags", "+faststart", master],
        stdin=subprocess.PIPE)
    for i in range(n):
        enc.stdin.write(st.frame(i / FPS).tobytes())
    enc.stdin.close()
    enc.wait()
    print(master)


if __name__ == "__main__":
    main()
