"""Promo edit 7: his music under the third cut.

His word, 2026-12-08, with a file of his own ("Back on Trail", Elliot Holmes, from The Engine Room, 2025; 1:52):
"add this as the background music".

  python3 docs/plans/promo-edits/edit-7/music.py --mix
      lays his music under the film in place of the stand-in music, with everything else in the sound as it was
      (the news voices, his own key sounds, the five other effects), and writes .promo/edit-7/out/cut3m/sound:
      music.wav (his music as it sits in the film) and mix.wav.

  python3 docs/plans/promo-edits/edit-7/music.py --send
      puts that mix on the copy for a phone. The picture is not coded again: its stream is carried over as it is.

  python3 docs/plans/promo-edits/edit-7/music.py --check
      measures the result: the picture's stream against the copy it came from, the sound against the mix, the
      music's beat against the film's cuts, how loud each stretch is, his keys against the music around them.

What was decided, and why (he cannot be asked about a level by ear here, so each choice is measured and written down):

  THE BEAT. His music runs at 127.00 beats a minute and the film was cut on 125.26 (a beat of 0.479 s). Laid as it
  is, the cuts would slide off its beat: half a beat out by the middle. So the music is played 1.39 in a hundred
  slower, as a record turned a little slower is (its pitch a quarter of a semitone lower, nothing added or bent),
  and its beat is then the film's. No frame is drawn again. The other two ways, both his to ask for: leave its
  speed and let the cuts drift, or move the cuts onto its beat, which is a new render of the picture.

  WHICH PART. The film is 100 beats and the music is built in runs of 32: a first run without its bright layer, three
  full runs, a run that is dark for seven bars of its eight (the highs taken out), two full runs, and an ending where
  the beat stops and a last chord dies away. The film takes the music's last 100 beats, so that:
    film beats 0 to 4      one bar, coming up from nothing with the picture's own fade from black
    film beats 4 to 32     the dark run, under LATEST REPORT and the first four broadcasts: the voices have room
    film beat 32           the full music comes back exactly on the cut to the Charlottesville report, where the
                           cutting quickens
    film beat 96           the beat stops as the cross comes on, and the last chord dies under it: the music ends
                           by itself, with no fade made here
  Laid from the track's own start instead, the same bright entry falls on beat 32, but the film would end in the
  middle of a run and need a fade.

  HOW LOUD. Three levels and one long rise, each set by measure against what is said and typed over it:
    under the monitor's voices (to beat 42)       14 dB down from the track's own level: the voices stand 12 to 17
                                                  dB over it in the band speech lives in
    the search, Google and the pages (43 to 74)   18 dB down: the room goes quiet for the question, and the two
                                                  quieter voices under the pages can still be made out (9 to 10 dB over)
    from the turn to the title (74 to 88)         one steady rise, 9 dB over fourteen beats, with no step in it
    the title to the end                          9 dB down: as loud as the voices were, and the loudest the music is
  A first try (16, 18 and 11 dB down, with a lift for Google's page) left the whole film 2 LU quieter than it had
  been with the stand-in and the title quieter than the news, so it was raised. The voices and the keys are not
  touched.

  THE BASS SWISH. His word on this cut, 2026-12-08: "the rise at 0:32 isn't that good add a bass swish from a sfx
  online". The rise was a stand-in made in code (a tone sweeping up under the fast pages, cut dead at the turn). It
  is gone, and in its place is one sound from the library his account is joined to, Epidemic Sound: a long, low
  cinematic swoosh from its Swooshes (catalog id ab17e5bd-6c4a-41e0-b640-55890f1b6c71; its full title is in
  RECORD.md). Six were measured before one was taken. Four were nearly all below 150 Hz, which a phone's speaker
  does not play; this one has the bass and also a rush of air around 1,100 Hz that a phone does play. It is laid so
  that its swell comes up under the end of the highlight, its loudest stretch begins on the cut into the fast pages
  (0:31.1), the rush of air is at its strongest at 0:32, and it has died away a second before the turn. Its level,
  5 dB down from the file's own, leaves the voice under the pages over it in the band speech lives in.
  The library's terms: one download covers one sound in one film, and each new version given to him needs its
  download asked for again.

  THE CEILING. The sum is held under the ceiling below, so that its true peak stays near what the mix's was (-0.6
  dBFS now, -0.8 before), by turning the whole mix down by up to 0.6 dB for a tenth of a second in all, inside the
  title's static, where the static and the music together would pass it.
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

SRC = os.path.join(F.ROOT, ".promo", "edit-7", "his", "music", "Back_on_Trail.mp3")
OUTM = os.path.join(F.OUT, "cut3m")
MUSIC = os.path.join(OUTM, "sound", "music.wav")
MIXM = os.path.join(OUTM, "sound", "mix.wav")
SENDM = os.path.join(OUTM, "send", "purify-2.0-trailer-intro.mp4")
BEAT = 0.479                    # the film's beat, in seconds
M_BEAT = 0.472437               # his music's beat: 127.001 a minute, measured over 128 beats between two of its entries
M_FIRST = 0.1215                # where the first beat of its grid falls in the file
M_FROM = 128                    # the beat of the music that the film's first frame takes
STRETCH = BEAT / M_BEAT         # 1.013892: how much slower it is played
CEILING = 0.85                  # the samples' ceiling: the mix's true peak is then -0.6 dBFS (it was -0.8 with the stand-in music; at 0.89 it would be -0.3)
UNDER, QUIET, OPEN = -14.0, -18.0, -9.0       # dB from the track's own level
SWISH = os.path.join(F.ROOT, ".promo", "edit-7", "his", "sfx", "bass-swish.mp3")
SWISH_LOUD = 1.35               # where the swish's loudest stretch begins, in its own file (seconds)
SWISH_ON = 934 / 30             # the film's cut into the fast pages (frame 934), where that stretch is laid
SWISH_DB = -5.0                 # dB from the file's own level


def placed():
    """His music at the film's beat and the film's length, at its own level: (samples, 2)."""
    from scipy import signal
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-vn", "-f", "f32le", "-ac", "2", "-ar", "44100", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    ratio = Fraction(F.SR / 44100 * STRETCH).limit_denominator(3000)
    y = signal.resample_poly(x, ratio.numerator, ratio.denominator, axis=0)
    first = int(round((M_FIRST + M_FROM * M_BEAT) * 44100 * float(ratio)))
    out = np.zeros((F.TOTAL, 2))
    seg = y[first:first + F.TOTAL]
    out[:len(seg)] = seg
    return out


def moves():
    """The music's level through the film: (second, dB) points, straight lines in dB between them."""
    b = BEAT
    return [(3.3, UNDER), (42 * b, UNDER), (43 * b, QUIET), (74 * b, QUIET), (88 * b, OPEN), (F.TOTAL / F.SR, OPEN)]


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


def swish():
    """The bass swish at its place and its level, the film's length: (samples, 2)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SWISH, "-vn", "-f", "f32le", "-ac", "2", "-ar", str(F.SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64) * 10 ** (SWISH_DB / 20)
    out = np.zeros((F.TOTAL, 2))
    at = int(round((SWISH_ON - SWISH_LOUD) * F.SR))
    out[at:at + len(x)] = x[:F.TOTAL - at]
    return out


def parts():
    """Everything in the sound that is not music: the voices, his keys and four of the effects as they were, and the
    bass swish where the stand-in rise was."""
    kept = [F.stem(n).astype(np.float64) / F.FULL for n in F.KEPT if n not in ("music.wav", "track-rise.wav")]
    keys = [F.stem("track-%s.wav" % k, os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL for k in F.HIS]
    return sum(kept) + sum(keys) + swish()


def mix():
    music = placed() * level()[:, None]
    rest = parts()
    out, gain = hold_under(rest + music)
    F.write24(MUSIC, as_ints(music))
    F.write24(os.path.join(OUTM, "sound", "track-swish.wav"), as_ints(swish()))
    F.write24(MIXM, as_ints(out))
    turned = gain < 0.9999
    t = np.arange(F.TOTAL) / F.SR
    print("written", MIXM)
    print("peak %.4f at %.3f s | the sum before the ceiling: %.4f" % (float(np.abs(out).max()), float(np.abs(out).max(axis=1).argmax()) / F.SR, float(np.abs(rest + music).max())))
    if turned.any():
        print("the ceiling acted on %.3f s in all, between %.2f and %.2f s, by %.1f dB at the most" % (turned.sum() / F.SR, t[turned][0], t[turned][-1], -20 * np.log10(gain.min())))
    else:
        print("the ceiling never acted")
    print("the music alone: peak %.3f" % float(np.abs(music).max()))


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

    mixed = F.stem("mix.wav", os.path.join(OUTM, "sound")).astype(np.float64) / F.FULL
    got = subprocess.run(["ffmpeg", "-v", "error", "-i", SENDM, "-vn", "-f", "f32le", "-ac", "2", "-ar", str(F.SR), "-"], capture_output=True, check=True).stdout
    heard = np.frombuffer(got, np.float32).reshape(-1, 2).astype(np.float64)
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
    before, _ = loudness(os.path.join(F.CUT3, "sound", "mix.wav"))
    print("  the whole mix: %.1f LUFS, true peak %.1f dBFS (with the stand-in music it was %.1f LUFS)" % (whole, tp, before))

    # the music's beat against the film's
    music = F.stem("music.wav", os.path.join(OUTM, "sound")).astype(np.float64) / F.FULL
    mono = music.mean(axis=1)
    lvl = level()
    flat = mono / np.maximum(lvl, 1e-4)                      # the moves taken out again, to see its attacks evenly
    print("THE BEAT")
    def band_env(lo, hi):
        sos = signal.butter(4, hi, btype="low", fs=F.SR, output="sos") if lo == 0 else signal.butter(4, [lo, hi], btype="band", fs=F.SR, output="sos")
        y = signal.sosfiltfilt(sos, flat)
        return np.sqrt(signal.sosfiltfilt(signal.butter(2, 80, fs=F.SR, output="sos"), y * y).clip(0))
    for name, lo, hi in (("low", 0, 150), ("middle", 150, 2000), ("high", 4000, 12000)):
        rise = np.maximum(0, np.diff(band_env(lo, hi), prepend=0.0))
        sel = np.arange(int(16 * F.SR), int(45 * F.SR))
        pos = ((sel / F.SR + BEAT / 2) % BEAT) / 1e-3                     # 0 to 479 ms, the beat itself at 239.5
        prof = np.bincount(pos.astype(int), weights=rise[sel], minlength=480)[:479]
        prof = np.convolve(np.r_[prof[-3:], prof, prof[:3]], np.ones(7) / 7, mode="valid")
        near = 200 + int(prof[200:280].argmax())                         # the gathering within 40 ms of the beat
        print("  its %s attacks nearest the film's beat gather %+d ms from it (%.0f in a hundred as strong as its strongest gathering, which is %+d ms from the beat)"
              % (name, round(near - 239.5), 100 * prof[near] / prof.max(), round(int(prof.argmax()) - 239.5)))
    highs = band_env(4000, 12000)
    per_beat = [20 * np.log10(highs[int(k * BEAT * F.SR):int((k + 1) * BEAT * F.SR)].mean() + 1e-9) for k in range(100)]
    bright = float(np.median(per_beat[40:90]))
    back = next(k for k in range(8, 60) if per_beat[k] > bright - 4)
    mids = np.maximum(0, np.diff(band_env(150, 2000), prepend=0.0))
    a0 = int((back - 0.25) * BEAT * F.SR)
    first = a0 + int(np.flatnonzero(mids[a0:a0 + int(BEAT * F.SR)] > 0.3 * mids[int(20 * F.SR):int(40 * F.SR)].max())[0])
    print("  its highs: %.0f dB in the dark run (film beats 8 to 31), %.0f dB in the full music; they come back on film beat %d, whose first attack is at %.3f s. The film cuts to the Charlottesville report at frame 460, %.3f s"
          % (float(np.median(per_beat[8:32])), bright, back, first / F.SR, 460 / 30))
    cuts = sorted({round(bt * BEAT * 30) for bt in (8, 10, 12, 14, 17, 18, 20, 22, 24, 26, 27, 29, 31, 32, 34, 36, 37, 38, 39, 40, 41, 42, 50, 57, 65, 74, 80, 85, 88, 93, 96)})
    off = [1000 * (c / 30 - round(c / 30 / BEAT) * BEAT) for c in cuts]
    print("  the film's %d cuts and changes of part against the music's beats: each within %.1f ms of one (a frame is 33.3 ms)" % (len(cuts), max(abs(o) for o in off)))
    end = int(96 * BEAT * F.SR)
    tail = np.abs(music[end:]).max(axis=1)
    print("  after the beat stops at %.2f s the last chord is at %.0f dB, then %.0f dB a second later, %.0f dB at the film's last tenth of a second"
          % (96 * BEAT, 20 * np.log10(np.sqrt((music[end:end + 9600] ** 2).mean()) + 1e-9), 20 * np.log10(np.sqrt((music[end + 48000:end + 57600] ** 2).mean()) + 1e-9),
             20 * np.log10(np.sqrt((music[-4800:] ** 2).mean()) + 1e-9)))

    # how loud, stretch by stretch
    print("HOW LOUD, stretch by stretch (LUFS): the music | the voices | the two against each other in the band speech lives in (300 to 3,400 Hz)")
    vox = F.stem("voices.wav").astype(np.float64) / F.FULL
    sp = signal.butter(4, [300, 3400], btype="band", fs=F.SR, output="sos")
    band = lambda x, a, b: 20 * np.log10(np.sqrt((signal.sosfilt(sp, x[int(a * F.SR):int(b * F.SR)].mean(axis=1)) ** 2).mean()) + 1e-12)
    bt = BEAT
    for a, b, what in ((4 * bt, 8 * bt, "typing on the monitor"), (8 * bt, 32 * bt, "the first four broadcasts"), (32 * bt, 42 * bt, "Charlottesville and the five words"),
                       (43 * bt, 50 * bt, "typing in the search field"), (50 * bt, 57 * bt, "Google's page"), (57 * bt + 0.35, 65 * bt, "the voice under the highlight"),
                       (65 * bt, 74 * bt, "the voice under the pages"), (74 * bt, 80 * bt, "the turn, as the music rises"), (80 * bt, 88 * bt, "Barna and the static, rising"),
                       (88 * bt, 96 * bt, "the title")):
        m = loudness(MUSIC, a, b)[0]
        has = float(np.abs(vox[int(a * F.SR):int(b * F.SR)]).max()) > 0.003
        if has:
            print("  %-36s %6.1f | %6.1f | the voice %.0f dB over the music" % (what, m, loudness(os.path.join(F.SOUND, "voices.wav"), a, b)[0], band(vox, a, b) - band(music, a, b)))
        else:
            print("  %-36s %6.1f | none" % (what, m))

    # the bass swish: where it is and what it stands against
    print("THE BASS SWISH")
    sw = F.stem("track-swish.wav", os.path.join(OUTM, "sound")).astype(np.float64) / F.FULL
    hp = signal.butter(2, 300, btype="high", fs=F.SR, output="sos")
    small = lambda x, a, b: 20 * np.log10(np.sqrt((signal.sosfilt(hp, x.mean(axis=1))[int(a * F.SR):int(b * F.SR)] ** 2).mean()) + 1e-12)
    whole = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * F.SR):int(b * F.SR)] ** 2).mean()) + 1e-12)
    on = np.flatnonzero(np.abs(sw).max(axis=1) > 10 ** (-30 / 20) * np.abs(sw).max())
    steps = np.arange(29.8, 35.4, 0.1)
    loud_all = max(steps, key=lambda t: whole(sw, t, t + 0.1))
    loud_small = max(steps, key=lambda t: small(sw, t, t + 0.2))
    print("  it sounds from %.2f to %.2f s (within 30 dB of its peak, %.3f) | all of it is loudest at %.1f s, the part a phone plays at %.1f s | the cut into the fast pages is at %.2f s, the turn at %.2f s"
          % (on[0] / F.SR, on[-1] / F.SR, float(np.abs(sw).max()), loud_all, loud_small, SWISH_ON, 74 * BEAT))
    print("  at the turn it is at %.0f dB (its loudest tenth of a second is %.0f dB)" % (whole(sw, 74 * BEAT, 74 * BEAT + 0.1), whole(sw, loud_all, loud_all + 0.1)))
    for a, b in ((30.2, 31.13), (31.13, 32.0), (32.0, 33.0), (33.0, 34.0), (34.0, 35.4)):
        print("  %.2f to %.2f s, what a phone plays (above 300 Hz): the swish %.0f dB, the voice %.0f dB, the music %.0f dB | everything: the swish %.0f dB, the music %.0f dB"
              % (a, b, small(sw, a, b), small(vox, a, b), small(music, a, b), whole(sw, a, b), whole(music, a, b)))
    print("  its loudness over its loudest three seconds: %.1f LUFS" % loudness(os.path.join(OUTM, "sound", "track-swish.wav"), loud_all - 1.0, loud_all + 2.0)[0])

    # his keys against the music around them
    print("HIS KEYS AGAINST THE MUSIC")
    cues = {c["key"]: c for c in json.load(open(os.path.join(F.SOUND, "cues.json")))["effects"]}
    for key in F.HIS:
        track = F.stem("track-%s.wav" % key, os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL
        over = []
        for at, _ in cues[key]["at"]:
            i = int(round(at * F.SR))
            press = float(np.abs(track[i:i + 1920]).max())                              # the key's first 40 ms
            around = float(np.sqrt((music[max(0, i - 4800):i + 4800] ** 2).mean()))      # the music a tenth of a second each side
            over.append(20 * np.log10(press / max(around, 1e-9)))
        print("  %s: each press stands %.0f to %.0f dB over the music around it (the middle one %.0f dB)" % (key, min(over), max(over), float(np.median(over))))


if __name__ == "__main__":
    if sys.argv[1:2] == ["--mix"]:
        mix()
    elif sys.argv[1:2] == ["--send"]:
        send()
    elif sys.argv[1:2] == ["--check"]:
        check()
    else:
        raise SystemExit(__doc__)
