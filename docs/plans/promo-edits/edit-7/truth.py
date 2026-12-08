"""Promo edit 7, the part after the intro: stills of "the truth", for his yes before anything moves.

His words, 2026-12-08: "instead of the intro, right, and that's the end, it should transition and play the
beginning of the MP3. So it starts off really high, as if it's transitioning into the next segment ... And you
should pop up text on the screen, right? That says something like, the truth has arrived. And then put like, the
truth has been under your radar for blank. And then the blank, you're going to input how many years it's been
since St. Hermit of Alaska actually arrived in America. And then you're going to put that one church you see
driving by the street. And then you're going to put a photo of like the Google Maps photo of a church, of an
Orthodox church, and like you're driving past it. And then I'd say learn about the church Christ founded on Purify
app or something like that. Start off with screen grabs, and then show me it. We don't need to be too big on
transitions for this one."

  python3 docs/plans/promo-edits/edit-7/truth.py

Writes five stills to .promo/edit-7/out/stills (18 to 22, after the intro's seventeen) and lays them on one board
to read on a phone, .promo/edit-7/out/board-4.jpg. Nothing moves yet and no sound is made.

What is on them, and why:

  THE WORDS are his, in capitals as the title is set, in the title's own type and silver: quiet words and one
  bright one. They are set larger than the title's small words, because here every word has to be read on a phone.

  THE NUMBER. The monks of the Valaam mission, St Herman among them, landed at Kodiak on 24 September 1794 by the
  Church's calendar, 5 October by the civil one (the app's own history of the mission, data/history/
  alaska-mission.json, and the Orthodox Church in America's history, chapter 1). That is 232 years on the day
  these were made, and 233 from 5 October 2027. A small line under the number says where it comes from. The number
  is set no larger than the title's name and never alone: his word of 2026-11-30 is against a big lone figure.

  THE CHURCH. He asked for Google's Street View photo of a church. Google's own rules for its pictures say Street
  View may be used in a film or an online video only where it is filmed as someone uses it on a device, with a
  request made to Google first, and that its pictures may not be taken out of Google Maps, and its picture tiles
  are refused from this machine. So the stills use two photographs that are free to use with a credit, standing
  in: Holy Virgin Cathedral on Geary Boulevard in San Francisco, seen down the street and then from beside it, by
  Eugene Zelenko (Wikimedia Commons, 21 January 2007, CC BY-SA 4.0). They are kept outside git in
  .promo/edit-7/street. A neighbour's sign with a telephone number, low in the second photograph, is outside the
  part shown. Their words stand in the black under the picture, where a film sets its words, so nothing lies over
  the church and the words are read on black.

  COLOUR. The intro is grey from its first frame to its last. The church is the first colour in the film.

Nothing here moves, so there is nothing for the rule on movement to read; the film of this part will cut on the
beat, as he asked ("We don't need to be too big on transitions").
"""
import datetime
import os
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import board as B  # noqa: E402  (the storyboard's own board, as the intro's three were laid)
import edit as E  # noqa: E402  (the film's own type, silver, grain and bars)

STREET = os.path.join(E.WORK, "street")
LANDED = datetime.date(1794, 10, 5)             # 24 September 1794 by the Church's calendar
MADE = datetime.date(2026, 12, 8)
YEARS = MADE.year - LANDED.year - ((MADE.month, MADE.day) < (LANDED.month, LANDED.day))
QUIET, BRIGHT = 0.74, 1.0                       # the title's two strengths of silver
SMALL, LARGE = 44, 112                          # the quiet words and the bright ones, in pixels of a 1920 frame


def stack(lines, gap=6):
    """Lines of words one under another, centred in the frame: (words, weight, size, tracking, strength)."""
    made = [(E.words(text, weight, size, tracking=tr), strength) for text, weight, size, tr, strength in lines]
    canvas = np.zeros((E.H, E.W), np.float32)
    y = E.H / 2 - (sum(m.shape[0] for m, _ in made) + gap * (len(made) - 1)) / 2
    for m, strength in made:
        if m.shape[1] > E.W - 240:
            raise SystemExit("a line is too wide for the frame: %d" % m.shape[1])
        E.put(canvas, m, E.W / 2, y + m.shape[0] / 2, strength)
        y += m.shape[0] + gap
    return canvas


def card(mask, t):
    """Words on the film's black, with the title's own soft light round them."""
    pic = np.zeros((E.H, E.W, 3), np.float32)
    pic += (mask + E.gauss(mask, 16) * 0.55)[..., None] * E.SILVER
    return E.finish(pic, t, grain=0.012, mark=False)


def street(name, top, t, caption):
    """A photograph of the street in the film's frame, with its line of words in the black under the picture,
    where a film sets its words: nothing lies over the church, and the words are read on black.

    top: the row of the photograph that the picture starts at (the film's picture is 864 rows of the 1,440)."""
    photo = cv2.imread(os.path.join(STREET, name), cv2.IMREAD_COLOR)
    if photo is None or photo.shape[1] != E.W:
        raise SystemExit("missing or misshapen photograph: " + name)
    pic = np.zeros((E.H, E.W, 3), np.float32)
    pic[E.TOP:E.BOT] = photo[top:top + E.BOT - E.TOP].astype(np.float32) / 255.0
    grey = (pic * np.array([0.114, 0.587, 0.299], np.float32)).sum(axis=2, keepdims=True)
    pic = grey + (pic - grey) * 0.82                              # a little of its colour given up to the film's dark
    pic = np.clip(pic * 0.86, 0, 1) ** 1.12
    pic = E.oval(pic, 0.8)
    out = E.finish(pic, t, grain=0.016, mark=True).astype(np.float32) / 255.0
    words = np.zeros((E.H, E.W), np.float32)
    E.put(words, E.words(caption, 600, 56, tracking=14), E.W / 2, (E.BOT + E.H) / 2 - 2, 1.0)
    out += (words + E.gauss(words, 12) * 0.35)[..., None] * E.SILVER
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


def contrast(ink, ground):
    """The contrast of two greys given as shown on a screen (0 to 1), as the web's rule measures it."""
    lum = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    a, b = sorted((lum(ink), lum(ground)), reverse=True)
    return (a + 0.05) / (b + 0.05)


def stills():
    truth = E.title_line([("THE", 500, SMALL, 11), ("TRUTH", 600, LARGE, 22), ("HAS ARRIVED", 500, SMALL, 11)])
    E.save("18-the-truth", card(truth, 48.0))
    radar = stack([("THE TRUTH HAS BEEN UNDER YOUR RADAR FOR", 500, SMALL, 11, QUIET),
                   ("%d YEARS" % YEARS, 600, LARGE, 22, BRIGHT),
                   ("ST HERMAN OF ALASKA LANDED AT KODIAK IN 1794", 500, 32, 9, QUIET)])
    E.save("19-under-your-radar", card(radar, 50.0))
    E.save("20-that-one-church", street("holy-virgin-5.jpg", 396, 54.0, "THAT ONE CHURCH"))
    E.save("21-you-drive-past", street("holy-virgin-4.jpg", 0, 57.0, "YOU DRIVE PAST"))
    learn = stack([("LEARN ABOUT", 500, SMALL, 11, QUIET),
                   ("THE CHURCH CHRIST FOUNDED", 600, 76, 14, BRIGHT),
                   ("ON THE PURIFY APP", 500, SMALL, 11, QUIET)], gap=14)
    E.save("22-learn", card(learn, 61.0))
    silver = float(E.SILVER[0])
    print("%d years from the landing to the day these were made" % YEARS)
    print("contrast on the black: the quiet words %.1f to 1, the bright ones and the two lines under the photographs %.1f to 1 (4.5 is the least)"
          % (contrast(silver * QUIET, 0.0), contrast(silver, 0.0)))


ROWS = [
    ("18-the-truth", "0:48", "The truth has arrived",
     "Straight after the cross. The song starts again from its first beat, loud, and these words cut in with it. Set like the title: quiet words and one bright one."),
    ("19-under-your-radar", "0:50", "%d years" % YEARS,
     "Your line with the number filled in. St Herman and the monks landed at Kodiak on 24 September 1794. The small line says where the number comes from, so nobody has to guess."),
    ("20-that-one-church", "0:54", "That one church",
     "The first colour in the film: gold domes over an ordinary street, after 48 seconds of grey. A free photo standing in for now."),
    ("21-you-drive-past", "0:57", "You drive past",
     "The same church, right beside you. In the film this slides past as it does from a car window."),
    ("22-learn", "1:01", "The invitation",
     "Your closing line. The app's own screens can follow from here, or the trailer can end on it."),
]
FOOT = ("Plain cuts on the beat, nothing fancy between them. The church is Holy Virgin Cathedral in San Francisco; the two photos are by Eugene Zelenko "
        "(Wikimedia Commons, CC BY-SA 4.0) and need that credit in the post's caption. Google's Street View is not used: Google does not allow its "
        "pictures outside Google Maps.")


if __name__ == "__main__":
    stills()
    B.board(4, "The truth", "Part 5 · 0:48 to 1:05 · straight after the cross", ROWS, FOOT, whole=True)
