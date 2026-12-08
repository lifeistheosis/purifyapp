"""Promo edit 7, the part after the intro: "the truth". Its stills, and then its picture.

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

And on two of those lines, which this chat had named to him as open to being read as "made it up": "Well, I
wouldn't do the creed because a lot of people don't even know what the creed is. That gave you the Bible's fine.
We could just put that preserved Christianity." So the wheel has five lines and then the last.

On the part as first built, the same day: "you cut off the audio too much to the point where the audio just like
resets and it doesn't sound good ... the transition to the outro, it's still like you could tell the audio just
comes in out of nowhere. It's too loud. If you can, when the words change, try and time that to the beat if you
can. But obviously, fix the audio first so it's smooth, seamless, and then time it to it." The song now runs on
without a restart (music.py), and every change of words here is on one of its strong beats.

And on the film's end, the same day: "At like 0.6 to 0.8, switch it to show the version 2.0 update announcement on
the app, but like just make it look good visually. Since we're using this landscape type of ratio, I want you to
just show like a portrait mode come up. I want you to show like a landscape type of announcement with the banner
photo." Read here as: at about 1:06 the film goes to the app's announcement of 2.0, and since the film is wide it
is not the app's upright screen that comes up but the announcement laid out wide, with the release's picture.
Drawn as a still for his yes first; the film is built with it after.

  python3 docs/plans/promo-edits/edit-7/truth.py --part      the part's picture, every frame, kept without loss
                                                             beside the intro's parts (.promo/edit-7/out/parts)
  python3 docs/plans/promo-edits/edit-7/truth.py --stills    eight frames of it as stills, and a board of them
  python3 docs/plans/promo-edits/edit-7/truth.py --frames 1445 1700 ...     any frames, to look at

The sound and the join into one film with the intro are music.py's.

What is on screen, and why:

  THE WORDS are his, in capitals as the title is set, in the title's own type and silver: quiet words and one
  bright one. They are set larger than the title's small words, because here every word has to be read on a phone.
  They come on by cuts, a few words at a time, each on a strong beat of the song: the first beat of one of its
  bars, where its bass takes a new note, or the third, where its drum is. Nothing grows and nothing settles.

  THE NUMBER. The monks of the Valaam mission, St Herman among them, landed at Kodiak on 24 September 1794 by the
  Church's calendar, 5 October by the civil one (the app's own history of the mission, data/history/
  alaska-mission.json, and the Orthodox Church in America's history, chapter 1). That is 232 years on the day
  this was made, and 233 from 5 October 2027. A small line under the number says where it comes from. The number
  is set no larger than the title's name and never alone: his word of 2026-11-30 is against a big lone figure.

  THE CHURCH. He asked for Google's Street View photo of a church. Google's own rules for its pictures say Street
  View may be used in a film or an online video only where it is filmed as someone uses it on a device, with a
  request made to Google first, and that its pictures may not be taken out of Google Maps, and its picture tiles
  are refused from this machine. So two photographs that are free to use with a credit stand in: Holy Virgin
  Cathedral on Geary Boulevard in San Francisco, seen down the street and then from beside it, by Eugene Zelenko
  (Wikimedia Commons, 21 January 2007, CC BY-SA 4.0). They are kept outside git in .promo/edit-7/street. A
  neighbour's sign with a telephone number, low in the second photograph, is outside the part shown. Their words
  stand in the black under the picture, where a film sets its words, so nothing lies over the church.

  THE DRIVE. Each photograph moves as a scene, as his word on edit 6 asks ("3d depth map effects is what makes the
  edit look insane"): how near each point is was found once on this machine (Depth Anything V2 small, Apache-2.0,
  its ONNX file on the processor), and what is near moves faster than what is far. Down the street the car comes
  on: the roofs grow a little faster than the domes. Beside the church it passes: the house at the kerb goes by
  quickly, the domes slowly, the sky hardly. Each depth keeps one speed from the shot's first frame to its last.

  COLOUR. The intro is grey from its first frame to its last. The church is the first colour in the film.

  THE WHEEL. LEARN ABOUT THE CHURCH and ON THE PURIFY APP stand still, and the line between them turns as a slot
  machine's wheel does: his five lines, each rolling up and out as the next rolls in, and the sixth, CHRIST
  FOUNDED, is where it stops. So that every line fits the frame at one size, THE CHURCH is set once above the
  wheel and each line of the wheel starts at THAT. The age is the year this was made less 33, with a plus after
  it, as he asked, so that it stays true in later years. The wheel takes four frames from one line to the next,
  at one speed, and stops dead on the beat: nothing overruns and nothing comes back (his rule, "No bounce"). The
  frames in which it is moving carry that speed as a soft smear down the letters. It turns quickly through its
  middle lines and more slowly to its last, as a wheel does that is coming to rest.

  THE ANNOUNCEMENT. The app announces 2.0 at the head of What's new: the release's picture, his moonlit church
  (lib/whatsNew/banner.ts; his word of 2026-12-05, "this is gonna be the banner for our new update also v2.0"),
  and under it the heading "Purify 2.0 is here." (whatsnew.isHere). On a phone the picture is 16:9 and the words
  stand under it. The film's frame is 16:9 too, so here the picture fills it to its edges, cut from his full-size
  copy exactly as the app cuts it, and the heading stands on the open sky to the left of the church, in the app's
  own letters (DM Sans, bold, close set, with its full stop) and not the film's capitals: it is the app speaking.
  One quiet line under it says where to get it, in the story cards' own words (his yes of 2026-12-02). The words
  are set for a phone held upright, where the frame is as wide as the screen: the heading is 26 points there and
  the quiet line 9. Every other frame of the film is held between black bars; the last picture is the one that
  fills the screen. The picture moves as a scene, as the photographs do, but by another way: found by depth, the
  church and the ground it stands on are cut out whole and come on a little faster than the moon and the hills,
  each piece at its one speed. Nothing in the picture is redrawn and nothing bends: the first way tried, which
  moved every point by its own depth, bent the cross, and was thrown out. The first frame is the picture as it is.

  ON THE SONG. The song runs on from the intro without a break, and the film's beats that are multiples of four
  are the first beats of its bars (music.py has how that was found). The intro's own last frames are black; here
  the cross is held on through them instead, to beat 100. Then, each on the first beat of a bar: THE TRUTH (100,
  where the song's bass goes to B), UNDER YOUR RADAR (104), the number (108, where the song starts its eight
  bars again), the church down the street (112) and beside it (116), the wheel (120). The wheel stops on CHRIST
  FOUNDED on beat 136, which is the song's own last chord, struck where its last bar would have begun. The chord
  is held and dies away by itself: on its bar's third beat (138, 1:06) the film cuts to the announcement, on the
  next bar's first (140) the quiet line comes on, and the film ends on beat 144.
"""
import datetime
import os
import subprocess
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import board as B  # noqa: E402  (the storyboard's own board, as the intro's three were laid)
import edit as E  # noqa: E402  (the film's own type, silver, grain and bars)

STREET = os.path.join(E.WORK, "street")
DEPTH = os.path.join(E.WORK, "depth")
LANDED = datetime.date(1794, 10, 5)             # 24 September 1794 by the Church's calendar
MADE = datetime.date(2026, 12, 8)
YEARS = MADE.year - LANDED.year - ((MADE.month, MADE.day) < (LANDED.month, LANDED.day))
AGE = MADE.year - 33                            # "what we have now minus 33", with a plus after it
QUIET, BRIGHT = 0.72, 1.0                       # the title's two strengths of silver
SMALL, LARGE = 44, 112                          # the quiet words and the bright ones, in pixels of a 1920 frame
STEM, LAST = "LEARN ABOUT THE CHURCH", "ON THE PURIFY APP"
WHEEL = ["THAT GAVE YOU THE BIBLE", "THAT PRESERVED THE GOSPELS", "THAT IS %s+ YEARS OLD" % format(AGE, ","), "THAT PRESERVED CHRISTIANITY",
         "THAT DIED FOR CHRISTIANITY", "CHRIST FOUNDED"]      # his lines, in his order; the last is where it stops
PITCH = 112                                     # from one line of the wheel to the next, in pixels
TALL = E.BOT - E.TOP                            # the picture between the film's black bars: 864 rows

# The part on the film's beats. The song runs on under it, and a multiple of four is the first beat of one of its bars.
B_TRUTH, B_RADAR, B_FAR, B_NEAR, B_WHEEL, B_LAND, B_END = 100, 104, 112, 116, 120, 136, 144
FIRST, END = E.fr(E.B_END) - 8, E.fr(B_END)     # the intro's own last eight frames are black: the cross is held on from there
ON_TRUTH, ON_ARRIVED = E.fr(B_TRUTH), E.fr(102) # THE TRUTH on a bar's first beat, HAS ARRIVED on its third
ON_YEARS, ON_HERMAN = E.fr(108), E.fr(110)      # the number where the song begins its eight bars again, then where it comes from
ON_THAT, ON_PAST = E.fr(114), E.fr(118)         # each photograph's words, on the third beat of its bar
ROLLS = [124, 126, 128, 132, B_LAND]            # the beats the wheel stops on: its second line to its last
MOVE = 4                                        # frames from one line to the next
CUTS = [B_TRUTH, B_RADAR, B_FAR, B_NEAR, B_WHEEL]      # where the picture changes to another

# The announcement the film ends on: the app's own, for 2.0, laid out for a wide frame.
B_HERE, B_STORES = 138, 140                     # the cut to it, on the third beat of the last chord's bar; its second line on the next bar's first
BANNER = os.path.join(E.ROOT, "docs", "plans", "v2.0", "update-images", "banner-2.0-original.jpg")     # his picture as he sent it, 2400 by 1792
BANNER_TOP, BANNER_ROWS = 198, 1350             # the 16:9 the app cuts from it (public/whats-new/2.0/banner.webp): its whole width, from this row
HEAD = ("Purify 2.0", "is here.")               # the app's own words for the release (whatsnew.isHere, with the name What's new gives it)
STORES = "Out now on iOS and Android"           # the story cards' own foot (his yes of 2026-12-02)
HEAD_SIZE, STORES_SIZE = 126, 44                # in pixels of a 1920 frame: 26 and 9 points on a phone held upright
HEAD_AT, STORES_AT = (134, 318, 450), (140, 534)        # where each line starts, and the row its letters stand on
HERE_CENTRE = (960.0, 600.0)                    # the point the camera comes on toward: the church's middle
HERE_GROW = (0.00023, 0.00068)                  # what the sky and the church each grow by, each frame: 2 and 6 in a hundred over the shot
GROUND = (1020, 1056)                           # the rows in which the ground the church stands on begins, across the picture's foot

# How each photograph moves. top: the row of the photograph its shown part starts at. zoom, corner: where the
# shown part stands at the shot's first frame. grow: what a far point and a near one grow by each frame, about
# `centre`. slide: how far a far point and a near one go to the right each frame. floor: everything farther than
# this is taken to be this far (beside the church that is the sky, which has nothing in it to be seen moving, so
# the domes and the sky go by as one and no cross is torn against it).
SHOTS = {
    "far": dict(name="holy-virgin-5.jpg", top=396, zoom=1.0, corner=(0.0, 0.0), centre=(897.0, 266.0), grow=(0.0005, 0.0016), slide=(0.0, 0.0), floor=0.0),
    "near": dict(name="holy-virgin-4.jpg", top=0, zoom=1.10, corner=(175.0, 0.0), centre=(0.0, 0.0), grow=(0.0, 0.0), slide=(1.7, 3.2), floor=0.62),
}
_KEPT = {}


def kept(key, make):
    if key not in _KEPT:
        _KEPT[key] = make()
    return _KEPT[key]


# ------------------------------------------------------------------ the words
def line_parts(parts):
    """A line set small, large, small on one baseline as the title is (edit.py, title_line), each of its parts on
    a canvas of its own, so that a part can come on without the others moving."""
    made = [(E.words(txt, wt, size, tracking=tr), size) for txt, wt, size, tr in parts]
    gap = 26
    total = sum(m.shape[1] for m, _ in made) + gap * (len(made) - 1)
    asc = max(E.font(600, size).getmetrics()[0] for _, size in made)
    out, x = [], E.W / 2 - total / 2
    for (m, size), (_, wt, _, _) in zip(made, parts):
        canvas = np.zeros((E.H, E.W), np.float32)
        a = E.font(wt, size).getmetrics()[0]
        E.put(canvas, m, x + m.shape[1] / 2, E.H / 2 - 18 + (asc - a) + m.shape[0] / 2 - asc / 2, BRIGHT if size > 60 else QUIET)
        out.append(canvas)
        x += m.shape[1] + gap
    return out


def rows(lines, gap=6):
    """Lines of words one under another, centred in the frame, each on a canvas of its own:
    (words, weight, size, tracking, strength)."""
    made = [(E.words(text, weight, size, tracking=tr), strength) for text, weight, size, tr, strength in lines]
    out, y = [], E.H / 2 - (sum(m.shape[0] for m, _ in made) + gap * (len(made) - 1)) / 2
    for m, strength in made:
        if m.shape[1] > E.W - 240:
            raise SystemExit("a line is too wide for the frame: %d" % m.shape[1])
        canvas = np.zeros((E.H, E.W), np.float32)
        E.put(canvas, m, E.W / 2, y + m.shape[0] / 2, strength)
        out.append(canvas)
        y += m.shape[0] + gap
    return out


def card(mask, t):
    """Words on the film's black, with the title's own soft light round them."""
    pic = np.zeros((E.H, E.W, 3), np.float32)
    pic += (mask + E.gauss(mask, 16) * 0.55)[..., None] * E.SILVER
    return E.finish(pic, t, grain=0.012, mark=False)


def wheel(at, line=True, foot=True):
    """LEARN ABOUT THE CHURCH / a line of the wheel / ON THE PURIFY APP.

    at: which line stands in the window, counted from 0; 2.6 is six tenths of the way from the third to the
    fourth. Between two lines both are seen in part, through a window one line high whose edges are soft, and
    the wheel's speed is drawn down the letters."""
    fixed = np.zeros((E.H, E.W), np.float32)
    E.put(fixed, E.words(STEM, 500, SMALL, tracking=11), E.W / 2, E.H / 2 - PITCH - 6, QUIET)
    if foot:
        E.put(fixed, E.words(LAST, 500, SMALL, tracking=11), E.W / 2, E.H / 2 + PITCH + 6, QUIET)
    if not line:
        return fixed
    reel = np.zeros((E.H, E.W), np.float32)
    for k, words in enumerate(WHEEL):
        y = E.H / 2 + (k - at) * PITCH
        if abs(y - E.H / 2) < PITCH:
            m = kept("wheel-%d" % k, lambda: E.words(words, 600, 72, tracking=13))
            if m.shape[1] > E.W - 240:
                raise SystemExit("a line of the wheel is too wide for the frame: " + words)
            E.put(reel, m, E.W / 2, y, BRIGHT)
    if abs(at - round(at)) > 1e-6:
        reel = cv2.blur(reel, (1, 14))                            # half of a frame's travel (28 pixels), as a shutter sees it
    yy = np.arange(E.H, dtype=np.float32)[:, None]
    half = PITCH / 2
    reel *= E.ramp(E.H / 2 - half - 6, E.H / 2 - half + 20, yy) * (1 - E.ramp(E.H / 2 + half - 20, E.H / 2 + half + 6, yy))
    return fixed + reel


def wheel_at(n):
    """Which line the wheel shows at frame n: it leaves a line MOVE frames before a stop and is on the next at
    the stop's own frame, one equal step each frame between."""
    at = 0.0
    for i, beat in enumerate(ROLLS, 1):
        stop = E.fr(beat)
        if n >= stop:
            at = float(i)
        elif n > stop - MOVE:
            at = i - (stop - n) / MOVE
    return at


# ------------------------------------------------------------------ the church
def photo_of(name, top):
    def make():
        im = cv2.imread(os.path.join(STREET, name), cv2.IMREAD_COLOR)
        if im is None or im.shape[1] != E.W:
            raise SystemExit("missing or misshapen photograph: " + name)
        return im[top:top + TALL].astype(np.float32) / 255.0
    return kept(("photo", name, top), make)


def depth_of(name, top, floor=0.0):
    """How near each point of a photograph's shown part is, 0 far to 1 near. Found once on this machine (Depth
    Anything V2 small, Apache-2.0, its ONNX file run on the processor) and kept beside the model. As it is used,
    thin near things (the wires over the street) are taken out of it, since a wire moved apart from what is
    behind it tears the picture; what is farther than `floor` is brought up to it; and it is softened, so that
    near passes into far over a breadth and not at an edge."""
    def make():
        path = os.path.join(DEPTH, "%s-%d.png" % (os.path.splitext(name)[0], top))
        if not os.path.exists(path):
            import onnxruntime as ort
            small = cv2.resize(photo_of(name, top), (1036, 462), interpolation=cv2.INTER_AREA)[..., ::-1]      # r g b, sides in fourteens
            small = (small - np.float32([0.485, 0.456, 0.406])) / np.float32([0.229, 0.224, 0.225])
            net = ort.InferenceSession(os.path.join(DEPTH, "model.onnx"), providers=["CPUExecutionProvider"])
            d = net.run(None, {"pixel_values": np.ascontiguousarray(small.transpose(2, 0, 1)[None], np.float32)})[0][0]
            lo, hi = np.percentile(d, [1, 99])
            d = cv2.resize(np.clip((d - lo) / (hi - lo), 0, 1).astype(np.float32), (E.W, TALL), interpolation=cv2.INTER_CUBIC)
            cv2.imwrite(path, (np.clip(d, 0, 1) * 65535 + 0.5).astype(np.uint16))
        d = cv2.imread(path, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.0
        d = cv2.morphologyEx(d, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
        d = (np.maximum(d, floor) - floor) / (1 - floor)
        return cv2.GaussianBlur(d, (0, 0), 14)
    return kept(("depth", name, top, floor), make)


def scene(k, name, top, zoom, corner, centre, grow, slide, floor):
    """The photograph as a scene, k frames into its move: (864, 1920, 3), b g r, 0 to 1. Each point of the frame
    looks for the point of the photograph that has come to it, at that point's own depth."""
    photo, depth = photo_of(name, top), depth_of(name, top, floor)
    xx, yy = kept("grid", lambda: np.meshgrid(np.arange(E.W, dtype=np.float32), np.arange(TALL, dtype=np.float32)))
    d = np.full((TALL, E.W), 0.5, np.float32)
    for _ in range(4):
        sc = (1 + grow[0] + (grow[1] - grow[0]) * d) ** k
        sx = (slide[0] + (slide[1] - slide[0]) * d) * k
        u = ((centre[0] + (xx - centre[0] - sx) / sc) / zoom + corner[0]).astype(np.float32)
        v = ((centre[1] + (yy - centre[1]) / sc) / zoom + corner[1]).astype(np.float32)
        d = cv2.remap(depth, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(cv2.remap(photo, u, v, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0, 1)


def street(shot, k, t, caption):
    """A photograph of the street in the film's frame, k frames into its move, with its line of words (or none
    yet) in the black under the picture."""
    pic = np.zeros((E.H, E.W, 3), np.float32)
    pic[E.TOP:E.BOT] = scene(k, **SHOTS[shot])
    grey = (pic * np.array([0.114, 0.587, 0.299], np.float32)).sum(axis=2, keepdims=True)
    pic = grey + (pic - grey) * 0.82                              # a little of its colour given up to the film's dark
    pic = np.clip(pic * 0.86, 0, 1) ** 1.12
    pic = E.oval(pic, 0.8)
    out = E.finish(pic, t, grain=0.016, mark=True)
    if not caption:
        return out
    words = kept("under-" + caption, lambda: under(caption))
    return (np.clip(out.astype(np.float32) / 255.0 + words, 0, 1) * 255 + 0.5).astype(np.uint8)


def under(caption):
    m = np.zeros((E.H, E.W), np.float32)
    E.put(m, E.words(caption, 600, 56, tracking=14), E.W / 2, (E.BOT + E.H) / 2 - 2, 1.0)
    return (m + E.gauss(m, 12) * 0.35)[..., None] * E.SILVER


# ------------------------------------------------------------------ the announcement
def banner_of():
    """The release's picture as the app shows it, at the film's size: (1080, 1920, 3), b g r, 0 to 1."""
    def make():
        im = cv2.imread(BANNER, cv2.IMREAD_COLOR)
        if im is None or im.shape[:2] != (1792, 2400):
            raise SystemExit("missing or misshapen picture: " + BANNER)
        return cv2.resize(im[BANNER_TOP:BANNER_TOP + BANNER_ROWS], (E.W, E.H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    return kept("banner", make)


def banner_near():
    """What comes on with the church, 0 to 1 at each point of the picture: the church whole, with its cross, its
    windows and its door, cut out at its own edge, and the ground it stands on, which runs across the picture's
    foot in front of it.

    Depth Anything says which part of the picture is near (the church; the moon, the sky and the hills are far),
    and the picture itself says exactly where the church's edge is. The ground's edge is the line across the
    picture's foot where the mist on the hills ends and the darker ground begins."""
    def make():
        from scipy import ndimage
        path = os.path.join(DEPTH, "banner-2.0.png")
        pic = banner_of()
        if not os.path.exists(path):
            import onnxruntime as ort
            small = cv2.resize(pic, (1036, 588), interpolation=cv2.INTER_AREA)[..., ::-1]      # r g b, sides in fourteens
            small = (small - np.float32([0.485, 0.456, 0.406])) / np.float32([0.229, 0.224, 0.225])
            net = ort.InferenceSession(os.path.join(DEPTH, "model.onnx"), providers=["CPUExecutionProvider"])
            d = net.run(None, {"pixel_values": np.ascontiguousarray(small.transpose(2, 0, 1)[None], np.float32)})[0][0]
            lo, hi = np.percentile(d, [1, 99])
            d = cv2.resize(np.clip((d - lo) / (hi - lo), 0, 1).astype(np.float32), (E.W, E.H), interpolation=cv2.INTER_CUBIC)
            cv2.imwrite(path, (np.clip(d, 0, 1) * 65535 + 0.5).astype(np.uint16))
        depth = cv2.imread(path, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.0
        round_of = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
        grey = pic.mean(axis=2)
        near = (depth > 0.6).astype(np.uint8)
        about = cv2.dilate(near, round_of(61))                                  # the church and a margin about it: the cross is thin, and the model's edge is soft
        dark = ((grey < 40 / 255.0) & (about > 0)).astype(np.uint8)             # the church's black, and its cross's
        surely = np.maximum(dark, cv2.erode(near, round_of(25)))                # what is the church beyond doubt
        never = cv2.erode((depth < 0.3).astype(np.uint8), round_of(19)) & (1 - cv2.dilate(dark, round_of(15)))      # and what is not
        # Between the two, the edge is where the picture itself has it: the moonlit side of the dome is not black,
        # it is grey out to a thin bright line. Each side is grown through what is like it until the two meet.
        marks = np.zeros((E.H, E.W), np.int32)
        marks[never > 0], marks[surely > 0] = 1, 2
        cv2.watershed(cv2.cvtColor((np.clip(grey, 0, 1) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR), marks)
        church = cv2.dilate((marks == 2).astype(np.uint8), round_of(9))         # with the thin light along its edge, which is the church's
        # The ground: in each column, the row where the picture falls from the mist's grey to the ground's, found
        # in the rows that line lies in and carried under the church from either side of it.
        soft = cv2.GaussianBlur(grey, (0, 0), 2)
        line = GROUND[0] + np.argmin(soft[GROUND[0] + 1:GROUND[1] + 1] - soft[GROUND[0]:GROUND[1]], axis=0).astype(np.float32)
        cols = np.where(church[GROUND[0]:GROUND[1]].any(axis=0))[0]
        x0, x1 = int(cols.min()) - 24, int(cols.max()) + 24
        line[x0:x1] = np.interp(np.arange(x0, x1), [x0, x1], [np.median(line[x0 - 60:x0]), np.median(line[x1:x1 + 60])])
        line = cv2.GaussianBlur(ndimage.median_filter(line, size=81, mode="nearest").reshape(1, -1), (0, 0), 16).ravel()
        yy = np.arange(E.H, dtype=np.float32)[:, None]
        ground = E.ramp(line[None, :] - 9.0, line[None, :] - 5.0, yy)           # soft over four rows, just above the line, in the mist
        return np.maximum(cv2.GaussianBlur(church.astype(np.float32), (0, 0), 1.0), ground), line
    return kept("banner-near", make)


def banner_far():
    """What is behind the church and its ground: the picture with both taken out, and the sky and the mist
    carried on where they stood, for the little of it that comes into view as the church comes on faster than
    what is behind it (between the bars of its cross, under its eaves, along the top of the ground). What is
    seen is carried into what is hidden from coarser and coarser copies of the picture, so that it passes into
    it without a seam."""
    def make():
        pic = banner_of()
        seen = (banner_near()[0] < 0.004).astype(np.float32)
        steps = [(pic * seen[..., None], seen)]
        while min(steps[-1][1].shape) > 8:
            steps.append((cv2.pyrDown(steps[-1][0]), cv2.pyrDown(steps[-1][1])))
        out = steps[-1][0] / np.maximum(steps[-1][1], 1e-6)[..., None]
        for c, w in reversed(steps[:-1]):
            up = cv2.pyrUp(out, dstsize=(w.shape[1], w.shape[0]))
            out = c + up * (1 - w[..., None])                       # this copy where it is seen, the coarser one where it is not
        return out
    return kept("banner-far", make)


def grown(img, scale):
    """A picture grown about the point the camera comes on toward."""
    cx, cy = HERE_CENTRE
    m = np.float32([[scale, 0, cx - scale * cx], [0, scale, cy - scale * cy]])
    return cv2.warpAffine(img, m, (E.W, E.H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def banner_scene(k):
    """The picture as a scene, k frames into its move: the church, cut out whole, comes on faster than the moon
    and the hills behind it, each at its one speed. Nothing of the picture is redrawn and nothing in it bends:
    there are two flat pieces, the church and what is behind it, and each only grows."""
    pic, a = banner_of(), banner_near()[0]
    near = kept("banner-cut", lambda: np.dstack([pic * a[..., None], a]))
    n = grown(near, (1 + HERE_GROW[1]) ** k)
    return np.clip(n[..., :3] + grown(banner_far(), (1 + HERE_GROW[0]) ** k) * (1 - n[..., 3:]), 0, 1)


def here_words(stores=True):
    """The announcement's words as the app sets them (What's new's heading: DM Sans, bold, close set), and one
    quiet line under them: (the heading's canvas, the quiet line's)."""
    def make():
        head, quiet = np.zeros((E.H, E.W), np.float32), np.zeros((E.H, E.W), np.float32)
        for text, row in zip(HEAD, HEAD_AT[1:]):
            m = E.words(text, 700, HEAD_SIZE, tracking=-0.025 * HEAD_SIZE)
            E.put(head, m, HEAD_AT[0] + m.shape[1] / 2, row - E.font(700, HEAD_SIZE).getmetrics()[0] - 4 + m.shape[0] / 2, BRIGHT)
        m = E.words(STORES, 500, STORES_SIZE)
        E.put(quiet, m, STORES_AT[0] + m.shape[1] / 2, STORES_AT[1] - E.font(500, STORES_SIZE).getmetrics()[0] - 4 + m.shape[0] / 2, 0.88)
        return head, quiet
    head, quiet = kept("here-words", make)
    return head + quiet if stores else head


def here_ground(k=0):
    """The picture under the words, as the film shows it: a little darker than the app's, and darker toward the
    frame's edges."""
    return E.oval(np.clip(banner_scene(k) * 0.92, 0, 1) ** 1.08, 0.55, rx=0.70, ry=0.86)


def announce(k, t, stores):
    """The announcement, k frames after the cut to it: the release's picture to the frame's edges, its words on
    the open sky to the left of the church."""
    mask = here_words(stores)
    pic = here_ground(k) + (mask + E.gauss(mask, 14) * 0.20)[..., None] * E.SILVER      # a little of the film's soft light round the words
    return E.finish(pic, t, bars=False, grain=0.014, mark=False)


# ------------------------------------------------------------------ the part, frame by frame
def frame(n):
    """Frame n of the film, for n from FIRST to END: 1920 by 1080, b g r, 8 bits."""
    t = n / E.FPS
    if n < ON_TRUTH:
        return E.title_frame("mark", t)                           # the cross, held on as the intro draws it
    if n < E.fr(B_RADAR):
        the, truth, arrived = kept("truth", lambda: line_parts([("THE", 500, SMALL, 11), ("TRUTH", 600, LARGE, 22), ("HAS ARRIVED", 500, SMALL, 11)]))
        return card(the + truth + (arrived if n >= ON_ARRIVED else 0), t)
    if n < E.fr(B_FAR):
        radar, years, herman = kept("radar", lambda: rows([("THE TRUTH HAS BEEN UNDER YOUR RADAR FOR", 500, SMALL, 11, QUIET),
                                                           ("%d YEARS" % YEARS, 600, LARGE, 22, BRIGHT),
                                                           ("ST HERMAN OF ALASKA LANDED AT KODIAK IN 1794", 500, 32, 9, QUIET)]))
        mask = radar + (years if n >= ON_YEARS else 0) + (herman if n >= ON_HERMAN else 0)
        return card(mask, t)
    if n < E.fr(B_NEAR):
        return street("far", n - E.fr(B_FAR), t, "THAT ONE CHURCH" if n >= ON_THAT else None)
    if n < E.fr(B_WHEEL):
        return street("near", n - E.fr(B_NEAR), t, "YOU DRIVE PAST" if n >= ON_PAST else None)
    if n < E.fr(B_HERE):
        return card(wheel(wheel_at(n)), t)
    return announce(n - E.fr(B_HERE), t, n >= E.fr(B_STORES))


def part():
    """Every frame of the part into one file without loss, beside the intro's parts and in their form."""
    path = os.path.join(E.OUT, "parts", "part-%04d.mkv" % FIRST)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (E.W, E.H), "-r", str(E.FPS),
                            "-i", "-", "-c:v", "libx264", "-preset", "ultrafast", "-qp", "0", "-pix_fmt", "yuv444p", path], stdin=subprocess.PIPE)
    for n in range(FIRST, END):
        enc.stdin.write(np.ascontiguousarray(frame(n)).tobytes())
        if (n - FIRST) % 60 == 0:
            print("frame %d of %d to %d" % (n, FIRST, END), flush=True)
    enc.stdin.close()
    if enc.wait() != 0:
        raise SystemExit("the encoder failed")
    print(path, "%d frames, %.1f MB" % (END - FIRST, os.path.getsize(path) / 1e6))


def contrast(ink, ground):
    """The contrast of two greys given as shown on a screen (0 to 1), as the web's rule measures it."""
    lum = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    a, b = sorted((lum(ink), lum(ground)), reverse=True)
    return (a + 0.05) / (b + 0.05)


# ------------------------------------------------------------------ the stills and their board
def clock(n):
    return "%d:%02d" % (int(n / E.FPS) // 60, int(n / E.FPS) % 60)


STILLS = [      # (name, the frame it is, its title on the board, why)
    ("18-the-truth", E.fr(103), "The truth has arrived",
     "Straight from the cross, with the song running on. THE TRUTH cuts in on the first beat of a bar and HAS ARRIVED on its third."),
    ("19-under-your-radar", E.fr(111), "%d years" % YEARS,
     "Your line with the number filled in. St Herman and the monks landed at Kodiak on 24 September 1794. The small line says where the number comes from, so nobody has to guess."),
    ("20-that-one-church", E.fr(115), "That one church",
     "The first colour in the film: gold domes over an ordinary street, after 48 seconds of grey. The car comes on, the roofs faster than the domes."),
    ("21-you-drive-past", E.fr(119), "You drive past",
     "The same church, right beside you. It goes by as from a car window: the house at the kerb quickly, the domes slowly."),
    ("22-the-wheel", E.fr(123), "The wheel starts",
     "LEARN ABOUT THE CHURCH and ON THE PURIFY APP stay still. Only the line between them turns, like a slot wheel: your five lines."),
    ("23-it-turns", E.fr(128) - 2, "It turns",
     "Each line rolls up and out as the next rolls in, at one steady speed, and stops dead on the beat. No bounce at the stop."),
    ("24-christ-founded", E.fr(137), "It lands",
     "The last line, CHRIST FOUNDED, lands on the song's own last chord and holds for a second."),
    ("25-purify-2-is-here", E.fr(141), "Purify 2.0 is here",
     "At 1:06 the film cuts to the app's own announcement of 2.0, laid out wide: your banner to the edges of the frame, the app's own "
     "heading on the open sky, and where to get it. The church comes slowly toward you while the moon stays."),
]
FOOT = ("The wheel's lines, in your order: that gave you the Bible · that preserved the Gospels · that is %s+ years old · that preserved Christianity · "
        "that died for Christianity · Christ founded. The age is this year less 33, with the plus so it stays true. "
        "The church is Holy Virgin Cathedral in San Francisco; the two photos are by Eugene Zelenko (Wikimedia Commons, CC BY-SA 4.0) and need "
        "that credit in the post's caption. The last picture is Purify's own, the banner of 2.0." % format(AGE, ","))


def stills():
    for name, n, _, _ in STILLS:
        E.save(name, frame(n))
    silver = float(E.SILVER[0])
    print("%d years from the landing to the day this was made | the Church's age as set: %s+" % (YEARS, format(AGE, ",")))
    print("contrast on the black: the quiet words %.1f to 1, the bright ones and the two lines under the photographs %.1f to 1 (4.5 is the least)"
          % (contrast(silver * QUIET, 0.0), contrast(silver, 0.0)))
    here_words()
    head, quiet = _KEPT["here-words"]
    shot = E.fr(B_END) - E.fr(B_HERE)
    for what, mask, ink in (("its heading", head, silver * BRIGHT), ("its quiet line", quiet, silver * 0.88)):
        ys, xs = np.where(mask > 0.5)
        box = (slice(ys.min() - 12, ys.max() + 13), slice(xs.min() - 12, xs.max() + 13))
        worst = max(float(here_ground(k)[box].mean(axis=2).max()) for k in (0, shot // 2, shot - 1))
        print("the announcement, %s: %.1f to 1 against the lightest point of the picture under it, at the shot's start, middle and end"
              % (what, contrast(ink, worst)))
    B.board(4, "The truth", "Part 5 · %s to %s · straight after the cross" % (clock(FIRST), clock(END)),
            [(name, clock(n), title, why) for name, n, title, why in STILLS], FOOT, whole=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--part"]:
        part()
    elif args[:1] == ["--stills"]:
        stills()
    elif args[:1] == ["--frames"]:
        os.makedirs(os.path.join(E.OUT, "check"), exist_ok=True)
        for n in map(int, args[1:]):
            cv2.imwrite(os.path.join(E.OUT, "check", "truth-%04d.jpg" % n), frame(n), [cv2.IMWRITE_JPEG_QUALITY, 92])
            print("frame", n, "wheel at %.1f" % wheel_at(n) if n >= E.fr(B_WHEEL) else "")
    else:
        raise SystemExit(__doc__)
