"""Promo edit 8, "Facing East": the film, frame by frame.

It stands on the reference one to one: the same shots at the same seconds, as near and as dark, with the same light, the
same breaks and the same words' place and size, and Orthodox pictures in them. The numbers are the reference's own frames,
twenty a second, 1 to 572.

  skull.py    1 to 162     Adam's skull in white paint, with the first three lines and the fourth's beginning
  treated.py  163 to 207   the drop: torn, burnt, drawn and printed frames; and the short torn runs between later shots
  shots.py    208 to 522   the shots
  ending.py   523 to 572   the name, one white breath, the skull as smoke, and the red that takes it
  words.py    the four lines, and how they come and go
  look.py, treat.py, cards.py   the tools: the measured light, the breaks, what is printed or stamped

  python3 -I edit.py still <frame> ...      single frames, into .promo/edit-8/out/stills/
  python3 -I edit.py sheet <file> <columns> <cell> <frame> ...      a few of them on one sheet
  python3 -I edit.py draw <part> <of>      the film's own frames, into .promo/edit-8/out/film/, those that are there left as they are
  python3 -I edit.py film                  those frames and sound.py's music, put together: the master, and the lighter copy he is sent
  python3 -I edit.py sound                 only the sound of both films laid in again, their pictures as they are

The film runs at sixty frames a second. Every cut, flash, torn frame and word stands on one of the reference's twenty, for
three of ours; what moves goes on in between, so that nothing steps.

The first design, which followed the reference in its spirit only, is kept in first/.
"""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True

import ending
import shots
import treated
from look import *
from skull import skull

STILLS, FRAMES = os.path.join(OUT, "stills"), os.path.join(OUT, "film")
FPS, THEIRS = 60, 573          # ours a second; how many frames the reference has
SOUND = os.path.join(OUT, "sound.wav")
MASTER, SENT = os.path.join(OUT, "edit-8-facing-east.mp4"), os.path.join(OUT, "send", "purify-facing-east.mp4")
CODED = {MASTER: "-crf 16 -tune grain -maxrate 30M -bufsize 60M", SENT: "-crf 17 -level 4.2 -refs 4 -x264-params aq-mode=3 -maxrate 16M -bufsize 32M"}


def drawn(f):
    n = int(f)
    if n <= 162:
        return skull(f)
    if n >= 523:
        return ending.end(f)
    if n <= 207 or n in treated.FRAMES:
        return treated.treated(f)
    return shots.picture(f)


def frame(f):
    """The film at a frame. f may stand between two of the reference's frames where a thing moves."""
    return their_ends(np.clip(drawn(f), 0, 1).astype(np.float32), f)


def held(n):
    """Whether the reference's frame n stands still for its whole twentieth of a second: a torn one, a flash, a black one."""
    return (163 <= n <= 207 or n in treated.FRAMES or 523 <= n <= 530 or n in shots.BLACK or n == 286) and n not in treated.FLOWS


def draw(part, of):
    """This part's share of the film's frames, without loss. A share is runs of six of the reference's frames."""
    os.makedirs(FRAMES, exist_ok=True)
    cv2.setNumThreads(1)          # the parts share the machine, one core each
    for n in range(1, THEIRS + 1):
        if n // 6 % of != part:
            continue
        for k in range(3):
            path = os.path.join(FRAMES, "%04d.png" % (3 * (n - 1) + k))
            if os.path.exists(path):
                continue
            if k and held(n):
                os.link(os.path.join(FRAMES, "%04d.png" % (3 * (n - 1))), path)
                continue
            x = (frame(n + k / 3 if k else n) * 255 + .5).astype(np.uint8)
            cv2.imwrite(path + ".part.png", x[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
            os.replace(path + ".part.png", path)


def joined(picture, how, path):
    """A film's file: a picture, the sound from its first instant, and nothing else. The coder's own noise (pns) is off: with it,
    and at 256k, two hits came out with a click."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", *picture, "-i", SOUND, "-map", "0:v", "-map", "1:a", *how, "-c:a", "aac", "-b:a", "320k", "-aac_pns", "0", "-cutoff", "18000", "-ar", "48000",
                    "-t", "%.3f" % (3 * THEIRS / FPS), "-movflags", "+faststart", path + ".part.mp4"], check=True)
    os.replace(path + ".part.mp4", path)


def film():
    """The frames and the music, one file: H.264 for a phone, its colours named."""
    here = len([p for p in os.listdir(FRAMES) if len(p) == 8])
    if here != 3 * THEIRS:
        sys.exit("%d of %d frames are drawn" % (here, 3 * THEIRS))
    for path, how in CODED.items():
        joined(["-r", str(FPS), "-i", os.path.join(FRAMES, "%04d.png")],
               ["-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", *how.split(), "-g", str(FPS),
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"], path)


if __name__ == "__main__":
    what, rest = sys.argv[1], sys.argv[2:]
    if what == "draw":
        draw(int(rest[0]), int(rest[1]))
    if what == "film":
        film()
    if what == "sound":
        for path in CODED:
            joined(["-i", path], ["-c:v", "copy"], path)
    if what == "still":
        for a in rest:
            save(frame(float(a)), os.path.join(STILLS, "%03d.jpg" % int(float(a))))
    if what == "sheet":
        out, cols, cell = rest[0], int(rest[1]), int(rest[2])
        fs = [int(a) for a in rest[3:]]
        w = Image.new("RGB", (cols * (cell + 6) - 6, -(-len(fs) // cols) * (cell + 6) - 6), (20, 21, 24))
        for i, f in enumerate(fs):
            p = os.path.join(STILLS, "%03d.jpg" % f)
            if not os.path.exists(p):
                save(frame(f), p)
            w.paste(Image.open(p).resize((cell, cell), Image.LANCZOS), (i % cols * (cell + 6), i // cols * (cell + 6)))
        w.save(out, quality=92)
