"""Promo edit 7: his music and his three sounds under the third cut.

His words, 2026-12-08, in order. With a file of his own ("Back on Trail", Elliot Holmes, from The Engine Room, 2025;
1:52): "add this as the background music". Then: "the rise at 0:32 isn't that good add a bass swish from a sfx
online". Then: "make the drop happen on the song (the drop sounds like the start of the original song mp3) at 20
seconds when the typing start and add a bass riser and a eerie drop".

  python3 docs/plans/promo-edits/edit-7/music.py --mix
      lays his music and the three sounds into the film's sound, with the news voices, his own key sounds and the
      other effects as they were, and writes .promo/edit-7/out/cut3m/sound: music.wav (his music as it sits in the
      film), a track for each of the three sounds, and mix.wav.

  python3 docs/plans/promo-edits/edit-7/music.py --send
      puts that mix on the copy for a phone. The picture is not coded again: its stream is carried over as it is.

  python3 docs/plans/promo-edits/edit-7/music.py --check
      measures the result: the picture's stream against the copy it came from, the sound against the mix, where each
      part of the music falls against the film's cuts, how loud each stretch is, the three sounds, his keys.

What was decided, and why (nothing here can be judged by ear, so each choice is measured and written down):

  THE BEAT. His music runs at 127.00 beats a minute and the film was cut on 125.26 (a beat of 0.479 s). Laid as it
  is, the cuts would slide off its beat. So it is played 1.39 in a hundred slower, as a record turned a little slower
  is (its pitch a quarter of a semitone lower, nothing added or bent), and its beat is then the film's. No frame is
  drawn again.

  HOW THE SONG IS BUILT. In runs of 32 beats, eight bars, and its chords go round once in a run: E, A, G, B, E, A,
  B, E (E minor), ending on a held E. A first run with its bright layer held back, which is how the file starts;
  three full runs; a run that is dark for seven of its eight bars, the highs taken out; two full runs; then the beat
  stops and the last chord dies away. A cut in the music is clean where the chords go on as they would have, on a
  bar line, and that is where each of these is.

  HOW IT IS LAID (the film's beats; 100 in all):
    0 to 42     the dark run, under LATEST REPORT and the news. It is seven bars long and the news is ten, so three
                of its bars (G, B, E) are heard first and then the whole run (A, G, B, E, A, B, E). It comes up from
                nothing with the picture's own fade from black.
    42          THE DROP, on the cut to the search field, where the typing starts: the song from the first beat of
                its own file, as he asked. Its first sound is half a beat in (the file opens on a rest), at 20.36 s;
                the first key is at 20.47 s. E follows E, as the song itself goes from one run to the next.
    74          the turn. The song's first run is 32 beats, so its bright layer comes in exactly here, by itself.
    85 to 88    the title's static. The music is cut dead on the static's first frame and is silent under it.
    88          the title: the song's last two bars, B then E.
    96          the cross: the beat stops and the held E dies under it. B, E, E: the song's own ending.
  Why the silence under the static and not one unbroken run: from the drop to the cross is 54 beats, thirteen and a
  half bars, so half a bar has to go somewhere. Under the static nothing is heard to be missing, and the title then
  arrives with the music instead of in the middle of it.

  HOW LOUD (dB down from the track's own level):
    under the news (to beat 42)             14
    from the drop through Google's page     8: the drop is the unfiltered song and six dB more of it
    the pages and their two voices (57-74)  11
    the turn to the static (74 to 85)       one steady rise from 11 to 8, with no step in it
    the title to the end                    8; with its bright layer it is the loudest the music is
  A first try had the song at 10 after the drop: it measured four LU under the news voices before it, which is not
  a drop, so it was raised. The voices and the keys are not touched.

  THE THREE SOUNDS, from the library his account is joined to (Epidemic Sound). Each was chosen by measure from
  several: most low sounds there are nearly all below 150 Hz, which a phone's speaker does not play.
    the bass swish  in place of the stand-in rise he did not like: a long, low cinematic swoosh from its Swooshes
                    (catalog id ab17e5bd-6c4a-41e0-b640-55890f1b6c71; its full title is in RECORD.md). Its loudest
                    stretch begins on the cut into the fast pages; gone a second before the turn.
    the bass riser  "Designed, Bass Dive, Bass Riser, Whoop 01" (bd65b37b-62f4-40a5-9bdd-f23be91f5d34): a bass note
                    that climbs from 44 to 180 Hz in two seconds. It runs under the five one-beat cuts and stops on
                    the cut to the search field. The file holds one level throughout; here it grows by 10 dB as it
                    climbs, so it does not sit on the first of the five words.
    the eerie drop  "Designed, Eerie, Dark, Mysterious, Suspense, Impact, Hit" (300a9cd6-8d69-403d-86e7-6d9a40d38a59):
                    three seconds of a thin, cold swell, a hit, and a low tail that falls away. The hit is laid on
                    the cut to the search field, so its swell rises with the riser and its tail lies under the first
                    keys. It is the one of the three a phone plays well.
  The library's terms: one download covers one sound in one film, and each new version given to him needs each
  sound's download asked for again.

  THE CEILING. The sum is held under the ceiling below, the mix's peak since the first cut, by turning the whole mix
  down for a few thousandths of a second where it would pass it. As the music is now silent under the title's
  static, which is what reaches that peak, it has nothing to do.
"""
import json
import os
import subprocess
import sys
from fractions import Fraction

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import final as F  # noqa: E402  (the third cut's own parts and paths)

HIS = os.path.join(F.ROOT, ".promo", "edit-7", "his")
SRC = os.path.join(HIS, "music", "Back_on_Trail.mp3")
OUTM = os.path.join(F.OUT, "cut3m")
SND = os.path.join(OUTM, "sound")
MUSIC = os.path.join(SND, "music.wav")
MIXM = os.path.join(SND, "mix.wav")
SENDM = os.path.join(OUTM, "send", "purify-2.0-trailer-intro.mp4")
BEAT = 0.479                    # the film's beat, in seconds
M_BEAT = 0.472437               # his music's beat: 127.001 a minute, measured over 128 beats between two of its entries
M_FIRST = 0.1215                # where the first beat of its grid falls in the file
STRETCH = BEAT / M_BEAT         # 1.013892: how much slower it is played
CEILING = 0.89                  # the samples' ceiling, the mix's peak from the first cut on: the title's static alone reaches it

# The song as the film takes it: (the film's beat a take starts on, the beat it ends on, the music's beat it starts from).
TAKES = [(0, 14, 134), (14, 42, 132), (42, 85, 0), (88, 100, 216)]
EARLY = 0.012                   # a take begins and ends this long before its beat, so the beat's own attack is whole
JOIN = 0.010                    # and is brought in and out over this long
PRE, MAIN, MID, TITLE = -14.0, -8.0, -11.0, -8.0        # dB from the track's own level

CUT = 604 / 30                  # the film's cut to the search field (frame 604, 20.13 s): the drop
# The three sounds: (file, the second of its own file that is laid on a moment of the film, that moment, dB at its start, dB at its end)
SOUNDS = {
    "swish": (os.path.join(HIS, "sfx", "bass-swish.mp3"), 1.35, 934 / 30, -3.0, -3.0),       # its loudest stretch begins on the cut into the fast pages
    "riser": (os.path.join(HIS, "sfx", "bass-riser.mp3"), 2.25, CUT, -16.0, -6.0),           # it stops on the cut to the search field
    "drop": (os.path.join(HIS, "sfx", "eerie-drop.mp3"), 3.04, CUT, 2.0, 2.0),               # its hit is on that cut
}


def decoded(path, rate=None):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-f", "f32le", "-ac", "2", "-ar", str(rate or F.SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def placed():
    """His music at the film's beat and the film's length, at its own level, as the takes lay it: (samples, 2)."""
    from scipy import signal
    x = decoded(SRC, 44100)
    ratio = Fraction(F.SR / 44100 * STRETCH).limit_denominator(3000)
    y = signal.resample_poly(x, ratio.numerator, ratio.denominator, axis=0)
    at = lambda beat: (M_FIRST + beat * M_BEAT) * 44100 * float(ratio)          # where a beat of the music is, in y
    out = np.zeros((F.TOTAL, 2))
    early, join = int(EARLY * F.SR), int(JOIN * F.SR)
    for first, last, m in TAKES:
        a = max(0, int(round(first * BEAT * F.SR)) - early)
        b = min(F.TOTAL, int(round(last * BEAT * F.SR)) - early)
        src = int(round(at(m))) - (int(round(first * BEAT * F.SR)) - a)
        seg = y[max(0, src):max(0, src) + (b - a)].copy()
        if src < 0:                                    # before the file begins there is nothing
            seg = np.concatenate([np.zeros((-src, 2)), seg])[:b - a]
        seg = np.concatenate([seg, np.zeros((b - a - len(seg), 2))]) if len(seg) < b - a else seg
        seg[:join] *= np.linspace(0, 1, join)[:, None]
        seg[-join:] *= np.linspace(1, 0, join)[:, None]
        out[a:b] += seg
    return out


def moves():
    """The music's level through the film: (second, dB) points, straight lines in dB between them."""
    b = BEAT
    return [(3.3, PRE), (42 * b - 0.03, PRE), (42 * b, MAIN), (57 * b, MAIN), (58 * b, MID), (74 * b, MID), (85 * b, TITLE), (F.TOTAL / F.SR, TITLE)]


def level():
    """The gain on every sample: up from nothing with the picture's own fade (0.2 to 3.3 s), the moves, and the last
    tenth of a second down to nothing so the film's end is clean."""
    t = np.arange(F.TOTAL) / F.SR
    pts = moves()
    db = np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
    g = 10 ** (db / 20)
    g *= np.clip((t - 0.2) / (3.3 - 0.2), 0, 1)
    g *= np.clip((F.TOTAL / F.SR - t) / 0.1, 0, 1)
    return g


def sound(name):
    """One of the three sounds at its place and its level, the film's length: (samples, 2)."""
    path, mark, moment, db0, db1 = SOUNDS[name]
    x = decoded(path)
    on = np.flatnonzero(np.abs(x).max(axis=1) > 10 ** (-40 / 20) * np.abs(x).max())
    t = np.arange(len(x)) / F.SR
    x = x * (10 ** (np.interp(t, [on[0] / F.SR, on[-1] / F.SR], [db0, db1]) / 20))[:, None]
    out = np.zeros((F.TOTAL, 2))
    at = int(round((moment - mark) * F.SR))
    out[at:at + len(x)] = x[:F.TOTAL - at]
    return out


def hold_under(x, ceiling=CEILING, look=480):
    """The whole mix turned down just where it would pass the ceiling, and back at once: it looks a hundredth of a
    second ahead, so nothing is clipped and nothing is bent. Returns the mix and the gain it used."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    need = np.minimum(1.0, ceiling / np.maximum(np.abs(x).max(axis=1), 1e-12))
    held = minimum_filter1d(need, size=2 * look + 1, mode="nearest")
    gain = np.minimum(need, uniform_filter1d(held, size=look, mode="nearest"))
    return x * gain[:, None], gain


def as_ints(x):
    return np.round(x * F.FULL).astype(np.int64)


def rest():
    """Everything in the sound that is neither music nor one of the three sounds, as it was: the voices, his keys and
    four of the effects. The stand-in music and the stand-in rise are left out."""
    kept = [F.stem(n).astype(np.float64) / F.FULL for n in F.KEPT if n not in ("music.wav", "track-rise.wav")]
    keys = [F.stem("track-%s.wav" % k, os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL for k in F.HIS]
    return sum(kept) + sum(keys)


def mix():
    music = placed() * level()[:, None]
    three = {name: sound(name) for name in SOUNDS}
    whole = rest() + music + sum(three.values())
    out, gain = hold_under(whole)
    F.write24(MUSIC, as_ints(music))
    for name, x in three.items():
        F.write24(os.path.join(SND, "track-%s.wav" % name), as_ints(x))
    F.write24(MIXM, as_ints(out))
    turned = gain < 0.9999
    print("written", MIXM)
    print("peak %.4f at %.3f s | the sum before the ceiling: %.4f at %.3f s" % (float(np.abs(out).max()), float(np.abs(out).max(axis=1).argmax()) / F.SR,
                                                                              float(np.abs(whole).max()), float(np.abs(whole).max(axis=1).argmax()) / F.SR))
    if turned.any():
        edges = np.flatnonzero(np.diff(np.r_[0, turned.astype(int), 0]))
        spans = [(a / F.SR, b / F.SR, -20 * np.log10(gain[a:b].min())) for a, b in zip(edges[::2], edges[1::2])]
        merged = []
        for a, b, d in spans:
            if merged and a - merged[-1][1] < 0.5:
                merged[-1] = (merged[-1][0], b, max(merged[-1][2], d))
            else:
                merged.append((a, b, d))
        print("the ceiling acted on %.3f s in all: %s" % (turned.sum() / F.SR, "; ".join("%.2f to %.2f s by up to %.1f dB" % m for m in merged)))
    else:
        print("the ceiling never acted")
    print("the music alone: peak %.3f | the three sounds' peaks: %s" % (float(np.abs(music).max()), ", ".join("%s %.3f" % (k, float(np.abs(v).max())) for k, v in three.items())))


def send():
    """The copy for a phone with the new sound: the picture's stream carried over untouched from the copy already made."""
    os.makedirs(os.path.dirname(SENDM), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", F.SEND, "-i", MIXM, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", SENDM], check=True)
    print(SENDM, "%.1f MB" % (os.path.getsize(SENDM) / 1e6))


def loudness(path, a=None, b=None):
    cmd = ["ffmpeg", "-hide_banner", "-nostats"] + (["-ss", "%.3f" % a, "-t", "%.3f" % (b - a)] if a is not None else []) + ["-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"]
    err = subprocess.run(cmd, capture_output=True, text=True).stderr
    tail = err[err.rfind("Summary:"):]
    get = lambda k: float([line for line in tail.splitlines() if line.strip().startswith(k)][0].split()[1])
    return get("I:"), get("Peak:")


def picture_hash(path):
    return subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-map", "0:v", "-c", "copy", "-f", "md5", "-"], capture_output=True, text=True, check=True).stdout.strip()


def check():
    import hashlib
    from scipy import signal
    raw = open(SENDM, "rb").read()
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_type,codec_name,profile,level,width,height,nb_frames,start_time,bit_rate,"
                                      "color_space", "-of", "json", SENDM], capture_output=True, text=True, check=True).stdout)
    print("THE FILE", SENDM)
    print("  bytes %d (%.1f MB) | sha256 %s" % (len(raw), len(raw) / 1e6, hashlib.sha256(raw).hexdigest()))
    for st in info["streams"]:
        print("  stream", st)
    order = F.atoms(SENDM)
    print("  its parts in order:", order, "| the index first:", order.index("moov") < order.index("mdat"))
    print("  the picture's stream against the copy it came from: %s" % ("the same, packet for packet" if picture_hash(SENDM) == picture_hash(F.SEND) else "NOT the same"))

    load = lambda name: F.stem(name, SND).astype(np.float64) / F.FULL
    mixed = load("mix.wav")
    heard = decoded(SENDM)
    n = min(len(heard), F.TOTAL)
    a, b = mixed[:n].mean(axis=1), heard[:n].mean(axis=1)
    size = 1 << int(np.ceil(np.log2(2 * n)))
    corr = np.fft.irfft(np.fft.rfft(b, size) * np.conj(np.fft.rfft(a, size)), size)
    lag = int(np.argmax(corr))
    lag = lag - size if lag > size // 2 else lag
    print("THE SOUND")
    print("  the film's sound against the mix: %d samples apart | what the AAC coding changed: %.1f dB under the mix" % (lag, 10 * np.log10(float((mixed[:n] ** 2).mean()) / float(((heard[:n] - mixed[:n]) ** 2).mean()))))
    print("  the mix's peak %.4f | read back from the film %.4f | samples at full scale in the film: %d" % (float(np.abs(mixed).max()), float(np.abs(heard).max()), int((np.abs(heard) >= 0.9999).sum())))
    whole, tp = loudness(MIXM)
    print("  the whole mix: %.1f LUFS, true peak %.1f dBFS (with the stand-in music it was %.1f LUFS)" % (whole, tp, loudness(os.path.join(F.CUT3, "sound", "mix.wav"))[0]))

    music = load("music.wav")
    flat = music.mean(axis=1) / np.maximum(level(), 1e-4)            # the moves taken out again, to see the music evenly
    vox = F.stem("voices.wav").astype(np.float64) / F.FULL
    bt = BEAT
    sec = lambda x, a, b: x[int(a * F.SR):int(b * F.SR)]
    db = lambda v: 20 * np.log10(v + 1e-12)
    rms = lambda x: float(np.sqrt((x ** 2).mean()))

    def band_env(lo, hi):
        sos = signal.butter(4, hi, btype="low", fs=F.SR, output="sos") if lo == 0 else signal.butter(4, [lo, hi], btype="band", fs=F.SR, output="sos")
        y = signal.sosfiltfilt(sos, flat)
        return np.sqrt(signal.sosfiltfilt(signal.butter(2, 80, fs=F.SR, output="sos"), y * y).clip(0))

    print("THE MUSIC AGAINST THE FILM")
    for name, lo, hi in (("low", 0, 150), ("middle", 150, 2000), ("high", 4000, 12000)):
        rise = np.maximum(0, np.diff(band_env(lo, hi), prepend=0.0))
        idx = np.concatenate([np.arange(int(a * bt * F.SR), int(b * bt * F.SR)) for a, b in ((16, 41), (44, 84), (88, 95))])
        pos = ((idx / F.SR + bt / 2) % bt) / 1e-3                       # 0 to 479 ms, the beat itself at 239.5
        prof = np.bincount(pos.astype(int), weights=rise[idx], minlength=480)[:479]
        prof = np.convolve(np.r_[prof[-3:], prof, prof[:3]], np.ones(7) / 7, mode="valid")
        near = 200 + int(prof[200:280].argmax())                         # the gathering within 40 ms of the beat
        print("  its %s attacks nearest the film's beat gather %+d ms from it" % (name, round(near - 239.5)))
    highs = band_env(4000, 12000)
    per = lambda env, a, b: db(float(np.median([sec(env, k * bt, (k + 1) * bt).mean() for k in range(a, b)])))
    print("  its highs: %.0f dB in the dark run (beats 8 to 41), %.0f dB from the drop (43 to 73), %.0f dB after the turn (74 to 84), %.0f dB at the title (88 to 95)"
          % (per(highs, 8, 42), per(highs, 43, 74), per(highs, 74, 85), per(highs, 88, 96)))
    loud = np.abs(music).max(axis=1)
    first = lambda a, b, floor: a + float(np.flatnonzero(sec(loud, a, b) > floor)[0]) / F.SR
    quiet = lambda a, b: db(float(sec(loud, a, b).max()))
    ref = float(sec(loud, 44 * bt, 56 * bt).max())
    print("  THE DROP: the dark run's last sound before the cut is at %.3f s; then the music is at %.0f dB until the song's first sound at %.3f s. The cut to the search field is frame 604, %.3f s; the first key is at %.3f s"
          % (42 * bt - EARLY, quiet(42 * bt - 0.001, 42 * bt + 0.2), first(42 * bt, 43.5 * bt, 0.05 * ref), CUT, 614 / 30))
    rise_h = np.maximum(0, np.diff(highs, prepend=0.0))
    strong = 0.2 * np.percentile(rise_h[int(44 * bt * F.SR):int(84 * bt * F.SR)], 99.9)

    def busy(a, b):
        """High attacks to a beat, counted no closer than a twentieth of a second."""
        n = 0
        for k in range(a, b):
            seg, got = sec(rise_h, k * bt, (k + 1) * bt), []
            for i in np.argsort(seg)[::-1]:
                if seg[i] < strong:
                    break
                if all(abs(i - g) > 0.05 * F.SR for g in got):
                    got.append(i)
            n += len(got)
        return n / (b - a)
    print("  THE TURN (frame %d, %.3f s): the song's bright layer comes in on film beat 74. Its highs are %.0f dB over the eight beats before and %.0f dB over the eight after; its high attacks go from %.1f to a beat to %.1f (the dark run has %.1f, the title %.1f)"
          % (round(74 * bt * 30), round(74 * bt * 30) / 30, per(highs, 66, 74), per(highs, 74, 82), busy(58, 74), busy(74, 85), busy(16, 42), busy(88, 96)))
    print("  THE STATIC: the music is cut at %.3f s (the static's first frame is %d, %.3f s) and is at %.0f dB until it returns at %.3f s (the title is frame %d, %.3f s)"
          % (85 * bt - EARLY, round(85 * bt * 30), round(85 * bt * 30) / 30, quiet(85 * bt, 88 * bt - 0.02), first(87.5 * bt, 89 * bt, 0.05 * ref), round(88 * bt * 30), round(88 * bt * 30) / 30))
    end = int(96 * bt * F.SR)
    print("  THE CROSS: after the beat stops at %.2f s (the cross is frame %d, %.3f s) the last chord is at %.0f dB, %.0f dB a second later, %.0f dB in the film's last tenth of a second"
          % (96 * bt, round(96 * bt * 30), round(96 * bt * 30) / 30, db(rms(music[end:end + 9600])), db(rms(music[end + 48000:end + 57600])), db(rms(music[-4800:]))))
    cuts = sorted({round(k * bt * 30) for k in (8, 10, 12, 14, 17, 18, 20, 22, 24, 26, 27, 29, 31, 32, 34, 36, 37, 38, 39, 40, 41, 42, 50, 57, 65, 74, 80, 85, 88, 93, 96)})
    print("  the film's %d cuts and changes of part are each within %.1f ms of a beat of the music (a frame is 33.3 ms)" % (len(cuts), max(abs(1000 * (c / 30 - round(c / 30 / bt) * bt)) for c in cuts)))
    step = np.abs(np.diff(music, axis=0)).max(axis=1)
    joins = [(k * bt - EARLY) for k in (14, 42, 85, 88)]
    print("  at the four joins the greatest step from one sample to the next is %.4f (elsewhere in the music it reaches %.4f): no click" % (max(float(sec(step, j - 0.02, j + 0.02).max()) for j in joins), float(step.max())))

    print("HOW LOUD, stretch by stretch (LUFS): the music | the voices | the two against each other in the band speech lives in (300 to 3,400 Hz)")
    sp = signal.butter(4, [300, 3400], btype="band", fs=F.SR, output="sos")
    band = lambda x, a, b: db(rms(signal.sosfilt(sp, sec(x, a, b).mean(axis=1))))
    for a, b, what in ((4 * bt, 8 * bt, "typing on the monitor"), (8 * bt, 32 * bt, "the first four broadcasts"), (32 * bt, 42 * bt, "Charlottesville and the five words"),
                       (43 * bt, 50 * bt, "the drop: typing in the search field"), (50 * bt, 57 * bt, "Google's page"), (57 * bt + 0.35, 65 * bt, "the voice under the highlight"),
                       (65 * bt, 74 * bt, "the voice under the pages"), (74 * bt, 80 * bt, "the turn, the bright layer in"), (80 * bt, 85 * bt, "Barna"),
                       (88 * bt, 96 * bt, "the title")):
        m = loudness(MUSIC, a, b)[0]
        if float(np.abs(sec(vox, a, b)).max()) > 0.003:
            print("  %-38s %6.1f | %6.1f | the voice %.0f dB over the music" % (what, m, loudness(os.path.join(F.SOUND, "voices.wav"), a, b)[0], band(vox, a, b) - band(music, a, b)))
        else:
            print("  %-38s %6.1f | none" % (what, m))

    print("THE THREE SOUNDS (what a phone plays is what lies above 300 Hz)")
    hp = signal.butter(2, 300, btype="high", fs=F.SR, output="sos")
    small = lambda x, a, b: db(rms(sec(signal.sosfilt(hp, x.mean(axis=1)), a, b)))
    for name in SOUNDS:
        x = load("track-%s.wav" % name)
        on = np.flatnonzero(np.abs(x).max(axis=1) > 10 ** (-30 / 20) * np.abs(x).max())
        a, b = on[0] / F.SR, on[-1] / F.SR
        steps = np.arange(a, b, 0.05)
        loud_all = max(steps, key=lambda t: rms(sec(x, t, t + 0.1)))
        loud_small = max(steps, key=lambda t: small(x, t, t + 0.2))
        print("  the %s: sounds from %.2f to %.2f s, peak %.3f | all of it loudest at %.2f s (%.0f dB), what a phone plays loudest at %.2f s (%.0f dB) | %.1f LUFS over its loudest two seconds"
              % (name, a, b, float(np.abs(x).max()), loud_all, db(rms(sec(x, loud_all, loud_all + 0.1))), loud_small, small(x, loud_small, loud_small + 0.2),
                 loudness(os.path.join(SND, "track-%s.wav" % name), max(a, loud_all - 1.0), max(a, loud_all - 1.0) + 2.0)[0]))
        for p, q in {"swish": ((30.2, 31.13), (31.13, 32.0), (32.0, 33.0), (33.0, 34.2)), "riser": ((17.98, 18.7), (18.7, 19.4), (19.4, 20.13)), "drop": ((17.5, 19.0), (19.0, 20.13), (20.13, 20.6), (20.6, 21.9))}[name]:
            print("     %.2f to %.2f s, what a phone plays: this sound %.0f dB, the voice %.0f dB, the music %.0f dB | all of it: this sound %.0f dB, the music %.0f dB"
                  % (p, q, small(x, p, q), small(vox, p, q), small(music, p, q), db(rms(sec(x, p, q))), db(rms(sec(music, p, q)))))

    print("HIS KEYS AGAINST WHAT SOUNDS AROUND THEM")
    cues = {c["key"]: c for c in json.load(open(os.path.join(F.SOUND, "cues.json")))["effects"]}
    under = music + load("track-drop.wav") + load("track-riser.wav")
    for key in F.HIS:
        track = F.stem("track-%s.wav" % key, os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL
        over, over_small = [], []
        tr_small, un_small = signal.sosfilt(hp, track.mean(axis=1)), signal.sosfilt(hp, under.mean(axis=1))
        for at, _ in cues[key]["at"]:
            i = int(round(at * F.SR))
            over.append(db(float(np.abs(track[i:i + 1920]).max())) - db(rms(under[max(0, i - 4800):i + 4800])))
            over_small.append(db(float(np.abs(tr_small[i:i + 1920]).max())) - db(rms(un_small[max(0, i - 4800):i + 4800])))
        print("  %s: each press stands %.0f to %.0f dB over the music and the drop around it (the middle one %.0f dB); in what a phone plays, %.0f to %.0f dB (the middle one %.0f dB)"
              % (key, min(over), max(over), float(np.median(over)), min(over_small), max(over_small), float(np.median(over_small))))


if __name__ == "__main__":
    if sys.argv[1:2] == ["--mix"]:
        mix()
    elif sys.argv[1:2] == ["--send"]:
        send()
    elif sys.argv[1:2] == ["--check"]:
        check()
    else:
        raise SystemExit(__doc__)
