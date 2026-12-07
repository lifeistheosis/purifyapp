"""Promo edit 7: the third cut's final master, with his own key sounds.

His word, 2026-12-07: "better typing sound effect". He sent his own key sounds to the arbiter, who laid one on every
letter at the stand-ins' own times and kept the two passages on the board as one file. The arbiter's word on it: "Add
each at its start in place of your keys-monitor and keys-search tracks; nothing else in the mix changes."

  python3 docs/plans/promo-edits/edit-7/final.py --mix <the board's file>
      reads the two passages from the board's file (each checked against its checksum), lays each at its start over
      the sound's other parts (.promo/edit-7/out/sound: the voices, the music and the five other effects, untouched),
      and writes .promo/edit-7/out/cut3/sound: mix.wav and the two key tracks at the film's whole length.

  python3 docs/plans/promo-edits/edit-7/final.py --master
      joins the third cut's picture (the parts without loss in .promo/edit-7/out/parts, no frame drawn again) with
      that mix into .promo/edit-7/out/cut3/purify-2.0-trailer-intro.mp4.

  python3 docs/plans/promo-edits/edit-7/final.py --send
      the same film for a phone, at about 10 Mbit/s: .promo/edit-7/out/cut3/send/purify-2.0-trailer-intro.mp4. The
      master is kept as the high-quality copy.

  python3 docs/plans/promo-edits/edit-7/final.py --check [send]
      reads the master (or the copy to send) back as a player does and measures it: its facts, the sound against the
      mix sample by sample, each of the 44 keys against the frame its letter comes on, the peak, the grain, the colour.

  python3 docs/plans/promo-edits/edit-7/final.py --split [send]
      cuts the master (or the copy to send) into parts for the board's file storage, each wrapped as JSON, and puts
      them together again.

The colour. The parts were made from the renderer's own colours by the matrix a small picture takes (BT.601), and
carry no word of it; a player takes a film of this size as BT.709, and shows the highlight's blue lighter than it
was drawn. The grey of the room, the monitor and the title is the same either way. The master is written in BT.709
and says so, so the blue is the blue that was drawn. No frame is drawn again for it.
"""
import base64
import hashlib
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
OUT = os.path.join(ROOT, ".promo", "edit-7", "out")
SOUND = os.path.join(OUT, "sound")                 # the second cut's parts: the third cut's sound is the same but for the keys
CUT3 = os.path.join(OUT, "cut3")
MIX = os.path.join(CUT3, "sound", "mix.wav")
MASTER = os.path.join(CUT3, "purify-2.0-trailer-intro.mp4")
SEND = os.path.join(CUT3, "send", "purify-2.0-trailer-intro.mp4")
BOARD_FILE = os.path.join(ROOT, ".promo", "edit-7", "his", "board", "07448ea8fdcf01f44872ad21977d6c54.json")
SR, FPS, FRAMES = 48000, 30, 1437
TOTAL = FRAMES * SR // FPS                          # 2,299,200 samples, 47.9 s
KEPT = ["voices.wav", "music.wav", "track-tear.wav", "track-click.wav", "track-rise.wav", "track-interference.wav", "track-burst.wav"]
HIS = ["keys-monitor", "keys-search"]
FULL = 1 << 23                                      # the sum is kept in 24 bits: the parts' 16 and his 24 both fit exactly
PART = 12 * 1000 * 1000                             # a part of the master; as JSON in base64 it is 16 MB, under 16 MiB
CRF = 18


def stem(name, folder=SOUND):
    """A part of the sound as whole numbers in 24 bits, two channels."""
    w = wave.open(os.path.join(folder, name))
    if (w.getframerate(), w.getnchannels(), w.getnframes()) != (SR, 2, TOTAL):
        raise SystemExit("%s is not 48 kHz stereo of the film's length" % name)
    raw = w.readframes(TOTAL)
    if w.getsampwidth() == 2:
        return np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.int64) << 8
    if w.getsampwidth() == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.int64)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        return (v - ((v & 0x800000) << 1)).reshape(-1, 2)
    raise SystemExit("%s: a sample width this does not read" % name)


def write24(path, x):
    """Whole numbers in 24 bits, two channels, as a WAV."""
    if int(np.abs(x).max()) >= FULL:
        raise SystemExit("%s would clip" % path)
    v = (x.astype(np.int64) & 0xFFFFFF).reshape(-1)
    raw = np.stack([v & 0xFF, (v >> 8) & 0xFF, (v >> 16) & 0xFF], axis=1).astype(np.uint8).tobytes()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(raw)


def his_tracks(path):
    """His two passages from the board's file, each at the film's whole length: {key: (samples, its record)}."""
    doc = json.load(open(path, encoding="utf8"))
    out = {}
    for key in HIS:
        rec = doc["tracks"][key]
        flac = base64.b64decode(rec["flac_b64"])
        if hashlib.sha256(flac).hexdigest() != rec["sha256_flac"]:
            raise SystemExit("%s: the passage is not the one its checksum names" % key)
        info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=sample_rate,channels,bits_per_raw_sample", "-of", "json", "-"],
                                         input=flac, capture_output=True, check=True).stdout)["streams"][0]
        if (int(info["sample_rate"]), int(info["channels"]), int(info["bits_per_raw_sample"])) != (SR, 2, 24):
            raise SystemExit("%s: not 48 kHz stereo in 24 bits" % key)
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "s32le", "-acodec", "pcm_s32le", "-"], input=flac, capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.int32).reshape(-1, 2).astype(np.int64) >> 8
        if len(x) != rec["samples"]:
            raise SystemExit("%s: %d samples, its record says %d" % (key, len(x), rec["samples"]))
        at = rec["starts_at_s"] * SR
        if abs(at - round(at)) > 1e-6 or round(at) + len(x) > TOTAL:
            raise SystemExit("%s: its start is not on a sample of the film" % key)
        one = np.zeros((TOTAL, 2), np.int64)
        one[int(round(at)):int(round(at)) + len(x)] = x
        out[key] = (one, rec, int(round(at)), len(x))
    return out


def clock(sample):
    return "%.3f s" % (sample / SR)


def peak_of(x):
    i = int(np.abs(x).max(axis=1).argmax())
    return float(np.abs(x[i]).max()) / FULL, i


def mix(path):
    his = his_tracks(path)
    kept = {name: stem(name) for name in KEPT}
    rest = sum(kept.values())
    new = rest + sum(one for one, _, _, _ in his.values())
    old_keys = stem("track-keys-monitor.wav") + stem("track-keys-search.wav")
    old = stem("mix.wav")
    write24(MIX, new)
    for key, (one, _, _, _) in his.items():
        write24(os.path.join(CUT3, "sound", "track-%s.wav" % key), one)
    print("written", MIX)
    p, i = peak_of(new)
    q, j = peak_of(old)
    print("the mix's peak: %.4f at %s (the mix before: %.4f at %s)" % (p, clock(i), q, clock(j)))
    spans = np.zeros(TOTAL, bool)
    for key, (one, rec, at, n) in his.items():
        spans[at:at + n] = True
        a, b = at, at + n
        print("%s: %s to %s, %d samples | his keys' peak %.4f (his record %.4f) | the mix there: peak %.4f, before %.4f | the two channels %s"
              % (key, clock(a), clock(b), n, peak_of(one)[0], rec["peak"], peak_of(new[a:b])[0], peak_of(old[a:b])[0],
                 "the same" if np.array_equal(one[:, 0], one[:, 1]) else "differ (true stereo)"))
        mine = np.flatnonzero(np.abs(old_keys).max(axis=1) > 0)
        mine = mine[(mine >= a - SR) & (mine < b + SR)]
        print("   my stand-in keys there ran %s to %s: inside his span: %s" % (clock(mine[0]), clock(mine[-1]), bool(mine[0] >= a and mine[-1] < b)))
    # nothing else changes: outside his two spans the mix is the old parts' sum, sample for sample
    away = ~spans
    print("outside his two passages: the new mix against the sum of the old parts, greatest difference %d of %d (in 24 bits)"
          % (int(np.abs(new[away] - (rest + old_keys)[away]).max()), FULL))
    print("   and against the old mix file itself, greatest difference %d (the old file's own rounding, 2 of 32767 = 512)" % int(np.abs(new[away] - old[away]).max()))
    print("clipped samples:", int((np.abs(new) >= FULL - 1).sum()))


def join(out, rate):
    """The picture's parts and the mix into one film. `rate` is how x264 is told to spend: the master's way or the send copy's."""
    listing = os.path.join(OUT, "parts", "list.txt")
    paths = [line.split("'")[1] for line in open(listing)]
    if len(paths) != 9 or not all(os.path.exists(p) for p in paths):
        raise SystemExit("the picture's parts are not all there")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    # The parts hold the renderer's colours by the BT.601 matrix. Back to those colours at 16 bits, then out by BT.709,
    # which is what a player takes a 1080p film to be, and the file says so.
    # The grain: tried on six stretches of the film before the whole was made, then on the whole. Plain CRF 18 kept 73
    # to 95 in a hundred of the grain where it is strong. x264's film tuning keeps a little more for about a
    # twentieth more size, and is what the master has. Its third way of sharing bits (more to dark, flat places) on
    # top of that kept the title's faint grain better (eight tenths of its strength, against six) and made the file
    # 288.9 MB, which is at the size some phone apps are said to refuse (287.6 MB), so it was made and set aside
    # (cut3/tried). Its grain tuning keeps the most and is as large as the CRF 15 master.
    look = ("scale=in_color_matrix=bt601:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=gbrp16le,"
            "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+lanczos,format=yuv420p")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing, "-i", MIX, "-map", "0:v", "-map", "1:a",
                    "-vf", look, "-c:v", "libx264", "-preset", "slow"] + rate + ["-pix_fmt", "yuv420p", "-r", str(FPS),
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
                    "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", out], check=True)
    print(out, "%.1f MB" % (os.path.getsize(out) / 1e6))


def master():
    """The high-quality copy: CRF 18 with the film tuning, as large as the grain makes it (254 MB)."""
    join(MASTER, ["-crf", str(CRF), "-tune", "film"])


def send():
    """The copy to send and to watch on a phone. The arbiter's word, 2026-12-07: "254 MB is too big to pass through
    the board and to watch on a phone ... about 10 Mbps for the picture (libx264, preset slow, CRF 18 capped with
    maxrate 10M and bufsize 20M ...), AAC 256 kbps, faststart: about 60 MB." Made from the parts kept without loss,
    as the master is, not from the master: one coding between the frames and the film, not two. Four reference
    frames and level 4.1, which every phone and television plays (the copy he watched before said 5.0)."""
    join(SEND, ["-crf", str(CRF), "-maxrate", "10M", "-bufsize", "20M", "-refs", "4", "-level:v", "4.1"])


def his_key(n):
    """One of his own key sounds as he sent it, 48 kHz, two channels, from 1.5 ms before its press: the arbiter's cut."""
    path = os.path.join(ROOT, ".promo", "edit-7", "his", "files", "%d.ogg" % n)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    loud = np.abs(x).max(axis=1)
    press = int(np.flatnonzero(loud > 0.1 * loud.max())[0])
    return x[press - 72:]


def placed(track, key, about, reach=480):
    """Where a key sound sits in a track, to the sample: the start that fits best within `reach` samples of `about`,
    and how well it fits (1.0 is the key alone, less where another key sounds over it)."""
    n = min(len(key), 2880)                           # its first 60 ms: the press
    k = key[:n] - key[:n].mean(axis=0)
    best, fit = None, -1.0
    kk = float((k * k).sum())
    for lag in range(-reach, reach + 1):
        seg = track[about + lag:about + lag + n]
        if len(seg) < n:
            continue
        seg = seg - seg.mean(axis=0)
        c = float((seg * k).sum()) / (np.sqrt(kk * float((seg * seg).sum())) + 1e-12)
        if c > fit:
            best, fit = lag, c
    return best, fit


def letters_in_picture(path):
    """The frame each letter comes on, found in the film's own frames.

    On the monitor the words stand still on the glass and grow to the right: a letter is a frame where the lit
    columns' right edge moves on by more than a letter's stem. In the search field the lens runs along the words, so
    a letter is a frame where the lit amount steps up against the frames on each side of it."""
    import cv2
    cap = cv2.VideoCapture(path)
    edge, lit, n = {}, {}, 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        if n <= 112:
            g = cv2.GaussianBlur(cv2.cvtColor(f[300:800], cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 2.0)
            top, base = float(g.max()), float(np.median(g))
            cols = np.flatnonzero(g.max(axis=0) > base + 0.5 * (top - base))
            edge[n] = int(cols[-1]) if top - base > 12.0 and len(cols) < 900 else None     # nothing typed yet: only grain
        if 600 <= n <= 725:
            g = cv2.GaussianBlur(cv2.cvtColor(f[108:972], cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 1.5)
            lit[n] = float(np.clip(g - 60, 0, None).sum() / 1e4)
        n += 1
    monitor = []
    for k in range(1, 113):
        if edge[k] is not None and (edge[k - 1] is None or edge[k] - edge[k - 1] > 20):
            monitor.append(k)
    search = []
    step = {k: lit[k] - lit[k - 1] for k in range(601, 726)}
    for k in range(606, 722):
        beside = sorted(step[j] for j in (k - 2, k - 1, k + 1, k + 2))
        if step[k] - beside[2] > 12.0 and step[k] > 15.0:          # above the larger of the frames beside it, not the largest (the next letter may be there)
            search.append(k)
    return monitor, search, n


def atoms(path):
    """The file's top parts in order, to see that the index comes before the film (it starts to play at once)."""
    out, f, size = [], open(path, "rb"), os.path.getsize(path)
    at = 0
    while at < size:
        f.seek(at)
        head = f.read(16)
        n, name = int.from_bytes(head[:4], "big"), head[4:8].decode("latin1")
        if n == 1:
            n = int.from_bytes(head[8:16], "big")
        out.append(name)
        if n < 8:
            break
        at += n
    return out


def check(MASTER=MASTER):
    import cv2
    work = os.path.join(CUT3, "check")
    os.makedirs(work, exist_ok=True)
    raw = open(MASTER, "rb").read()
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                                      "format=duration,size,bit_rate:stream=codec_type,codec_name,profile,pix_fmt,width,height,r_frame_rate,nb_frames,duration,start_time,"
                                      "sample_rate,channels,bit_rate,color_range,color_space,color_transfer,color_primaries", "-of", "json", MASTER],
                                     capture_output=True, text=True, check=True).stdout)
    print("THE FILE", MASTER)
    print("  bytes %d (%.1f MB) | sha256 %s" % (len(raw), len(raw) / 1e6, hashlib.sha256(raw).hexdigest()))
    print("  format", info["format"])
    for st in info["streams"]:
        print("  stream", st)
    order = atoms(MASTER)
    print("  its parts in order:", order, "| the index before the film (starts at once):", order.index("moov") < order.index("mdat"))

    # ---- the sound, read back as a player reads it, against the mix
    mixed = stem("mix.wav", os.path.join(CUT3, "sound")).astype(np.float64) / FULL
    got = subprocess.run(["ffmpeg", "-v", "error", "-i", MASTER, "-vn", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    heard = np.frombuffer(got, np.float32).reshape(-1, 2).astype(np.float64)
    print("THE SOUND")
    print("  samples read back %d (%.4f s); the mix has %d (%.4f s)" % (len(heard), len(heard) / SR, TOTAL, TOTAL / SR))
    n = min(len(heard), TOTAL)
    a, b = mixed[:n].mean(axis=1), heard[:n].mean(axis=1)
    size = 1 << int(np.ceil(np.log2(2 * n)))
    corr = np.fft.irfft(np.fft.rfft(b, size) * np.conj(np.fft.rfft(a, size)), size)
    lag = int(np.argmax(corr))
    lag = lag - size if lag > size // 2 else lag
    print("  the film's sound against the mix: it fits best %d samples apart (0 is in step to the sample)" % lag)
    err = heard[:n] - mixed[:n]
    print("  what the AAC coding changed: %.1f dB under the mix" % (10 * np.log10(float((mixed[:n] ** 2).mean()) / float((err ** 2).mean()))))
    pm, im = peak_of((mixed * FULL).astype(np.int64))
    ih = int(np.abs(heard).max(axis=1).argmax())
    print("  the mix's peak %.4f at %s | read back from the film: %.4f at %s | samples at full scale in the film: %d"
          % (pm, clock(im), float(np.abs(heard).max()), clock(ih), int((np.abs(heard) >= 0.9999).sum())))

    # ---- the 44 keys against their letters
    cues = {c["key"]: c for c in json.load(open(os.path.join(SOUND, "cues.json")))["effects"]}
    doc = json.load(open(BOARD_FILE, encoding="utf8"))
    his = his_tracks(BOARD_FILE)
    monitor, search, frames = letters_in_picture(MASTER)
    print("THE KEYS AND THE LETTERS")
    print("  frames read from the film:", frames)
    spaces = {"keys-monitor": [], "keys-search": [3, 16, 22, 25]}       # "Is Christianity dying in America": a space shows nothing new
    seen = {"keys-monitor": monitor, "keys-search": search}
    keys = {n: his_key(n) for n in range(1, 9)}
    rest = sum(stem(name) for name in KEPT).astype(np.float64) / FULL
    film_keys = heard[:n] - rest[:n]                    # the film's own sound, less the voices, the music and the other effects
    for key in HIS:
        one, rec, at, count = his[key]
        track = one.astype(np.float64) / FULL
        want = [int(round(t * FPS)) for t, _ in cues[key]["at"]]
        inked = [f for i, f in enumerate(want) if i + 1 not in spaces[key]]
        print("  %s: %d keys | letters seen coming on in the picture: %d, on frames %s" % (key, len(want), len(seen[key]), seen[key]))
        print("     the cue sheet's frames for the letters that show: %s | the same frames: %s" % (inked, seen[key] == inked))
        if spaces[key]:
            print("     the %d spaces (keys %s, frames %s) show nothing new in the picture, as a space does" % (len(spaces[key]), spaces[key], [want[i - 1] for i in spaces[key]]))
        rows = []
        for i, f in enumerate(want):
            about = int(round(f * SR / FPS))
            lag, fit = placed(track, keys[doc["keys_used"][key][i]], about)
            lag2, fit2 = placed(film_keys, keys[doc["keys_used"][key][i]], about)
            rows.append((i + 1, f, lag, fit, lag2, fit2))
        lags = np.array([r[2] for r in rows]); lags2 = np.array([r[4] for r in rows])
        print("     each key's sound against its letter's frame, in the mix: starts %+d to %+d samples (%.3f to %.3f ms) from the frame's own instant; its press 1.5 ms later"
              % (lags.min(), lags.max(), 1000 * lags.min() / SR, 1000 * lags.max() / SR))
        print("        how well his own key fits there: least %.2f (1.00 is the key alone; less where the key before still sounds)" % min(r[3] for r in rows))
        print("     the same read back from the film's own sound (less its other parts): starts %+d to %+d samples (%.3f to %.3f ms); keys within 1 ms of their frame: %d of %d; the fit, least %.2f"
              % (lags2.min(), lags2.max(), 1000 * lags2.min() / SR, 1000 * lags2.max() / SR, int((np.abs(lags2) <= 48).sum()), len(rows), min(r[5] for r in rows)))
        far = [(r[0], r[1], r[4], round(r[5], 2)) for r in rows if abs(r[4]) > 48]
        if far:
            print("        not within 1 ms in the film's sound (letter, frame, samples, fit):", far)

    # ---- the picture against the parts it was joined from, every frame
    print("THE PICTURE")
    log = os.path.join(work, "psnr.log")
    # Frames are paired by their number: the parts keep time in whole milliseconds, a third of one off on two frames
    # of three, and paired by the clock every third frame would be measured against the frame before it.
    rgb = "setpts=N/(30*TB),scale=in_color_matrix=%s:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=gbrp"
    subprocess.run(["ffmpeg", "-v", "error", "-i", MASTER, "-f", "concat", "-safe", "0", "-i", os.path.join(OUT, "parts", "list.txt"),
                    "-lavfi", "[0:v]%s[a];[1:v]%s[b];[a][b]psnr=stats_file=%s" % (rgb % "bt709", rgb % "bt601", log), "-f", "null", "-"], check=True)
    each = [float(line.split("psnr_avg:")[1].split()[0]) for line in open(log) if "psnr_avg:" in line]
    worst = int(np.argmin(each))
    print("  every frame against its own frame of the parts, in the renderer's colours: %d frames, PSNR mean %.1f dB, least %.1f dB (frame %d)"
          % (len(each), float(np.mean(each)), each[worst], worst))

    def frame(path, t, matrix):
        got = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.4f" % t, "-i", path, "-frames:v", "1", "-vf",
                              "scale=in_color_matrix=%s:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp" % matrix,
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
        return np.frombuffer(got, np.uint8).reshape(1080, 1920, 3).astype(np.float32)

    marks = [0, 172, 316, 460, 604, 819, 934, 1063, 1221, 1437]
    kept = []
    for f in (60, 240, 400, 560, 660, 760, 860, 1000, 1100, 1190, 1300, 1400):      # never a part's first frame
        first = max(m for m in marks if m <= f)
        src = frame(os.path.join(OUT, "parts", "part-%04d.mkv" % first), (f - first - 0.5) / FPS, "bt601")
        enc = frame(MASTER, (f - 0.5) / FPS, "bt709")
        luma = lambda x: x[..., 0] * 0.2126 + x[..., 1] * 0.7152 + x[..., 2] * 0.0722
        ya, yb = luma(src), luma(enc)
        ra, rb = ya - cv2.GaussianBlur(ya, (0, 0), 2.0), yb - cv2.GaussianBlur(yb, (0, 0), 2.0)
        soft = cv2.GaussianBlur(ya, (0, 0), 4.0)
        flat = np.hypot(cv2.Sobel(soft, cv2.CV_32F, 1, 0), cv2.Sobel(soft, cv2.CV_32F, 0, 1)) < 1.5
        flat[:112] = False
        flat[968:] = False
        kept.append((f, 100 * float((ra[flat] * rb[flat]).sum() / (ra[flat] ** 2).sum()), 100 * float(rb[flat].std() / ra[flat].std()), float(ra[flat].std())))
        if f == 1000:
            blue = (src[..., 2] - src[..., 0] > 60)
            as_before = frame(os.path.join(OUT, "parts", "part-%04d.mkv" % first), (f - first - 0.5) / FPS, "bt709")
            print("  the highlight's blue at frame %d (%.1f%% of the frame): drawn R %.0f G %.0f B %.0f | in this film R %.0f G %.0f B %.0f | as an untagged film plays R %.0f G %.0f B %.0f"
                  % ((f, 100 * float(blue.mean())) + tuple(float(src[blue][:, c].mean()) for c in range(3)) + tuple(float(enc[blue][:, c].mean()) for c in range(3))
                     + tuple(float(as_before[blue][:, c].mean()) for c in range(3))))
    print("  the grain kept, on flat places (frame: kept, its strength against the parts', the parts' own strength in levels):")
    print("    " + " | ".join("%d: %.0f%%, %.0f%%, %.1f" % k for k in kept))


def split(film=MASTER, folder="board", name="final"):
    part_path = lambda i, n: os.path.join(CUT3, folder, "%s-part-%02d-of-%02d.json" % (name, i + 1, n))
    raw = open(film, "rb").read()
    n = (len(raw) + PART - 1) // PART
    os.makedirs(os.path.join(CUT3, folder), exist_ok=True)
    for old in os.listdir(os.path.join(CUT3, folder)):
        os.remove(os.path.join(CUT3, folder, old))
    for i in range(n):
        piece = raw[i * PART:(i + 1) * PART]
        with open(part_path(i, n), "w", encoding="utf8") as f:
            json.dump({"data": base64.b64encode(piece).decode()}, f, separators=(",", ":"))
        print(part_path(i, n), os.path.getsize(part_path(i, n)), "bytes | its part of the film %d bytes, sha256 %s" % (len(piece), hashlib.sha256(piece).hexdigest()))
    back = b"".join(base64.b64decode(json.load(open(part_path(i, n)))["data"]) for i in range(n))
    print("parts", n, "| the film", len(raw), "bytes, sha256", hashlib.sha256(raw).hexdigest(), "| together again the same:", back == raw,
          "| the largest part as a file: %d bytes (16 MiB is %d)" % (max(os.path.getsize(part_path(i, n)) for i in range(n)), 16 << 20))


if __name__ == "__main__":
    if sys.argv[1:2] == ["--mix"]:
        mix(sys.argv[2] if len(sys.argv) > 2 else BOARD_FILE)
    elif sys.argv[1:2] == ["--master"]:
        master()
    elif sys.argv[1:2] == ["--send"]:
        send()
    elif sys.argv[1:2] == ["--check"]:
        check(SEND if sys.argv[2:3] == ["send"] else MASTER)
    elif sys.argv[1:2] == ["--split"]:
        split(SEND, "board-send", "send") if sys.argv[2:3] == ["send"] else split()
    else:
        raise SystemExit(__doc__)
