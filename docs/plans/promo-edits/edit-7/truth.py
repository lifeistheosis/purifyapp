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

On the stills, the same day: "This is good, but when it says learn about blank on the Purify app, that's gonna
change sporadically. Like it's gonna like a slot wheel machine type of transition. So learn about the church
Christ founded would be the end, right? So first it's gonna show learn about. The church that made the Bible, the
church that preserved the Gospels, the church that's 2,000 years old, or like the official year, of course, or
like 2,000, you know, and then the official year. Pretty much like what we have now minus 33, and then put a plus
just in case you see in the future. And I don't know, like another interesting hook. The church that preserved
Christianity, the church that made Christianity, the church that died for Christianity, and then put like the
church Christ founded at the end."

  python3 docs/plans/promo-edits/edit-7/truth.py

Writes seven stills to .promo/edit-7/out/stills (18 to 24, after the intro's seventeen) and lays them on one board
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

  THE WHEEL. LEARN ABOUT THE CHURCH and ON THE PURIFY APP stand still, and the line between them turns as a slot
  machine's wheel does: his six lines, each rolling up and out as the next rolls in, and the seventh, CHRIST
  FOUNDED, is where it stops. The lines are his own words. So that every line fits the frame at one size, THE
  CHURCH is set once above the wheel and each line of the wheel starts at THAT. The age is the year these were
  made less 33, with a plus after it, as he asked, so that it stays true in later years. In the film the wheel
  will move at one steady speed and stop dead: nothing springs and nothing settles (his rule, "No bounce"). The
  still of the wheel turning carries that speed as a soft smear down the letters.

Nothing here moves, so there is nothing for the rule on movement to read; the film of this part will cut on the
beat, as he asked ("We don't need to be too big on transitions"), the wheel being the one movement in it.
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
AGE = MADE.year - 33                            # "what we have now minus 33", with a plus after it
STEM, LAST = "LEARN ABOUT THE CHURCH", "ON THE PURIFY APP"
WHEEL = ["THAT MADE THE BIBLE", "THAT PRESERVED THE GOSPELS", "THAT IS %s+ YEARS OLD" % format(AGE, ","), "THAT PRESERVED CHRISTIANITY",
         "THAT MADE CHRISTIANITY", "THAT DIED FOR CHRISTIANITY", "CHRIST FOUNDED"]      # his lines, in his order; the last is where it stops
PITCH = 112                                     # from one line of the wheel to the next, in pixels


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


def wheel(at):
    """LEARN ABOUT THE CHURCH / a line of the wheel / ON THE PURIFY APP.

    at: which line stands in the window, counted from 0; 2.55 is a little over half way from the third to the
    fourth. Between two lines both are seen in part, through a window one line high whose edges are soft, and
    the wheel's speed is drawn down the letters."""
    fixed = np.zeros((E.H, E.W), np.float32)
    E.put(fixed, E.words(STEM, 500, SMALL, tracking=11), E.W / 2, E.H / 2 - PITCH - 6, QUIET)
    E.put(fixed, E.words(LAST, 500, SMALL, tracking=11), E.W / 2, E.H / 2 + PITCH + 6, QUIET)
    reel = np.zeros((E.H, E.W), np.float32)
    for k, line in enumerate(WHEEL):
        y = E.H / 2 + (k - at) * PITCH
        if abs(y - E.H / 2) < PITCH:
            m = E.words(line, 600, 72, tracking=13)
            if m.shape[1] > E.W - 240:
                raise SystemExit("a line of the wheel is too wide for the frame: " + line)
            E.put(reel, m, E.W / 2, y, BRIGHT)
    if abs(at - round(at)) > 1e-6:
        reel = cv2.blur(reel, (1, 23))                            # a steady 22 pixels a frame, as the shutter sees it
    yy = np.arange(E.H, dtype=np.float32)[:, None]
    half = PITCH / 2
    reel *= E.ramp(E.H / 2 - half - 6, E.H / 2 - half + 20, yy) * (1 - E.ramp(E.H / 2 + half - 20, E.H / 2 + half + 6, yy))
    return fixed + reel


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
    E.save("22-the-wheel", card(wheel(0.0), 57.5))
    E.save("23-it-turns", card(wheel(2.55), 60.0))
    E.save("24-christ-founded", card(wheel(len(WHEEL) - 1.0), 63.2))
    silver = float(E.SILVER[0])
    print("%d years from the landing to the day these were made | the Church's age as set: %s+" % (YEARS, format(AGE, ",")))
    print("contrast on the black: the quiet words %.1f to 1, the bright ones and the two lines under the photographs %.1f to 1 (4.5 is the least)"
          % (contrast(silver * QUIET, 0.0), contrast(silver, 0.0)))


ROWS = [
    ("18-the-truth", "0:48", "The truth has arrived",
     "Straight after the cross. The song starts again from its first beat, loud, and these words cut in with it. Set like the title: quiet words and one bright one."),
    ("19-under-your-radar", "0:50", "%d years" % YEARS,
     "Your line with the number filled in. St Herman and the monks landed at Kodiak on 24 September 1794. The small line says where the number comes from, so nobody has to guess."),
    ("20-that-one-church", "0:54", "That one church",
     "The first colour in the film: gold domes over an ordinary street, after 48 seconds of grey. A free photo standing in for now."),
    ("21-you-drive-past", "0:56", "You drive past",
     "The same church, right beside you. In the film this slides past as it does from a car window."),
    ("22-the-wheel", "0:57", "The wheel starts",
     "LEARN ABOUT THE CHURCH and ON THE PURIFY APP stay still. Only the line between them turns, like a slot wheel: your six lines, one every two beats."),
    ("23-it-turns", "1:00", "It turns",
     "Each line rolls up and out as the next rolls in, at one steady speed, and stops dead. No bounce at the stop."),
    ("24-christ-founded", "1:03", "It lands",
     "The last line, CHRIST FOUNDED, lands on the beat where the song lifts, and holds to the end."),
]
FOOT = ("The wheel's lines, in your order: that made the Bible · that preserved the Gospels · that is %s+ years old · that preserved Christianity · "
        "that made Christianity · that died for Christianity · Christ founded. The age is this year less 33, with the plus so it stays true. "
        "The church is Holy Virgin Cathedral in San Francisco; the two photos are by Eugene Zelenko (Wikimedia Commons, CC BY-SA 4.0) and need "
        "that credit in the post's caption." % format(AGE, ","))


if __name__ == "__main__":
    stills()
    B.board(4, "The truth", "Part 5 · 0:48 to 1:07 · straight after the cross", ROWS, FOOT, whole=True)
