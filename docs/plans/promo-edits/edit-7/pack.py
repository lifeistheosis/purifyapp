"""Promo edit 7: the intro as a pack to open in a video editor.

His word, 2026-12-07: "allow me to open it on the editor".

  python3 docs/plans/promo-edits/edit-7/pack.py

Reads the film with the news voices alone (.promo/edit-7/out/send, written by edit.py --join) and the sound's parts
(.promo/edit-7/out/sound, written by edit.py --sound), and writes
.promo/edit-7/out/send/purify-2.0-trailer-intro-editor-pack.zip:

  Film (news voices only).mp4      the picture, the voices in it (his word: "Leave the Vox in")
  Tracks/1 ... 8 ....wav           the music and each sound effect as a track of the film's whole length, the sound
                                   already at its places and its level, so every file goes at the very start of the
                                   timeline and all of it is in step. WAV, because an MP3 or an AAC starts late.
  Timeline.png                     a picture of how it sits in an editor, drawn from the files themselves
  READ ME.txt                      how to open it and when each sound falls, in plain words

The picture is the design kit's (docs/brand/design-kit.md): dark ground, DM Sans, 1080 wide, one ink. Each track is
named beside its strip, so nothing is told by colour.
"""
import json
import os
import subprocess
import wave
import zipfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-7")
OUT = os.path.join(WORK, "out")
SOUND = os.path.join(OUT, "sound")
FILM = os.path.join(OUT, "send", "purify-2.0-trailer-intro-voices-only.mp4")
MASTER = os.path.join(OUT, "edit-7-intro.mp4")
NAME = "Purify 2.0 trailer intro - editor pack"
GROUND, CARD, LINE = (16, 16, 19), (29, 29, 32), (40, 40, 44)      # the kit's ground and card, and a hairline one shade off
INK, INK2, INK3 = (255, 255, 255), (196, 196, 197), (148, 148, 150)
WIDE, PAD = 1080, 48

# The tracks, in the order of the board's desk: (file in the pack, the part it is made from, cue key or None).
TRACKS = [
    ("1 Background music", "music.wav", None),
    ("2 Typing on the monitor", "track-keys-monitor.wav", "keys-monitor"),
    ("3 Monitor changing story", "track-tear.wav", "tear"),
    ("4 Typing in the search bar", "track-keys-search.wav", "keys-search"),
    ("5 Pointer on the highlights", "track-click.wav", "click"),
    ("6 Build under the fast pages", "track-rise.wav", "rise"),
    ("7 Title interference", "track-interference.wav", "interference"),
    ("8 Flash before the credit", "track-burst.wav", "burst"),
]


def font(weight, size):
    return ImageFont.truetype(os.path.join(WORK, "assets", "DMSans-%d.ttf" % weight), size)


def samples(path):
    w = wave.open(path)
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels())[:, 0].astype(np.float32) / 32768
    return x, w.getframerate()


def clock(sec, tenths=True):
    return "%d:%04.1f" % (int(sec) // 60, sec % 60) if tenths else "%d:%02d" % (int(sec) // 60, int(sec) % 60)


def sounding(x, rate):
    """Where a track is not silent: its first and last second."""
    on = np.flatnonzero(np.abs(x) > 1e-4)
    return (on[0] / rate, on[-1] / rate) if len(on) else (0.0, 0.0)


def whens(cues, length):
    """One line for each track saying when it falls, read from the files and the cue sheet."""
    by = {c["key"]: c for c in cues["effects"]}
    out = {}
    for name, part, key in TRACKS:
        x, rate = samples(os.path.join(SOUND, part))
        a, b = sounding(x, rate)
        if key is None:
            out[name] = "%s to %s" % (clock(a), clock(b))
        elif len(by[key]["at"]) == 1 and by[key]["seconds"] < 0.2:
            out[name] = "at %s, one frame" % clock(by[key]["at"][0][0])
        elif len(by[key]["at"]) == 1:
            out[name] = "%s to %s" % (clock(a), clock(b))
        elif len(by[key]["at"]) <= 6:
            out[name] = "%d times: %s" % (len(by[key]["at"]), ", ".join(clock(t) for t, _ in by[key]["at"]))
        else:
            out[name] = "%d keys, %s to %s" % (len(by[key]["at"]), clock(by[key]["at"][0][0]), clock(by[key]["at"][-1][0]))
    return out


def envelope(x, rate, length, width):
    """The greatest height of the sound in each column of the strip, against the track's own greatest."""
    edges = np.linspace(0, length * rate, width + 1).astype(int)
    env = np.array([float(np.abs(x[a:b]).max()) if b > a and a < len(x) else 0.0 for a, b in zip(edges[:-1], edges[1:])])
    peak = env.max() or 1.0
    env = env / peak
    wide = env.copy()                         # a sound of one frame is under a column wide: give every mark three
    wide[1:] = np.maximum(wide[1:], env[:-1])
    wide[:-1] = np.maximum(wide[:-1], env[1:])
    return wide


def still(sec, size):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.2f" % sec, "-i", MASTER, "-frames:v", "1", "-vf",
                          "crop=1920:864:0:108,scale=%d:%d:flags=lanczos" % size, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return Image.frombytes("RGB", size, raw)


def picture(path, when, length):
    f_title, f_sub, f_name, f_when, f_tick, f_foot = font(600, 54), font(400, 31), font(600, 36), font(400, 29), font(400, 26), font(400, 31)
    plot = WIDE - 2 * PAD
    x_of = lambda sec: PAD + sec / length * plot
    strip_h, row_h = 60, 170
    film_h = round(plot / 10 * 864 / 1920)
    top = 70 + 66 + 46 + 44
    rows_y = top + 48 + 52 + film_h + 12 + 34 + 52
    total = rows_y + row_h * len(TRACKS) + 14 + 156 + 56
    im = Image.new("RGB", (WIDE, total), GROUND)
    d = ImageDraw.Draw(im)
    d.text((PAD, 70), "How it sits in your editor", font=f_title, fill=INK)
    d.text((PAD, 70 + 72), "Every file starts at 0:00. Nothing is moved.", font=f_sub, fill=INK3)
    tens = [round(x_of(sec)) for sec in range(10, int(length) + 1, 10)]

    def strip(y0, h):
        """A track's strip, with a hairline at each ten seconds inside it."""
        d.rounded_rectangle((PAD, y0, PAD + plot, y0 + h), radius=6, fill=CARD)
        for x in tens:
            d.line((x, y0, x, y0 + h), fill=LINE, width=1)

    # the seconds
    y = top
    for sec in range(0, int(length) + 1, 10):
        x = round(x_of(sec))
        label = clock(sec, tenths=False)
        w = d.textlength(label, font=f_tick)
        d.text((min(max(PAD, x - w / 2), WIDE - PAD - w), y), label, font=f_tick, fill=INK3)
    # the film: ten of its pictures, and its voices under them
    y += 48
    d.text((PAD, y), "Film (news voices only)", font=f_name, fill=INK)
    y += 52
    for i in range(10):
        a, b = round(PAD + plot * i / 10), round(PAD + plot * (i + 1) / 10)
        im.paste(still((i + 0.5) * length / 10, (b - a - 2, film_h)), (a + 1, y))
    y += film_h + 12
    vox, rate = samples(os.path.join(SOUND, "voices.wav"))
    env = envelope(vox, rate, length, plot)
    strip(y, 34)
    for i, v in enumerate(env):
        if v > 0.02:
            h = max(2, round(v * 26))
            d.line((PAD + i, y + 17 - h // 2, PAD + i, y + 17 + (h - h // 2)), fill=INK2, width=1)
    w = d.textlength("the news voices, inside the film", font=f_tick)
    d.text((WIDE - PAD - w, y + 34 + 6), "the news voices, inside the film", font=f_tick, fill=INK3)
    # the eight tracks
    y = rows_y
    for name, part, key in TRACKS:
        x, rate = samples(os.path.join(SOUND, part))
        env = envelope(x, rate, length, plot)
        d.text((PAD, y), name, font=f_name, fill=INK)
        d.text((PAD, y + 46), when[name], font=f_when, fill=INK3)
        sy = y + 90
        strip(sy, strip_h)
        for i, v in enumerate(env):
            if v > 0.02:
                h = max(3, round(v * (strip_h - 12)))
                d.line((PAD + i, sy + strip_h // 2 - h // 2, PAD + i, sy + strip_h // 2 + (h - h // 2)), fill=INK, width=1)
        y += row_h
    # what to do with it
    y += 14
    d.rounded_rectangle((PAD, y, WIDE - PAD, y + 156), radius=18, fill=CARD)
    d.text((PAD + 28, y + 26), "To change a sound, mute its track and put", font=f_foot, fill=INK2)
    d.text((PAD + 28, y + 26 + 40), "your own where its marks are.", font=f_foot, fill=INK2)
    d.text((PAD + 28, y + 26 + 86), "Each strip shows when its sound falls, not how loud.", font=f_tick, fill=INK3)
    im.save(path)
    return im.size


def readme(when, length):
    lines = [
        "PURIFY 2.0 TRAILER, THE INTRO: FOR YOUR EDITOR",
        "",
        "WHAT IS HERE",
        "  Film (news voices only).mp4     the picture, with the news voices in it",
        "  Tracks                          8 sound files: the music, and one for each sound effect",
        "  Timeline.png                    a picture of how it sits in an editor",
        "",
        "HOW TO OPEN IT",
        "  1. Start a new project: 1920 x 1080, 30 frames a second.",
        "  2. Put the film at the very start of the timeline.",
        "  3. Add each file from Tracks on its own audio track, each one starting at the very start too (0:00).",
        "     Do not move them. Every sound is already in its place inside its file.",
        "  4. Press play. You hear the whole mix.",
        "",
        "HOW TO CHANGE A SOUND",
        "  Mute or delete its track, and put your own sound where its marks were.",
        "  Keeping the muted track on the timeline helps: its marks show where the sound goes.",
        "",
        "WHEN EACH SOUND FALLS",
    ]
    for name, _, _ in TRACKS:
        lines.append("  %-30s %s" % (name, when[name]))
    lines += [
        "",
        "GOOD TO KNOW",
        "  The news voices are inside the film, and they stay.",
        "  The film is %s long. Every track is exactly as long, so they all start and end together." % clock(length),
        "  The tracks are WAV, 48 kHz, and start exactly with the picture.",
        "  These sounds are stand-ins made in code. They are there to be replaced.",
        "",
    ]
    return "\r\n".join(lines)


def main():
    cues = json.load(open(os.path.join(SOUND, "cues.json")))
    length = cues["length"]
    when = whens(cues, length)
    build = os.path.join(OUT, "pack")
    os.makedirs(build, exist_ok=True)
    pic = os.path.join(build, "Timeline.png")
    print("picture", picture(pic, when, length))
    text = os.path.join(build, "READ ME.txt")
    open(text, "w", encoding="utf8", newline="").write(readme(when, length))
    out = os.path.join(OUT, "send", "purify-2.0-trailer-intro-editor-pack.zip")
    with zipfile.ZipFile(out, "w") as z:
        z.write(FILM, NAME + "/Film (news voices only).mp4", compress_type=zipfile.ZIP_STORED)
        for name, part, _ in TRACKS:
            z.write(os.path.join(SOUND, part), NAME + "/Tracks/" + name + ".wav", compress_type=zipfile.ZIP_DEFLATED)
        z.write(pic, NAME + "/Timeline.png", compress_type=zipfile.ZIP_STORED)
        z.write(text, NAME + "/READ ME.txt", compress_type=zipfile.ZIP_DEFLATED)
    print(out, "%.1f MB" % (os.path.getsize(out) / 1e6))
    for name in when:
        print("  %-30s %s" % (name, when[name]))


if __name__ == "__main__":
    main()
