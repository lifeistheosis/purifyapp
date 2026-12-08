"""Promo edit 7: his music and his sounds under the film, the intro and the part after it.

His words, 2026-12-08, in order. With a file of his own ("Back on Trail", Elliot Holmes, from The Engine Room, 2025;
1:52): "add this as the background music". Then: "the rise at 0:32 isn't that good add a bass swish from a sfx
online". Then: "make the drop happen on the song (the drop sounds like the start of the original song mp3) at 20
seconds when the typing start and add a bass riser and a eerie drop". Then: "the cuts at 34 should have a nice
camera switch sound and each frame switch should be different. and the transition from 34 and up to the
introduction screen needs a better audio transition with a riser and drop and the instrumental just randomly cuts".
Then, with the part after the intro (truth.py): "instead of the intro, right, and that's the end, it should
transition and play the beginning of the MP3. So it starts off really high, as if it's transitioning into the next
segment, right? Instead of ending off, right, with the audio making it sound like it's ending." And on that, as it
was first laid, with the song started again from its beginning: "you cut off the audio too much to the point where
the audio just like resets and it doesn't sound good. Just want it to be you can cut it like twice or maybe like
even the transition to the outro, it's still like you could tell the audio just comes in out of nowhere. It's too
loud. If you can, when the words change, try and time that to the beat if you can. But obviously, fix the audio
first so it's smooth, seamless, and then time it to it." And on the song laid as one piece: "At 104 to 106, you
can hear the audio get cut. Other than that, it's good. I'd say add like a scrolling sound or like I'm not sure,
like a sound effect when it switches the learn about the church blank on the Purify app. Don't use any vibe coded
sounds, use actual MP3 sounds that fit the scrolling sound." And on the film's end: "At like 0.6 to 0.8, switch it to
show the version 2.0 update announcement on the app ... a landscape type of announcement with the banner photo",
then, on its still, "render it" (truth.py has the picture). The sound is as it was: the last chord rings on under
the announcement, and nothing is added on the cut to it.

  python3 docs/plans/promo-edits/edit-7/music.py --mix
      lays his music and the sounds into the film's sound, with the news voices, his own key sounds and the other
      effects as they were, and writes .promo/edit-7/out/cut7/sound: music.wav (his music as it sits in the film),
      a track for each sound, and mix.wav.

  python3 docs/plans/promo-edits/edit-7/music.py --send
      puts that mix on the film. The picture is not coded again: its stream is carried over as it is from the
      film last joined.

  python3 docs/plans/promo-edits/edit-7/music.py --join
      for when the picture has changed: joins the picture's parts (the intro's, and the part after it, each kept
      without loss) and the mix into the copy for a phone, coded as the intro's copy was.

  python3 docs/plans/promo-edits/edit-7/music.py --check
      measures the result: the film's frames, the sound against the mix, where each part of the music falls against
      the film's cuts, how loud each stretch is, each sound, his keys, and in the part after the intro the frames
      on which words come on and the wheel moves, each against the song's own beats.

What was decided, and why (nothing here can be judged by ear, so each choice is measured and written down):

  THE BEAT. His music runs at 127.00 beats a minute and the film was cut on 125.26 (a beat of 0.479 s). Laid as it
  is, the cuts would slide off its beat. So it is played 1.39 in a hundred slower, as a record turned a little slower
  is (its pitch a quarter of a semitone lower, nothing added or bent), and its beat is then the film's. No frame is
  drawn again.

  HOW THE SONG IS BUILT, as measured a second time, after his word that the audio "just like resets". The first
  measure had its bars two beats out, so every join made by it fell in the middle of a bar: that is what he heard.
  Counting the song's beats from the grid's beat 0 (0.12 s into the file):
    its bars begin on beats 2, 6, 10 and so on. On those beats its bass takes a new note, and walks up or down
    to it over the beat or two before. Its drum is on the third beat of each bar, and half a beat after the
    first and before the next bar. So the first and third beats of a bar are the strong ones.
    it opens with half a bar before its first bar: a rest, its first note at beat 0.58, its bass at 1.54.
    its chords go round once in eight bars: E, A, G, B, E, A, B, E (E minor). Its eight bars begin on beats 2,
    34, 66, 98, 130, 162 and 194. The bright layer comes in half a bar before the second eight (beat 32).
    the fifth eight is dark: the highs close through its first bar (130 to 134), are shut from 134 to 157, and
    open again through its last bar.
    it ends on beat 222: the last drum, and the E chord struck there, held four and a half beats and then gone
    within three.
  A cut in the music is clean on the first beat of a bar, where the chords go on as they would have.

  HOW IT IS LAID (the film's beats; 144 in all, of which the intro is the first 100). Three joins, each on the
  first beat of a bar:
    0 to 42     the dark bars, under LATEST REPORT and the news: four of them (A, G, B, E) and then the same four
                and three more (A, G, B, E, A, B and half of E). The join, on the film's beat 16, goes from E to
                A as the song does. It comes up from nothing with the picture's own fade from black, and in its
                last bar the song's own highs begin to open.
    42          THE DROP, on the cut to the search field, where the typing starts: the song from the first beat of
                its own file, as he asked. Its half bar of lead-in comes first (its first note at 20.39 s, the
                first key at 20.47 s) and its first bar begins on the film's beat 44. From here the film's beats
                that are multiples of four are the first beats of the song's bars.
    42 to 108   the song's lead-in and its first two eights, unbroken. Its bright layer comes in on the film's
                beat 74, the turn. The title (88) is the first beat of a bar, where its bass goes to B; so are
                the cross (96) and the first frame of the part after the intro (100). It is not started again
                there: that was tried, and his word was that it "just like resets" and "comes in out of nowhere".
    108         where the song would begin its third eight it begins its last (its beat 194), E after E, on the
                first beat of the eight, and from there to the film's last frame the sound is the song's own
                ending, untouched: its last eight bars, its last chord and the chord's dying away. It was laid
                at first as the third eight with the last chord cut in after its seventh bar, and he heard that
                cut ("At 104 to 106, you can hear the audio get cut"): the song's own seventh bar there is not
                like the third eight's (0.05 alike, where the six bars before it are 0.58 to 0.70), it is the song's
                way into its last chord, and the chord had been given another bar's back.
    136         THE LAST CHORD, on which the wheel stops on CHRIST FOUNDED: the song's own, where the song has it.
    136 to 144  the chord is held four and a half beats and dies away by itself. Under it the film cuts to the
                app's announcement of 2.0 (138, the bar's third beat) and its quiet line comes on (140, the next
                bar's first): both on the film's beat, where the song has no hit left to land on.

  HOW LOUD (dB down from the track's own level):
    under the news (to beat 42)             14
    from the drop through Google's page     8: the drop is the unfiltered song and six dB more of it
    the pages and their two voices (57-74)  11
    the turn to the static (74 to 85)       one steady rise from 11 to 8, with no step in it
    under the static (85 to 88)             down to 12 within a beat, while the riser and the static are at their height
    the title to the film's beat 108        8: the part after the intro was first given two more ("It's too loud")
    the song's last eight (108 on)          9. Bar for bar it is 2 LU louder than its second eight; the song's own step
                                            from its second eight to its third is 1 LU, and one dB off leaves that
  The voices and the keys are not touched.

  THE SOUNDS, from the library his account is joined to (Epidemic Sound). Each was chosen by measure from several:
  most low sounds there are nearly all below 150 Hz, which a phone's speaker does not play.
    the bass riser    "Designed, Bass Dive, Bass Riser, Whoop 01" (bd65b37b-62f4-40a5-9bdd-f23be91f5d34): a bass note
                      that climbs from 44 to 180 Hz in two seconds, under the five one-beat cuts, stopping on the cut
                      to the search field. The file holds one level; here it grows by 10 dB as it climbs.
    the eerie drop    "Designed, Eerie, Dark, Mysterious, Suspense, Impact, Hit" (300a9cd6-8d69-403d-86e7-6d9a40d38a59):
                      a thin, cold swell, a hit, a low tail. Its hit is on the cut to the search field.
    the bass swish    a long, low cinematic swoosh from its Swooshes (ab17e5bd-6c4a-41e0-b640-55890f1b6c71; its full
                      title is in RECORD.md). Its loudest stretch begins on the cut into the fast pages.
    the camera        two recordings of cameras, "Communications, Camera, Photography, Device, Press, Button, Shoot,
                      Shutter, Click, Various" (c6ba03f7-41c2-41a7-bad4-79067df6133f) and "Communications, Camera,
                      Analogue Film Camera, Shutter Clicks 06" (c0e98960-9a53-4e7b-b624-a4473a0cee67). Between them
                      they hold 28 separate clicks; three are thin ticks with nothing after their first spike, and
                      are left out. The fast pages have 45 cuts and the turn is the 46th; each gets a click of its
                      own, its main stroke on the frame's own instant, and it is over before the next cut (the
                      pages change every two to four frames, so a click that ran on would be heard between two
                      cuts). No click is used twice as it is: the second time one comes round it is played at
                      another speed, so no two of the 46 are the same sound. Each is brought to the same loudness
                      in what a phone plays, not to the same peak: by peak the slighter ones were lost under the
                      voice and the swish. The turn takes the fullest click of all, heard whole, a little louder.
    the title riser   "Designed, Riser, Designed, Riser, Epic Build, High Energy" (8cd4a39d-3777-4e71-a4c5-718cf2394f1c):
                      seven seconds of rising air, bright, with no note of its own, so a phone plays all of it and
                      it is in no key. It starts as the film turns and stops dead on the title's first frame.
    the wheel         "Games, Casino, Gambling, Slot Machine Rolling, Stopping, 5 Reels"
                      (499c9e33-8ea0-4477-b63d-99ae5ec244a1): one recording of a slot machine's five reels rolling
                      and stopping, a real machine's sound and not one made in code, as he asked. Under each of
                      the wheel's five moves a little of the roll is heard, and on the beat the wheel stops on,
                      one reel's stop: the recording's five stops in their own order, so each move has its own.
                      Two others were measured: a ratchet whose sound is nearly all above 8,000 Hz, thin on a
                      phone, and a mouse's scroll wheel, too slight to be heard over the music.
    the title drop    two sounds on the title's first frame, heard as one blow. "Designed, Boom, Cinematic, Deep,
                      Boom, Impact" (2f0a40ab-f23a-4927-a911-1d70459d52e7) is its depth: all of it is bass, which a
                      phone's speaker does not play. So over it lies "Designed, Impact, Cinematic, Impact, Hit,
                      Slam, Smash, Collision 01" (3511fec0-8a80-4d52-ad62-bf34fa3de9b1) with its own lows taken out:
                      the crack and the body of the blow, which a phone does play.
  The library's terms: one download covers one sound in one film, and each new version given to him needs each
  sound's download asked for again.

  THE CEILING. The sum is held under the ceiling below by turning the whole mix down for a few thousandths of a
  second where it would pass it: where the swish is loudest, where the title's static, the riser and the music
  sound together, and on the title's blow. It is set so that the true peak stays where the mix's has been since
  the first cut, within a tenth of a dB.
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
SFX = os.path.join(HIS, "sfx-cut7")     # this version's own downloads of the sounds, as the library's terms ask (the nine byte for byte those of sfx-cut6)
SRC = os.path.join(HIS, "music", "Back_on_Trail.mp3")
OUTM = os.path.join(F.OUT, "cut7")                # the film with the part after the intro; cut4, cut5 and cut6 hold it as sent before, cut3m the intro alone
PICTURE = None      # the film whose picture this film's is, for --send. None: this film's own picture was joined (--join), its end being new
LAST_SENT = os.path.join(F.OUT, "cut6", "send", "purify-2.0-trailer.mp4")    # the film as last sent, to hold this film's sound against
SND = os.path.join(OUTM, "sound")
MUSIC = os.path.join(SND, "music.wav")
MIXM = os.path.join(SND, "mix.wav")
SENDM = os.path.join(OUTM, "send", "purify-2.0-trailer.mp4")
BEFORE = os.path.join(F.OUT, "cut3m", "send", "purify-2.0-trailer-intro.mp4")      # the intro as last sent, to hold the new film's intro against
PARTS = os.path.join(F.OUT, "parts")
BEAT = 0.479                    # the film's beat, in seconds
BEATS = 144                     # the film's length in beats: the intro's 100 and the 44 of the part after it
FRAMES = int(round(BEATS * BEAT * F.FPS))           # 2,069
TOTAL = int(round(BEATS * BEAT * F.SR))             # 3,310,848 samples, 68.98 s
M_BEAT = 0.472437               # his music's beat: 127.001 a minute, measured over 128 beats between two of its entries
M_FIRST = 0.1215                # where the first beat of its grid falls in the file
STRETCH = BEAT / M_BEAT         # 1.013892: how much slower it is played
CEILING = 0.83                  # the samples' ceiling: with it the mix's true peak is -0.7 dBFS (it was -0.8 from the first cut on)

# The song as the film takes it: (the film's beat a take starts on, the beat it ends on, the music's beat it starts from).
TAKES = [(0, 16, 134), (16, 42, 134), (42, 108, 0), (108, 144, 194)]
EARLY = 0.012                   # a take begins and ends this long before its beat, so the beat's own attack is whole
JOIN = 0.010                    # and is brought in and out over this long
PRE, MAIN, MID, TITLE, DIP, LAST = -14.0, -8.0, -11.0, -8.0, -12.0, -9.0       # dB from the track's own level

CUT = 604 / 30                  # the film's cut to the search field (frame 604, 20.13 s): the first drop
TITLE_ON = 1265 / 30            # the title's first frame (42.17 s): the second drop
# The single sounds: (file, the second of its own file that is laid on a moment of the film, that moment, dB at its start, dB at its end)
SOUNDS = {
    "riser": (os.path.join(SFX, "bass-riser.mp3"), 2.25, CUT, -16.0, -6.0),            # it stops on the cut to the search field
    "drop": (os.path.join(SFX, "eerie-drop.mp3"), 3.04, CUT, 2.0, 2.0),                # its hit is on that cut
    "swish": (os.path.join(SFX, "bass-swish.mp3"), 1.35, 934 / 30, -3.0, -3.0),        # its loudest stretch begins on the cut into the fast pages
    "title-riser": (os.path.join(SFX, "title-riser.mp3"), 6.98, TITLE_ON, 4.0, 4.0),   # it stops on the title's first frame
    "title-drop": (os.path.join(SFX, "title-drop.mp3"), 0.012, TITLE_ON, -8.0, -8.0),  # its blow is on that frame
    "title-hit": (os.path.join(SFX, "title-hit.mp3"), 0.033, TITLE_ON, 8.0, 8.0),      # and so is this one's crack
}
LOWS_OUT = {"title-hit": 160.0}     # a sound laid over a deep one gives up its own lows (under this, Hz), so the bass is not there twice
PHONE = 300.0                       # what a phone's speaker plays lies above this (Hz)
# The fast pages' cuts, the first frame of each hold (edit.py, Film.run_plan), and the turn, which is the 46th.
SWITCHES = [934, 938, 940, 943, 946, 949, 951, 955, 957, 960, 963, 967, 969, 972, 976, 979, 981, 984, 987, 990, 994, 996, 1000, 1004, 1006, 1008,
            1011, 1014, 1016, 1019, 1023, 1025, 1028, 1030, 1034, 1038, 1040, 1042, 1046, 1048, 1050, 1052, 1055, 1058, 1061, 1063]
CAMERAS = [os.path.join(SFX, "camera-2.mp3"), os.path.join(SFX, "camera-1.mp3")]      # the film camera first: its clicks are the fuller
THIN = 18.0                     # a click with less in it than this many samples at its own peak is a thin tick, and is left out
CLICK_LOUD = -21.0              # a click's loudest hundredth of a second in what a phone plays (dB), before its own small difference
CLICK_TOP = 0.40                # and no click's peak passes this
LEAD = 0.015                    # how much of a click is kept before its main stroke
WHEEL = os.path.join(SFX, "wheel.mp3")
WHEEL_STOPS = [124, 126, 128, 132, 136]         # the film's beats the wheel stops on (truth.py, ROLLS)
WHEEL_MOVE = 4 / 30                             # how long it takes over a move (truth.py, MOVE)
WHEEL_LOUD = -18.0              # a stop's loudest hundredth of a second in what a phone plays (dB)
WHEEL_TOP = 0.50                # and no stop's peak passes this
ROLL_UNDER = 7.0                # the roll's ticks are this far under their stop (dB)
TRACKS = list(SOUNDS) + ["camera", "wheel"]


def stem(name, folder=F.SOUND):
    """A part of the sound as whole numbers in 24 bits, two channels, at the film's length: the intro's parts are
    the intro's length and are followed by silence."""
    import wave
    w = wave.open(os.path.join(folder, name))
    if (w.getframerate(), w.getnchannels()) != (F.SR, 2) or w.getnframes() > TOTAL:
        raise SystemExit("%s is not 48 kHz stereo within the film's length" % name)
    raw = w.readframes(w.getnframes())
    if w.getsampwidth() == 2:
        x = np.frombuffer(raw, np.int16).reshape(-1, 2).astype(np.int64) << 8
    elif w.getsampwidth() == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.int64)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        x = (v - ((v & 0x800000) << 1)).reshape(-1, 2)
    else:
        raise SystemExit("%s: a sample width this does not read" % name)
    return np.concatenate([x, np.zeros((TOTAL - len(x), 2), np.int64)])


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
    out = np.zeros((TOTAL, 2))
    early, join = int(EARLY * F.SR), int(JOIN * F.SR)
    for first, last, m in TAKES:
        a = max(0, int(round(first * BEAT * F.SR)) - early)
        b = min(TOTAL, int(round(last * BEAT * F.SR)) - early)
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
    return [(3.3, PRE), (42 * b - 0.03, PRE), (42 * b, MAIN), (57 * b, MAIN), (58 * b, MID), (74 * b, MID), (85 * b, TITLE),
            (86 * b, DIP), (88 * b - 0.03, DIP), (88 * b, TITLE), (108 * b - EARLY - 0.002, TITLE), (108 * b - EARLY, LAST), (TOTAL / F.SR, LAST)]


def level():
    """The gain on every sample: up from nothing with the picture's own fade (0.2 to 3.3 s), the moves, and the last
    tenth of a second down to nothing so the film's end is clean."""
    t = np.arange(TOTAL) / F.SR
    pts = moves()
    db = np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
    g = 10 ** (db / 20)
    g *= np.clip((t - 0.2) / (3.3 - 0.2), 0, 1)
    g *= np.clip((TOTAL / F.SR - t) / 0.1, 0, 1)
    return g


def sound(name):
    """One of the single sounds at its place and its level, the film's length: (samples, 2)."""
    path, mark, moment, db0, db1 = SOUNDS[name]
    x = decoded(path)
    if name in LOWS_OUT:
        from scipy import signal
        x = signal.sosfilt(signal.butter(2, LOWS_OUT[name], btype="high", fs=F.SR, output="sos"), x, axis=0)
    on = np.flatnonzero(np.abs(x).max(axis=1) > 10 ** (-40 / 20) * np.abs(x).max())
    t = np.arange(len(x)) / F.SR
    x = x * (10 ** (np.interp(t, [on[0] / F.SR, on[-1] / F.SR], [db0, db1]) / 20))[:, None]
    out = np.zeros((TOTAL, 2))
    at = int(round((moment - mark) * F.SR))
    out[at:at + len(x)] = x[:TOTAL - at]
    return out


def clicks_in(path, before=0.004, longest=0.17):
    """The separate clicks inside a recording of a camera, loud ones only, each from just before its start, no
    longer than `longest`, with its peak brought to 1."""
    from scipy import signal
    x = decoded(path)
    loud = np.abs(x).max(axis=1)
    env = np.sqrt(signal.sosfiltfilt(signal.butter(2, 120, fs=F.SR, output="sos"), loud * loud).clip(0))
    on = env > env.max() * 10 ** (-38 / 20)
    out, i = [], 0
    while i < len(on):
        if not on[i]:
            i += 1
            continue
        j = last = i
        while j < len(on) and (on[j] or j - last < 0.045 * F.SR):
            last = j if on[j] else last
            j += 1
        a, b = max(0, i - int(before * F.SR)), min(last, i + int(longest * F.SR))
        seg = x[a:b + 1].copy()
        if np.abs(seg).max() >= 0.2 and len(seg) >= 0.025 * F.SR:
            tail = min(len(seg), int(0.025 * F.SR))
            seg[-tail:] *= np.linspace(1, 0, tail)[:, None]
            out.append(seg / np.abs(seg).max())
        i = j
    return out


def phone(x):
    """What a phone's speaker plays of a sound: what lies above 300 Hz."""
    from scipy import signal
    return signal.sosfilt(signal.butter(2, PHONE, btype="high", fs=F.SR, output="sos"), x, axis=0)


def stroke_of(c):
    """A click's main stroke: where its loudest hundredth of a second in what a phone plays begins (the first sample
    there at half that stretch's peak), and how loud that stretch is."""
    w = int(0.010 * F.SR)
    m = phone(c.mean(axis=1))
    run = np.sqrt(np.convolve(m * m, np.ones(w) / w, mode="valid"))
    i = int(run.argmax())
    seg = np.abs(c[i:i + w]).max(axis=1)
    return i + int(np.flatnonzero(seg >= 0.5 * seg.max())[0]), float(run[i])


def camera():
    """A click on each cut of the fast pages and on the turn, no two the same: (the track, what each cut was given,
    how many clicks there were to choose from, how many were found)."""
    from scipy import signal
    found = [c for path in CAMERAS for c in clicks_in(path)]
    within = lambda c: float((c.mean(axis=1) ** 2).sum())
    pool = [c for c in found if within(c) >= THIN]
    full = max(range(len(pool)), key=lambda i: within(pool[i]))         # the fullest click of all is kept for the turn
    others = [i for i in range(len(pool)) if i != full]
    rng = np.random.default_rng(34)
    order = [others[i] for i in rng.permutation(len(others))]
    out, given = np.zeros((TOTAL, 2)), []
    for k, frame in enumerate(SWITCHES):
        turn = frame == SWITCHES[-1]
        which, again = (full, 0) if turn else (order[k % len(order)], k // len(order))
        c = pool[which]
        speed = 1.0
        if again:                                       # a click come round again is played at another speed: another sound
            speed = (0.84, 1.19)[k % 2]
            c = signal.resample(c, int(round(len(c) / speed)), axis=0)
        stroke, loud = stroke_of(c)
        if turn:                                        # the turn's click is heard whole, from its first stroke
            stroke = int(np.flatnonzero(np.abs(c).max(axis=1) >= 0.5 * np.abs(c).max())[0])
            end = len(c)
        else:                                           # the others are over a hundredth of a second before the next cut
            end = min(len(c), stroke + int(round(((SWITCHES[k + 1] - frame) / 30 - 0.010) * F.SR)))
        start = max(0, stroke - int(LEAD * F.SR))
        c = c[start:end].copy()
        stroke -= start
        rise, fall = min(int(0.005 * F.SR), stroke), min(int(0.015 * F.SR), len(c))
        if rise:
            c[:rise] *= np.linspace(0, 1, rise)[:, None]
        c[-fall:] *= np.linspace(1, 0, fall)[:, None]
        gain = 10 ** ((CLICK_LOUD + float(rng.uniform(-1.5, 1.5)) + (2.0 if turn else 0.0)) / 20) / loud
        gain = min(gain, CLICK_TOP * (1.25 if turn else 1.0) / float(np.abs(c).max()))
        lean = float(rng.uniform(-0.25, 0.25))          # a little to one side or the other
        c = c * gain * np.array([1 - max(0.0, lean), 1 + min(0.0, lean)])
        at = int(round(frame / 30 * F.SR)) - stroke     # the stroke itself on the frame's own instant
        out[at:at + len(c)] += c[:TOTAL - at]
        given.append((frame, which, speed, at, len(c), stroke))
    return out, given, len(pool), len(found)


def wheel():
    """The wheel's sound, from one recording of a slot machine's five reels rolling and stopping. Under each of the
    wheel's five moves a little of the reels' roll, different ticks of it each time, beginning as the wheel begins
    to move; and one reel's stop, its blow on the beat the wheel stops on. The recording's five stops are used in
    their own order. Returns the track and, for each move, (the beat, the sample its blow is on, its peak)."""
    from scipy import signal
    x = decoded(WHEEL)
    m = x.mean(axis=1)
    env = np.sqrt(signal.sosfiltfilt(signal.butter(2, 60, fs=F.SR, output="sos"), m * m).clip(0))
    late = env.copy()
    late[:int(3.0 * F.SR)] = 0                          # the stops come after three seconds of roll
    stops = list(signal.find_peaks(late, distance=int(0.15 * F.SR), height=0.2 * late.max())[0][-5:])
    ticks = signal.find_peaks(env[:F.SR], distance=int(0.02 * F.SR), height=0.15 * env[:F.SR].max())[0]
    if len(stops) != 5 or len(ticks) < 11:
        raise SystemExit("the wheel's recording is not as it was measured")
    edge = lambda c, rise, fall: c * np.minimum(np.minimum(1, np.arange(len(c)) / rise), np.minimum(1, (len(c) - 1 - np.arange(len(c))) / fall))[:, None]
    out, given = np.zeros((TOTAL, 2)), []
    for k, beat in enumerate(WHEEL_STOPS):
        on = int(round(beat * BEAT * F.SR))
        c = edge(x[stops[k] - int(0.07 * F.SR):stops[k] + int(0.18 * F.SR)].copy(), 240, 1920)
        stroke, loud = stroke_of(c)
        gain = min(10 ** ((WHEEL_LOUD + (1.5 if k == 4 else 0.0)) / 20) / loud, WHEEL_TOP / float(np.abs(c).max()))
        out[on - stroke:on - stroke + len(c)] += c * gain
        first = ticks[1 + 2 * k] - int(0.012 * F.SR)   # a different stretch of the roll for each move
        r = edge(x[first:first + int(0.095 * F.SR)].copy(), 240, 720)
        start = on - int(round(WHEEL_MOVE * F.SR))      # the roll begins as the wheel begins to move
        out[start:start + len(r)] += r * (loud * gain * 10 ** (-ROLL_UNDER / 20) / stroke_of(r)[1])
        given.append((beat, on, float(np.abs(c).max() * gain)))
    return out, given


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
    """Everything in the sound that is neither music nor one of his sounds, as it was: the voices, his keys and four
    of the effects. The stand-in music and the stand-in rise are left out."""
    kept = [stem(n).astype(np.float64) / F.FULL for n in F.KEPT if n not in ("music.wav", "track-rise.wav")]
    keys = [stem("track-%s.wav" % k, os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL for k in F.HIS]
    return sum(kept) + sum(keys)


def mix():
    music = placed() * level()[:, None]
    tracks = {name: sound(name) for name in SOUNDS}
    tracks["camera"], given, pool, found = camera()
    tracks["wheel"], turns = wheel()
    whole = rest() + music + sum(tracks.values())
    out, gain = hold_under(whole)
    F.write24(MUSIC, as_ints(music))
    for name, x in tracks.items():
        F.write24(os.path.join(SND, "track-%s.wav" % name), as_ints(x))
    json.dump({"pool": pool, "found": found, "given": given}, open(os.path.join(SND, "camera.json"), "w"))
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
    print("the music alone: peak %.3f | the sounds' peaks: %s" % (float(np.abs(music).max()), ", ".join("%s %.3f" % (k, float(np.abs(v).max())) for k, v in tracks.items())))
    print("the camera: %d clicks found in the two recordings, %d of them kept, %d cuts given one each" % (found, pool, len(given)))
    print("the wheel: %d stops laid, their peaks %s" % (len(turns), " ".join("%.2f" % t[2] for t in turns)))


def send():
    """The film with the new sound: the picture's stream carried over untouched from the film last joined."""
    if not PICTURE:
        raise SystemExit("this film's picture is its own: use --join")
    os.makedirs(os.path.dirname(SENDM), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", PICTURE, "-i", MIXM, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", SENDM], check=True)
    print(SENDM, "%.1f MB" % (os.path.getsize(SENDM) / 1e6))


def join():
    """The copy for a phone: the picture's parts and the mix, coded once as the intro's copy was (final.py, join
    and send: the parts' colours by BT.601 out to BT.709, which the file says; CRF 18 held under 10 Mbit/s, four
    reference frames, level 4.1; AAC at 256 kbit/s; the index first). The intro's last part is taken without its
    own last frames, which are black: the part after it holds the cross on through them (truth.py)."""
    import truth as T
    intro = [line.split("'")[1] for line in open(os.path.join(PARTS, "list.txt"))]
    last = int(os.path.basename(intro[-1])[5:9])
    cut = os.path.join(PARTS, "part-%04d-to-%04d.mkv" % (last, T.FIRST))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", intro[-1], "-frames:v", str(T.FIRST - last), "-c:v", "libx264", "-preset", "ultrafast",
                    "-qp", "0", "-pix_fmt", "yuv444p", cut], check=True)             # without loss in, without loss out: the same frames
    paths = intro[:-1] + [cut, os.path.join(PARTS, "part-%04d.mkv" % T.FIRST)]
    if not all(os.path.exists(q) for q in paths):
        raise SystemExit("the picture's parts are not all there")
    listing = os.path.join(PARTS, "list-truth.txt")
    open(listing, "w").write("".join("file '%s'\n" % q for q in paths))
    os.makedirs(os.path.dirname(SENDM), exist_ok=True)
    look = ("scale=in_color_matrix=bt601:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=gbrp16le,"
            "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+lanczos,format=yuv420p")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing, "-i", MIXM, "-map", "0:v", "-map", "1:a",
                    "-vf", look, "-c:v", "libx264", "-preset", "slow", "-crf", str(F.CRF), "-maxrate", "10M", "-bufsize", "20M", "-refs", "4",
                    "-level:v", "4.1", "-pix_fmt", "yuv420p", "-r", str(F.FPS), "-colorspace", "bt709", "-color_primaries", "bt709",
                    "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", SENDM], check=True)
    print(SENDM, "%.1f MB" % (os.path.getsize(SENDM) / 1e6))


def loudness(path, a=None, b=None):
    cmd = ["ffmpeg", "-hide_banner", "-nostats"] + (["-ss", "%.3f" % a, "-t", "%.3f" % (b - a)] if a is not None else []) + ["-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"]
    err = subprocess.run(cmd, capture_output=True, text=True).stderr
    tail = err[err.rfind("Summary:"):]
    get = lambda k: float([line for line in tail.splitlines() if line.strip().startswith(k)][0].split()[1])
    return get("I:"), get("Peak:")


def bass_note(x):
    """The name of the strongest low note in a stretch of the music (above the drum's own note, which is near 50 Hz),
    at the pitch the film plays it, a quarter of a semitone under the file's."""
    if float(np.sqrt((x ** 2).mean())) < 1e-4:
        return "rest"
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 16))
    f = np.fft.rfftfreq(1 << 16, 1 / F.SR)
    low = (f > 57) & (f < 132)
    top = float(f[low][spec[low].argmax()])
    names = (("E", 81.3), ("F#", 90.1), ("G", 95.4), ("G#", 101.1), ("A", 107.1), ("A#", 113.5), ("B", 120.2), ("B", 60.1), ("C", 63.7), ("D", 71.5), ("D#", 75.7))
    return min(names, key=lambda q: abs(np.log(top / q[1])))[0]


def picture_hash(path):
    return subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-map", "0:v", "-c", "copy", "-f", "md5", "-"], capture_output=True, text=True, check=True).stdout.strip()


def frame_of(path, n):
    """Frame n of a film, grey, as numbers."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.4f" % ((n - 0.5) / F.FPS), "-i", path, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).astype(np.float32)


def picture_steps(path, last):
    """For each frame up to `last`, how much the picture changes going into it: the greatest change in the mean
    of any small patch (so that grain, which leaves a patch's mean alone, is not counted), over the whole frame
    and in the black under the picture alone. The film is read from its first frame, so a frame's number is certain."""
    w, h, side = 320, 180, 20
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-frames:v", str(last), "-vf", "scale=%d:%d:flags=area,format=gray" % (w, h),
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    step = np.diff(np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32), axis=0)
    patches = step.reshape(len(step), h // side, side, w // side, side).mean(axis=(2, 4))
    under = step[:, 164:, :].reshape(len(step), 16, w // side, side).mean(axis=(1, 3))     # rows 164 on are all in the black (it starts at 162)
    return np.r_[0.0, np.abs(patches).max(axis=(1, 2))], np.r_[0.0, np.abs(under).max(axis=1)]


def rendered(n):
    """Frame n as it was rendered, grey, from the part kept without loss that holds it."""
    paths = [line.split("'")[1] for line in open(os.path.join(PARTS, "list-truth.txt"))]
    start, path = max((int(os.path.basename(q)[5:9]), q) for q in paths if int(os.path.basename(q)[5:9]) <= n)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-frames:v", str(n - start + 1), "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw[-1920 * 1080:], np.uint8).astype(np.float32)


def picture_cuts(path, first, last):
    """The frames from `first` to `last` on which the picture changes to another one, found in the picture itself.
    The film is read from its first frame with no seek, so that a frame's number is certain."""
    w, h = 240, 135
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-frames:v", str(last + 1), "-vf", "crop=1920:864:0:108,scale=%d:%d:flags=area,format=gray" % (w, h),
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    change = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))           # change[k] is the change going into frame k + 1
    floor = float(np.median(change[first:last]))
    return [k + 1 for k in range(first - 1, last) if change[k] > 3 * floor + 1.0], floor


def names_clear():
    """No name the check sets may be the name of one of this script's own functions: a clash stops the check part
    way through, as it did once (2026-12-08, with the film already joined)."""
    import ast
    tree = ast.parse(open(os.path.abspath(__file__)).read())
    own = {n.name for n in tree.body if isinstance(n, ast.FunctionDef)}
    checks = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "check"][0]
    clash = sorted({n.id for n in ast.walk(checks) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)} & own)
    if clash:
        raise SystemExit("the check sets names that are this script's own functions: " + ", ".join(clash))


def check():
    import hashlib
    names_clear()
    from scipy import signal
    import truth as T
    fr = T.E.fr
    raw = open(SENDM, "rb").read()
    info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_type,codec_name,profile,level,width,height,nb_frames,start_time,bit_rate,"
                                      "color_space", "-of", "json", SENDM], capture_output=True, text=True, check=True).stdout)
    print("THE FILE", SENDM)
    print("  bytes %d (%.1f MB) | sha256 %s" % (len(raw), len(raw) / 1e6, hashlib.sha256(raw).hexdigest()))
    for st in info["streams"]:
        print("  stream", st)
    order = F.atoms(SENDM)
    print("  its parts in order:", order, "| the index first:", order.index("moov") < order.index("mdat"))
    frames = int([st for st in info["streams"] if st["codec_type"] == "video"][0]["nb_frames"])
    print("  %d frames: the intro's first %d as they were, then the cross held on for %d more (the intro's own last %d are black) and the part after it, %d: %s"
          % (frames, T.FIRST, T.ON_TRUTH - T.FIRST, F.FRAMES - T.FIRST, frames - T.ON_TRUTH, "as planned" if frames == FRAMES else "NOT the %d planned" % FRAMES))
    if PICTURE:
        print("  the picture's stream against the film last joined, whose picture this is: %s" % ("the same, packet for packet" if picture_hash(SENDM) == picture_hash(PICTURE) else "NOT the same"))
    else:
        print("  the picture was joined and coded for this film (its end is new): the intro's parts as they were, and the part after it as truth.py now draws it")
    psnr = lambda one, two: 10 * np.log10(255.0 ** 2 / max(1e-9, float(((one - two) ** 2).mean())))
    now, then = [], []
    for k in (60, 400, 700, 1150, 1300, 1400):
        true = rendered(k)
        now.append(psnr(frame_of(SENDM, k), true))
        then.append(psnr(frame_of(BEFORE, k), true))
    print("  the intro's picture, six of its frames against the same frames as rendered: this film %s dB; the intro as last sent %s dB (the same parts, coded the same way)"
          % (", ".join("%.1f" % v for v in now), ", ".join("%.1f" % v for v in then)))
    if not PICTURE:
        these = (1450, 1560, 1640, 1700, 1800, 1960, 1990, 2060)
        print("  the part after the intro, eight of its frames (%s) against the same frames as rendered: %s dB"
              % (", ".join(map(str, these)), ", ".join("%.1f" % psnr(frame_of(SENDM, k), rendered(k)) for k in these)))
        was, now_ = decoded(LAST_SENT), decoded(SENDM)
        m = min(len(was), len(now_))
        print("  its sound against the film as last sent: %s" % ("the same mix (the two films' sound, each decoded from its own AAC, differs by %.1f dB under the mix)"
              % (10 * np.log10(float((was[:m] ** 2).mean()) / max(1e-12, float(((was[:m] - now_[:m]) ** 2).mean())))) if open(MIXM, "rb").read() == open(os.path.join(os.path.dirname(LAST_SENT), "..", "sound", "mix.wav"), "rb").read() else "NOT the same mix"))

    load = lambda name: stem(name, SND).astype(np.float64) / F.FULL
    mixed = load("mix.wav")
    heard = decoded(SENDM)
    n = min(len(heard), TOTAL)
    a, b = mixed[:n].mean(axis=1), heard[:n].mean(axis=1)
    size = 1 << int(np.ceil(np.log2(2 * n)))
    corr = np.fft.irfft(np.fft.rfft(b, size) * np.conj(np.fft.rfft(a, size)), size)
    lag = int(np.argmax(corr))
    lag = lag - size if lag > size // 2 else lag
    print("THE SOUND")
    print("  the film's sound against the mix: %d samples apart | what the AAC coding changed: %.1f dB under the mix" % (lag, 10 * np.log10(float((mixed[:n] ** 2).mean()) / float(((heard[:n] - mixed[:n]) ** 2).mean()))))
    print("  the mix's peak %.4f | read back from the film %.4f | samples at full scale in the film: %d" % (float(np.abs(mixed).max()), float(np.abs(heard).max()), int((np.abs(heard) >= 0.9999).sum())))
    whole, tp = loudness(MIXM)
    print("  the whole mix: %.1f LUFS, true peak %.1f dBFS (the intro alone, as last sent, was %.1f LUFS)" % (whole, tp, loudness(os.path.join(F.OUT, "cut3m", "sound", "mix.wav"))[0]))

    music = load("music.wav")
    flat = music.mean(axis=1) / np.maximum(level(), 1e-4)            # the moves taken out again, to see the music evenly
    vox = stem("voices.wav").astype(np.float64) / F.FULL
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
        idx = np.concatenate([np.arange(int(a * bt * F.SR), int(b * bt * F.SR)) for a, b in ((16, 41), (44, 87), (88, 95))])
        pos = ((idx / F.SR + bt / 2) % bt) / 1e-3                       # 0 to 479 ms, the beat itself at 239.5
        prof = np.bincount(pos.astype(int), weights=rise[idx], minlength=480)[:479]
        prof = np.convolve(np.r_[prof[-3:], prof, prof[:3]], np.ones(7) / 7, mode="valid")
        near = 200 + int(prof[200:280].argmax())                         # the gathering within 40 ms of the beat
        print("  its %s attacks nearest the film's beat gather %+d ms from it" % (name, round(near - 239.5)))
    highs = band_env(4000, 12000)
    per = lambda env, a, b: db(float(np.median([sec(env, k * bt, (k + 1) * bt).mean() for k in range(a, b)])))
    print("  its highs: %.0f dB in the dark run (beats 8 to 41), %.0f dB from the drop (43 to 73), %.0f dB after the turn (74 to 87), %.0f dB at the title (88 to 95), %.0f dB in the part after the intro (100 to 135)"
          % (per(highs, 8, 42), per(highs, 43, 74), per(highs, 74, 88), per(highs, 88, 96), per(highs, 100, 136)))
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
    quietest = min(rms(sec(music, t, t + 0.05)) for t in np.arange(44 * bt, 140 * bt - 0.07, 0.01))
    print("  FROM THE DROP'S FIRST BAR TO THE LAST CHORD the music never stops: its quietest twentieth of a second from the film's beat 44 to 140 is %.0f dB (under the static, where it is turned down to %.0f dB from its own level; at the title it is %.0f dB)"
          % (db(quietest), DIP, db(rms(sec(music, 88 * bt + 0.05, 89 * bt)))))
    first_of = lambda k: bass_note(sec(flat, k * bt, (k + 1) * bt))
    print("  THE BARS. The bass's note on the first beat of each of the film's bars (the bars begin on the film's multiples of four), from beat 0: %s" % " ".join(first_of(k) for k in range(0, BEATS, 4)))
    print("  THE JOINS, three, each on the first beat of a bar: on beat 16 the dark bars go from %s to %s, as the song does; on 42 the song starts, its first bar on 44 (%s); on 108 its last eight begins (%s) where its third would (%s on 104 before it)"
          % (first_of(12), first_of(16), first_of(44), first_of(108), first_of(104)))
    print("  FROM BEAT 108 TO THE FILM'S END the music is the song's own ending in one piece (%s): its last eight bars, its last chord (%s on 136) after its own seventh bar (%s on 132), and the chord's dying away. Over the two bars before the join it measures %.1f LUFS and over the two after %.1f"
          % ("one take" if (108, BEATS, 194) in TAKES else "NOT one take", first_of(136), first_of(132), loudness(MUSIC, 100 * bt, 108 * bt)[0], loudness(MUSIC, 108 * bt, 116 * bt)[0]))
    print("  THE TITLE (frame %d, %.3f s), THE CROSS (frame %d) and the part after the intro (frame %d) each begin on the first beat of a bar: the bass's notes there are %s, %s and %s, and the song runs on under all three"
          % (fr(88), TITLE_ON, fr(96), fr(100), first_of(88), first_of(96), first_of(100)))
    drum = signal.sosfiltfilt(signal.butter(4, [35, 70], btype="band", fs=F.SR, output="sos"), flat)
    last = T.B_LAND
    print("  THE LAST CHORD (frame %d, %.3f s), on which the wheel stops: no drum after it (the drum's band is at %.0f dB over the two bars before and %.0f dB from half a beat after it). The chord is at %.0f dB in its first beat and %.0f dB in its fourth, %.0f dB in its sixth and %.0f dB in the film's last beat"
          % (fr(last), fr(last) / 30, db(rms(sec(drum, (last - 8) * bt, last * bt))), db(rms(sec(drum, (last + 0.5) * bt, (last + 4) * bt))),
             db(rms(sec(music, last * bt, (last + 1) * bt))), db(rms(sec(music, (last + 3) * bt, (last + 4) * bt))), db(rms(sec(music, (last + 5) * bt, (last + 6) * bt))), db(rms(sec(music, (BEATS - 1) * bt, BEATS * bt - 0.1)))))
    cuts = sorted({round(k * bt * 30) for k in (8, 10, 12, 14, 17, 18, 20, 22, 24, 26, 27, 29, 31, 32, 34, 36, 37, 38, 39, 40, 41, 42, 50, 57, 65, 74, 80, 85, 88, 93, 96,
                                                     100, 102, 104, 108, 110, 112, 114, 116, 118, 120, 124, 126, 128, 132, 136, 138, 140)})
    print("  the film's %d cuts and changes of part are each within %.1f ms of a beat of the music (a frame is 33.3 ms)" % (len(cuts), max(abs(1000 * (c / 30 - round(c / 30 / bt) * bt)) for c in cuts)))
    step = np.abs(np.diff(music, axis=0)).max(axis=1)
    joins = [(k * bt - EARLY) for k in (16, 42, 108)]
    print("  at the three joins the greatest step from one sample to the next is %.4f (elsewhere in the music it reaches %.4f): no click" % (max(float(sec(step, j - 0.02, j + 0.02).max()) for j in joins), float(step.max())))

    print("HOW LOUD, stretch by stretch (LUFS): the music | the voices | the two against each other in the band speech lives in (300 to 3,400 Hz)")
    sp = signal.butter(4, [300, 3400], btype="band", fs=F.SR, output="sos")
    band = lambda x, a, b: db(rms(signal.sosfilt(sp, sec(x, a, b).mean(axis=1))))
    for a, b, what in ((4 * bt, 8 * bt, "typing on the monitor"), (8 * bt, 32 * bt, "the first four broadcasts"), (32 * bt, 42 * bt, "Charlottesville and the five words"),
                       (43 * bt, 50 * bt, "the drop: typing in the search field"), (50 * bt, 57 * bt, "Google's page"), (57 * bt + 0.35, 65 * bt, "the voice under the highlight"),
                       (65 * bt, 74 * bt, "the voice under the pages"), (74 * bt, 80 * bt, "the turn, the bright layer in"), (80 * bt, 85 * bt, "Barna"),
                       (86 * bt, 88 * bt, "under the static"), (88 * bt, 96 * bt, "the title"), (96 * bt, 100 * bt, "the cross"),
                       (100 * bt, 104 * bt, "the truth"), (104 * bt, 112 * bt, "under your radar"), (112 * bt, 120 * bt, "the church"), (120 * bt, 136 * bt, "the wheel"),
                       (136 * bt, 140 * bt, "the last chord")):
        m = loudness(MUSIC, a, b)[0]
        if float(np.abs(sec(vox, a, b)).max()) > 0.003:
            print("  %-38s %6.1f | %6.1f | the voice %.0f dB over the music" % (what, m, loudness(os.path.join(F.SOUND, "voices.wav"), a, b)[0], band(vox, a, b) - band(music, a, b)))
        else:
            print("  %-38s %6.1f | none" % (what, m))

    print("THE SINGLE SOUNDS (what a phone plays is what lies above 300 Hz)")
    hp = signal.butter(2, 300, btype="high", fs=F.SR, output="sos")
    small = lambda x, a, b: db(rms(sec(signal.sosfilt(hp, x.mean(axis=1)), a, b)))
    spans = {"riser": ((17.98, 18.7), (18.7, 19.4), (19.4, 20.13)), "drop": ((17.5, 19.0), (19.0, 20.13), (20.13, 20.6), (20.6, 21.9)),
             "swish": ((30.2, 31.13), (31.13, 32.0), (32.0, 33.0), (33.0, 34.2)), "title-riser": ((35.6, 37.5), (37.5, 39.5), (39.5, 40.7), (40.7, 42.15)),
             "title-drop": ((42.17, 42.32), (42.32, 42.6), (42.6, 43.5)), "title-hit": ((42.17, 42.32), (42.32, 42.6), (42.6, 43.5))}
    for name in SOUNDS:
        x = load("track-%s.wav" % name)
        on = np.flatnonzero(np.abs(x).max(axis=1) > 10 ** (-30 / 20) * np.abs(x).max())
        a, b = on[0] / F.SR, on[-1] / F.SR
        steps = np.arange(a, max(a + 0.05, b - 0.1), 0.05)
        loud_all = max(steps, key=lambda t: rms(sec(x, t, t + 0.1)))
        loud_small = max(steps, key=lambda t: small(x, t, t + 0.2))
        print("  the %s: sounds from %.2f to %.2f s, peak %.3f | all of it loudest at %.2f s (%.0f dB), what a phone plays loudest at %.2f s (%.0f dB)"
              % (name, a, b, float(np.abs(x).max()), loud_all, db(rms(sec(x, loud_all, loud_all + 0.1))), loud_small, small(x, loud_small, loud_small + 0.2)))
        for p, q in spans[name]:
            print("     %.2f to %.2f s, what a phone plays: this sound %.0f dB, the voice %.0f dB, the music %.0f dB | all of it: this sound %.0f dB, the music %.0f dB"
                  % (p, q, small(x, p, q), small(vox, p, q), small(music, p, q), db(rms(sec(x, p, q))), db(rms(sec(music, p, q)))))
    tr = load("track-title-riser.wav")
    stop = np.flatnonzero(np.abs(tr).max(axis=1) > 0.25 * np.abs(tr).max())[-1] / F.SR
    td = load("track-title-drop.wav")
    blow = np.flatnonzero(np.abs(td).max(axis=1) > 0.1 * np.abs(td).max())[0] / F.SR
    th = load("track-title-hit.wav")
    crack = np.flatnonzero(np.abs(th).max(axis=1) > 0.25 * np.abs(th).max())[0] / F.SR
    print("  the title riser's last loud sample is at %.3f s; the deep blow starts at %.3f s and the crack over it at %.3f s; the title's first frame is at %.3f s" % (stop, blow, crack, TITLE_ON))
    print("  what a phone plays of the whole mix: %.0f dB in the quarter second before the title (the static, the riser, the music), %.0f dB in the title's first 0.15 s, %.0f dB from 0.5 to 1.5 s after it (the music)"
          % (small(mixed, TITLE_ON - 0.27, TITLE_ON - 0.02), small(mixed, TITLE_ON, TITLE_ON + 0.15), small(mixed, TITLE_ON + 0.5, TITLE_ON + 1.5)))

    print("THE CAMERA")
    cam = load("track-camera.wav")
    rec = json.load(open(os.path.join(SND, "camera.json")))
    seen, floor = picture_cuts(SENDM, SWITCHES[0], SWITCHES[-1])
    print("  the picture changes on %d frames from %d to %d, found in the film itself: %s" % (len(seen), SWITCHES[0], SWITCHES[-1], "the same frames as the clicks are laid on" if seen == SWITCHES else "NOT the frames the clicks are on: %s" % seen))
    given = rec["given"]
    strokes = [1000 * ((at + stroke) / F.SR - frame / 30) for frame, _, _, at, _, stroke in given]
    leads = [1000 * stroke / F.SR for g in given for stroke in [g[5]]]
    over = [1000 * ((at + length) / F.SR - nxt[0] / 30) for (_, _, _, at, length, _), nxt in zip(given, given[1:])]
    print("  %d clicks, one to a cut: each one's main stroke is %.2f to %.2f ms from its frame's own instant; nothing of a click is heard more than %.0f ms before its cut, and each is over %.0f ms or more before the next cut"
          % (len(given), min(strokes), max(strokes), max(leads), -max(over)))
    print("  %d separate clicks were found in the two recordings and %d kept (the others are thin ticks), so %d come round a second time, at another speed"
          % (rec["found"], rec["pool"], len(given) - rec["pool"]))
    cut = [cam[at:at + length].mean(axis=1) for _, _, _, at, length, _ in given]
    alike = 0.0
    for i in range(len(cut)):
        for j in range(i + 1, len(cut)):
            m = min(len(cut[i]), len(cut[j]), 4800)
            p, q = cut[i][:m], cut[j][:m]
            alike = max(alike, abs(float((p * q).sum())) / (np.sqrt(float((p * p).sum()) * float((q * q).sum())) + 1e-12))
    peaks = [float(np.abs(cam[at:at + length]).max()) for _, _, _, at, length, _ in given]
    print("  no two are the same sound: the two most alike are %.2f alike where 1.00 is the same | their peaks run from %.2f to %.2f" % (alike, min(peaks), max(peaks)))
    mid = signal.butter(4, [1000, 6000], btype="band", fs=F.SR, output="sos")
    w = int(0.010 * F.SR)

    def stands(track, starts):
        """How far a short sound stands out: its first hundredth of a second against the tenth of a second of
        everything else around it, from 1,000 to 6,000 Hz, where a click is heard."""
        t, e = signal.sosfilt(mid, track.mean(axis=1)), signal.sosfilt(mid, (mixed - track).mean(axis=1))
        return [db(rms(t[i:i + w])) - db(rms(e[i - 2400:i + 2400])) for i in starts]
    c_out = stands(cam, [at + stroke for _, _, _, at, _, stroke in given])
    keys = stem("track-keys-search.wav", os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL
    kmid, k_at = signal.sosfilt(mid, keys.mean(axis=1)), []
    for at, _ in {c["key"]: c for c in json.load(open(os.path.join(F.SOUND, "cues.json")))["effects"]}["keys-search"]["at"]:
        i = int(round(at * F.SR))
        k_at.append(i + int(np.abs(kmid[i:i + 1920]).argmax()) - w // 2)
    k_out = stands(keys, k_at)
    print("  how far each click stands out of everything else around it (its first hundredth of a second, 1,000 to 6,000 Hz): %.0f to %.0f dB, the middle one %.0f dB | his search keys by the same measure: %.0f to %.0f dB, the middle one %.0f dB"
          % (min(c_out), max(c_out), float(np.median(c_out)), min(k_out), max(k_out), float(np.median(k_out))))
    run = (SWITCHES[0] / 30, SWITCHES[-1] / 30)
    print("  over the fast pages the clicks measure %.1f LUFS; the voice under the pages %.1f, the music %.1f, the swish %.1f"
          % (loudness(os.path.join(SND, "track-camera.wav"), *run)[0], loudness(os.path.join(F.SOUND, "voices.wav"), *run)[0], loudness(MUSIC, *run)[0], loudness(os.path.join(SND, "track-swish.wav"), *run)[0]))
    print("  the voice under the pages, in the band speech lives in: %.0f dB over everything else there (%.0f dB over it without the clicks)"
          % (band(vox, *run) - band(mixed - vox, *run), band(vox, *run) - band(mixed - vox - cam, *run)))

    print("THE PART AFTER THE INTRO, IN THE PICTURE (found in the film itself)")
    whole_step, foot_step = picture_steps(SENDM, FRAMES)
    least = 1.0                                                      # a patch's mean has to move by this much, of 255
    here, stores = fr(T.B_HERE), fr(T.B_STORES)
    on_cards = [k for k in list(range(T.FIRST + 1, fr(T.B_FAR))) + list(range(fr(T.B_WHEEL) + 1, here)) if whole_step[k] > least]
    words_on = [T.ON_TRUTH, T.ON_ARRIVED, fr(T.B_RADAR), T.ON_YEARS, T.ON_HERMAN]
    turning = [k for beat in T.ROLLS for k in range(fr(beat) - T.MOVE + 1, fr(beat) + 1)]
    print("  on the cards the picture changes on %d frames and on no other: %s"
          % (len(on_cards), "the five on which words come on (%s) and the %d in which the wheel is turning, %d to each of its five moves, the last of them frame %d" % (", ".join(map(str, words_on)), len(turning), T.MOVE, turning[-1])
             if on_cards == sorted(words_on + turning) else "NOT as planned: %s" % on_cards))
    under = [k for k in range(fr(T.B_FAR) + 1, fr(T.B_WHEEL) + 1) if foot_step[k] > least]
    print("  under the two photographs the words change on frames %s: %s" % (under, "each line on the third beat of its picture's bar, and gone with it" if under == [T.ON_THAT, fr(T.B_NEAR), T.ON_PAST, fr(T.B_WHEEL)] else "NOT as planned"))
    print("  the picture's three cuts there (frames %d, %d, %d) change it by %.0f, %.0f and %.0f; within a photograph the greatest change from one frame to the next is %.1f, and it never stands still (the least is %.2f)"
          % (fr(T.B_FAR), fr(T.B_NEAR), fr(T.B_WHEEL), whole_step[fr(T.B_FAR)], whole_step[fr(T.B_NEAR)], whole_step[fr(T.B_WHEEL)],
             max(float(whole_step[k]) for k in list(range(fr(T.B_FAR) + 1, fr(T.B_NEAR))) + list(range(fr(T.B_NEAR) + 1, fr(T.B_WHEEL))) if k not in (T.ON_THAT, T.ON_PAST)),
             min(float(whole_step[k]) for k in list(range(fr(T.B_FAR) + 1, fr(T.B_NEAR))) + list(range(fr(T.B_NEAR) + 1, fr(T.B_WHEEL))))))

    shot = [float(whole_step[k]) for k in range(here + 1, FRAMES)]
    quiet_on = [k for k in range(here + 1, FRAMES) if whole_step[k] > 4 * float(np.median(shot)) + 1.0]
    print("  THE ANNOUNCEMENT: the cut to it (frame %d, %.3f s) changes the picture by %.0f, the heading with it; within it the one change is on frame %s: %s"
          % (here, here / 30, whole_step[here], quiet_on, "the quiet line, on the next bar's first beat" if quiet_on == [stores] else "NOT as planned (%d)" % stores))
    still = [v for k, v in zip(range(here + 1, FRAMES), shot) if k != stores]
    print("  the picture under it moves in every frame and by little: the greatest change from one frame to the next is %.2f and the least %.2f" % (max(still), min(still)))
    its = subprocess.run(["ffmpeg", "-v", "error", "-i", SENDM, "-vf", "select='gte(n\\,%d)',format=gray" % here, "-fps_mode", "passthrough", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    ends = np.frombuffer(its, np.uint8).reshape(-1, T.E.H, T.E.W).astype(np.float32)
    cx = T.HERE_CENTRE[0]
    def edge(f, rows, cols, grey):
        """Where a frame's rows cross a grey going right to left through the columns given, in parts of a pixel, from the middle."""
        strip = f[rows[0]:rows[1], cols[0]:cols[1]].mean(axis=0)[::-1]
        k = int(np.argmax(strip < grey)) if strip[0] > grey else int(np.argmax(strip > grey))
        return (cols[1] - 1 - (k - 1 + (strip[k - 1] - grey) / (strip[k - 1] - strip[k]))) - cx
    said = []
    for what, rows, cols, grow in (("the church's right wall", (800, 900), (1100, 1400), T.HERE_GROW[1]), ("the moon's right edge", (240, 340), (1380, 1640), T.HERE_GROW[0])):
        strip0 = ends[0][rows[0]:rows[1], cols[0]:cols[1]].mean(axis=0)
        between = (float(strip0.min()) + float(strip0.max())) / 2
        reach = np.array([edge(f, rows, cols, between) for f in ends])
        fit = np.polyfit(np.arange(len(reach)), np.log(reach), 1)
        said.append("%s goes from %.1f to %.1f pixels from the middle, growing by %.3f in a hundred a frame (%.3f is set) and never more than %.2f of a pixel from that one speed"
                    % (what, reach[0], reach[-1], 100 * (np.exp(fit[0]) - 1), 100 * grow, float(np.abs(reach - np.exp(np.polyval(fit, np.arange(len(reach))))).max())))
    print("  measured in the film's own %d frames of it: %s; %s" % (len(ends), said[0], said[1]))

    print("THE WORDS AGAINST THE BEAT (the part after the intro)")
    changes = [(100, "THE TRUTH"), (102, "HAS ARRIVED"), (104, "UNDER YOUR RADAR"), (108, "the number"), (110, "its source"), (112, "the church, far"), (114, "THAT ONE CHURCH"),
               (116, "the church, near"), (118, "YOU DRIVE PAST"), (120, "the wheel")] + [(beat, "the wheel stops") for beat in T.ROLLS]
    under_chord = [(T.B_HERE, "the announcement"), (T.B_STORES, "where to get it")]       # after the song's last hit: on the film's beat alone
    deep = signal.sosfiltfilt(signal.butter(4, 150, btype="low", fs=F.SR, output="sos"), flat)       # the bass and the drum
    hit = np.maximum(0, np.diff(np.sqrt(signal.sosfiltfilt(signal.butter(2, 50, fs=F.SR, output="sos"), deep * deep).clip(0)), prepend=0.0))
    late, strong = [], []
    for beat, _ in changes:
        c = int(round(beat * bt * F.SR))
        w = int(0.04 * F.SR)
        late.append(1000 * ((c - w + int(hit[c - w:c + w].argmax())) / F.SR - fr(beat) / 30))
    for beat, _ in changes + under_chord:
        strong.append("first" if beat % 4 == 0 else "third" if beat % 4 == 2 else "ANOTHER")
    off = [1000 * (fr(beat) / 30 - beat * bt) for beat, _ in changes + under_chord]
    print("  %d changes, each on the first beat of a bar (%d of them) or its third (%d): beats %s" % (len(changes + under_chord), strong.count("first"), strong.count("third"), ", ".join(str(beat) for beat, _ in changes + under_chord)))
    print("  each change's frame begins from %.1f ms before its beat to %.1f ms after (a frame is 33.3 ms); the song's low hit on that beat (its bass or its drum, where it rises fastest) sounds from %.0f ms before the frame is on to %.0f ms after, the middle one %.0f ms after: where the two differ by more than a few thousandths of a second it is the picture that comes first, by a frame or a little over"
          % (-min(off), max(off), -min(late), max(late), float(np.median(late))))
    print("  the last two (%d and %d, the announcement and its quiet line) come after the song's last hit, under the chord as it dies away: they are on the film's beat, with nothing in the song to land on"
          % (T.B_HERE, T.B_STORES))

    print("THE WHEEL'S SOUND")
    wh = load("track-wheel.wav")
    blows = [int(round(beat * bt * F.SR)) for beat in WHEEL_STOPS]
    wp = signal.sosfilt(hp, wh.mean(axis=1))
    near, roll, cutw = [], [], []
    for beat, c in zip(WHEEL_STOPS, blows):
        run10 = np.sqrt(np.convolve(wp[c - 2880:c + 2880] ** 2, np.ones(480) / 480, mode="valid"))
        near.append(1000 * ((c - 2880 + int(run10.argmax())) / F.SR - fr(beat) / 30))
        sounding = np.flatnonzero(np.abs(wh[c - 9600:c]).max(axis=1) > 0.02 * np.abs(wh[c - 9600:c + 9600]).max())
        roll.append(1000 * (9600 - int(sounding[0])) / F.SR)
        cutw.append(wh[c - 3360:c + 8640].mean(axis=1))
    same = max(abs(float((cutw[i] * cutw[j]).sum())) / np.sqrt(float((cutw[i] ** 2).sum()) * float((cutw[j] ** 2).sum())) for i in range(5) for j in range(i + 1, 5))
    w_out = stands(wh, blows)
    span = (WHEEL_STOPS[0] * bt - 0.3, WHEEL_STOPS[-1] * bt + 0.3)
    print("  five moves, on the beats the picture has (%s): each has a little of the reels' roll, beginning %.0f to %.0f ms before the stop, as the wheel begins to move, and then one reel's stop, whose loudest hundredth of a second begins %.0f to %.0f ms from the frame the wheel stops on"
          % ("the same" if WHEEL_STOPS == T.ROLLS and abs(WHEEL_MOVE - T.MOVE / F.FPS) < 1e-9 else "NOT the same", min(roll), max(roll), min(near), max(near)))
    print("  the five stops are the recording's own five, no two the same sound (the two most alike are %.2f alike); each stands %.0f to %.0f dB out of the music round it (the middle one %.0f dB; his search keys %.0f) | over the wheel's turning its sound measures %.1f LUFS and the music %.1f | in what a phone plays: the wheel %.0f dB, the music %.0f dB"
          % (same, min(w_out), max(w_out), float(np.median(w_out)), float(np.median(k_out)), loudness(os.path.join(SND, "track-wheel.wav"), *span)[0], loudness(MUSIC, *span)[0], small(wh, *span), small(music, *span)))

    print("HIS KEYS AGAINST WHAT SOUNDS AROUND THEM")
    cues = {c["key"]: c for c in json.load(open(os.path.join(F.SOUND, "cues.json")))["effects"]}
    under = music + load("track-drop.wav") + load("track-riser.wav")
    for key in F.HIS:
        track = stem("track-%s.wav" % key, os.path.join(F.CUT3, "sound")).astype(np.float64) / F.FULL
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
    elif sys.argv[1:2] == ["--join"]:
        join()
    elif sys.argv[1:2] == ["--check"]:
        check()
    else:
        raise SystemExit(__doc__)
