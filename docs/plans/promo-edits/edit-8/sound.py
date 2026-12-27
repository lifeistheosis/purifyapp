"""Promo edit 8, "Facing East": the music alone, the reference's own with its voice taken off, and nothing added. It is the
other way: since 27 December 2026 the film goes with the original audio, at his word, and edit.py copies that as it is.

  python3 -I sound.py                                     .promo/edit-8/ref/music.wav into .promo/edit-8/out/sound.wav
  python3 -I edit.py sound .promo/edit-8/out/sound.wav    lays it into both films

The music was parted from the voice on this machine with Demucs (htdemucs_ft: drums, bass and the rest together, the voice
left out), and starts where the reference's does, so that the drop falls on the drop. Two things are done to it. The bed
under the opening was mixed to lie beneath a voice; with the voice gone it is lifted, until the music itself comes in. And
the whole is held under full scale, which the reference's own file goes over.
"""
import os

import numpy as np
import soundfile as sf
from scipy.ndimage import minimum_filter1d
from scipy.signal import resample_poly

WORK = os.path.join(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..")), ".promo", "edit-8")
RATE, LONG = 48000, 573 / 20
LIFT, UNTIL, OVER = 5.0, 8.17, .06          # how many decibels the bed is lifted; the second the music comes in; how long the lift takes to go
DOWN, CEILING = 2.5, -2.0                   # how far the whole is lowered, and the highest a peak may stand, in decibels:
                                            # AAC adds up to 1.2 to a peak when it is coded, so the ceiling leaves room for that


def times(db):
    return 10 ** (db / 20)


def peaks(x):
    """How high the sound stands at each sample, between the samples too."""
    y = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)
    return y[:len(y) // 4 * 4].reshape(-1, 4).max(1)[:len(x)]


def held(x, near=.030):
    """The sound with no peak above the ceiling: turned down smoothly a little before each and up again after it."""
    n = int(near * RATE) | 1
    need = np.minimum(1, times(CEILING - .1) / np.maximum(peaks(x), 1e-9))
    w = np.hanning(n + 2)[1:-1]
    g = np.convolve(np.pad(minimum_filter1d(need, n), n // 2, mode="edge"), w / w.sum(), "valid")
    return x * g[:, None], g


if __name__ == "__main__":
    x, rate = sf.read(os.path.join(WORK, "ref", "music.wav"), dtype="float64", always_2d=True)
    x = resample_poly(x, 160, 147, axis=0) if rate == 44100 else x
    n = round(LONG * RATE)
    x = np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]
    t = np.arange(n) / RATE
    x = x * times(LIFT * np.clip((UNTIL - t) / OVER, 0, 1) - DOWN)[:, None]
    x, g = held(x)
    x[-480:] *= np.linspace(1, 0, 480)[:, None]
    sf.write(os.path.join(WORK, "out", "sound.wav"), x, RATE, subtype="PCM_24")
    print("%.3f s, highest peak %.2f dB, turned down at most %.1f dB, for %.1f s in all" % (n / RATE, 20 * np.log10(peaks(x).max()), -20 * np.log10(g.min()), (g < .98).sum() / RATE))
