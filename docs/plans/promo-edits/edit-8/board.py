"""Promo edit 8, "Facing East": the stills, to read on a phone.

  python3 -I board.py ours            the board: every cut of ours, board/1.jpg to board/6.jpg
  python3 -I board.py pairs <folder>  the same cuts, the reference's frame at the left and ours at the right, four to a sheet

The pairs show frames that are not ours, so they are never put in the repository: they go to Edgar in his chat.
Each cut has its second, its name, where its picture comes from, and in one line why it stands there. Dark ground, DM Sans,
1080 wide (the design kit's rules: docs/brand/design-kit.md). The stills are drawn first, with edit.py still.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(os.path.abspath(os.path.join(HERE, "..", "..", "..", "..")), ".promo", "edit-8")
STILLS, REF, OUT = os.path.join(WORK, "out", "stills"), os.path.join(WORK, "ref", "f"), os.path.join(HERE, "board")
GROUND, INK, INK2, INK3 = (16, 16, 19), (255, 255, 255), (196, 196, 197), (148, 148, 150)
WIDE, PAD, GAP = 1080, 30, 20

ISLAND, RUBLEV, NEVSKY, IVAN = "The Island, 2006", "Andrei Rublev, 1966", "Alexander Nevsky, 1938", "Ivan the Terrible, 1944"
DECANI, DRAWN = "Dečani, 14th century", "Drawn for this edit"

# (frame, name, why it stands there, where it comes from)
PARTS = [
    ("The opening", [
        (21, "“when an ORTHODOX Christian dies”", "Adam's skull, that lies under the Cross, for their painted mask", "Photograph, Wellcome"),
        (87, "“his body is laid facing east”", "The words stand where theirs stand, in the same size", DRAWN),
        (117, "“so when the dead are raised”", "The white paint runs down over the bone, as on theirs", DRAWN),
        (147, "“he rises facing CHRIST”", "Their great word here is HOME. Ours is CHRIST", DRAWN),
        (153, "The word lets go", "Its letters turn and fly off, as theirs do", DRAWN),
    ]),
    ("The drop", [
        (166, "“the cross in his hands”", "The skull burnt into worn paper, the Cross white on it", DRAWN),
        (168, "The number on the film", "01 15 52: “the trumpet shall sound”, 1 Corinthians 15:52", DRAWN),
        (173, "Monks at prayer", "Long shadows toward us, as their soldiers throw", IVAN),
        (178, "A monk in white smoke", "From behind, at the right, as their soldier", ISLAND),
        (181, "The angel with the trumpet", "Where theirs aims a gun, he sounds the last trumpet", DECANI),
        (186, "He carries the Cross", "Arms wide, as theirs", ISLAND),
        (189, "Crosses", "Theirs is a sheet of X marks", DRAWN),
        (190, "The Cross, turned to metal", "The same print, the light and the dark changed over", ISLAND),
        (197, "Three monks", "They come out of the white, two near and one far, as theirs", ISLAND),
        (207, "The form", "IC XC, the name of Christ, where theirs has its letters", DRAWN),
    ]),
    ("The shots", [
        (217, "The Great Schema", "The Cross on a monk's hood, where theirs wears a patch", IVAN),
        (229, "The cell", "Icons, candles and a coffin's lid, in their dark room", ISLAND),
        (233, "Two falling stars", "Where rockets fall: “the stars shall fall”, Matthew 24:29", ISLAND),
        (241, "The wayside Cross", "A dark man at the left, the hills beyond, as theirs", ISLAND),
        (251, "The church in the branches", "Half hidden, as their tower is", ISLAND),
        (255, "The church against the light", "Black on white, as their wall is", ISLAND),
        (259, "The pilgrim", "A man with a staff, for a man with a gun", RUBLEV),
        (263, "The boat", "From above, where their diver sinks", ISLAND),
        (270, "PRAY", "Their tape says PLAY", ISLAND),
        (277, "Laid in his coffin", "A body from above, slanting, as theirs floats", ISLAND),
        (295, "The Gospel and the angel", "Two pictures, as theirs. Their lower one is an angel too", "Ivan the Terrible. St Isaac's"),
        (310, "The domes of Vladimir", "Grey and far off, where their helicopters fly", RUBLEV),
        (313, "His face", "At the left edge, white beyond him, as theirs", ISLAND),
        (320, "Lightning", "“As the lightning cometh out of the east”, Matthew 24:27", ISLAND),
        (328, "Before the icon", "He looks at Christ, where theirs looks down his gun", ISLAND),
        (334, "The bridge", "One small black figure under beams, as theirs", ISLAND),
        (337, "The fog", "A grey man, all white behind, as theirs", ISLAND),
        (342, "His head bowed", "His face out of the dark, looking down, as theirs", ISLAND),
        (347, "The doorway", "Dark, upright and still, as theirs", ISLAND),
        (357, "At the door", "He waits behind it, where theirs hides", ISLAND),
        (378, "Christ", "Their two eyes are a masked man's. Ours are His", "Icon of Sinai, 6th century"),
        (387, "The helm", "In profile, to the left, as theirs", NEVSKY),
        (391, "The gate in the rain", "White water comes down, as their waterfall", RUBLEV),
        (400, "By the water", "A man from behind, a bridge beyond him, as theirs", ISLAND),
        (404, "White smoke", "Theirs smears sideways here. Your rule is smoke, so smoke", DRAWN),
        (408, "The bell", "It hangs where their helicopter hangs", NEVSKY),
        (413, "Scale armour", "Metal at the right, the rest dark, as theirs", NEVSKY),
        (416, "Held up", "One man holds another, as theirs", ISLAND),
        (421, "On the shore", "He is dragged from the sea, where theirs lies fallen", ISLAND),
        (427, "His face in his hands", "An arm across the dark, as theirs", ISLAND),
        (439, "Among the poles", "Black shapes on a pale sky, as theirs", ISLAND),
        (452, "The bell tower", "A monk climbs it at night, for the man on their tower", "Lavra of St Sergius"),
        (464, "On the moss", "He lies and prays, the light at the left, as theirs", ISLAND),
        (471, "The slope", "Steep, with one dark man on it, as theirs", ISLAND),
        (478, "Over the monastery", "A man who flies, where theirs hangs over a city", RUBLEV),
        (485, "Toward the light", "A walkway, and white fire at its end, as theirs", ISLAND),
        (489, "Embers", "Beams and sparks, and warm, as theirs", ISLAND),
        (494, "The church in the fire", "A dark man at the right looks on, as theirs", RUBLEV),
        (499, "The youth in the fire", "The fire did not burn him, Daniel 3. Theirs is a falling tower", DECANI),
        (502, "He breaks the door", "“He hath broken the gates of brass”, Psalm 107:16", ISLAND),
        (508, "The room", "Dark men and one bright window, as theirs", ISLAND),
        (512, "The fallen", "After the battle, as theirs", NEVSKY),
        (515, "Candles", "Small lights in a great dark, as their city", IVAN),
        (518, "The taper", "One bright line across, where theirs throws a knife", IVAN),
        (521, "The last face", "Lit from the right, as theirs", ISLAND),
    ]),
    ("The end", [
        (529, "One white breath", "PURIFY where their name stands, and a prayer rope for their chain", DRAWN),
        (533, "The skull as smoke", "Adam's again, with the Cross", DRAWN),
        (553, "The red", "It takes the smoke from the right, as theirs. Here it is His Blood", DRAWN),
        (571, "The last picture", "In the icons His Blood runs down on Adam's skull", DRAWN),
    ]),
]


def font(weight, size):
    return ImageFont.truetype(os.path.join(WORK, "fonts", "DMSans-%d.ttf" % weight), size)


def picture(folder, f, side):
    return Image.open(os.path.join(folder, "%03d.jpg" % f)).convert("RGB").resize((side, side), Image.LANCZOS)


def fitted(d, text, weight, size, room):
    """The text's font, a little smaller where the line would be too long."""
    while d.textlength(text, font(weight, size)) > room:
        size -= 1
    return font(weight, size)


def rows():
    return [(part, *r) for part, rs in PARTS for r in rs]


def pairs(folder, each=4):
    os.makedirs(folder, exist_ok=True)
    side, head = (WIDE - 2 * PAD - GAP) // 2, 86
    tall = side + 116
    todo = [(part, rs[i:i + each]) for part, rs in PARTS for i in range(0, len(rs), each)]
    joined = []                                                       # a short remainder joins the part that follows
    for part, rs in todo:
        if joined and len(joined[-1]) + len(rs) <= each:
            joined[-1] += [(part, *r) for r in rs]
        else:
            joined.append([(part, *r) for r in rs])
    for n, rs in enumerate(joined, 1):
        w = Image.new("RGB", (WIDE, head + len(rs) * tall + 6), GROUND)
        d = ImageDraw.Draw(w)
        d.text((PAD, 28), "Theirs", INK3, font(700, 34))
        d.text((PAD + side + GAP, 28), "Ours", INK, font(700, 34))
        c = "%d of %d" % (n, len(joined))
        d.text((WIDE - PAD - d.textlength(c, font(500, 28)), 32), c, INK3, font(500, 28))
        for i, (part, f, name, why, source) in enumerate(rs):
            y = head + i * tall
            w.paste(picture(REF, f, side), (PAD, y))
            w.paste(picture(STILLS, f, side), (PAD + side + GAP, y))
            at = "%.2f s" % (f / 20)
            s = font(500, 25)
            d.text((PAD, y + side + 12), at, INK3, font(500, 30))
            x = PAD + d.textlength(at, font(500, 30)) + 18
            sw = d.textlength(source, s)
            d.text((WIDE - PAD - sw, y + side + 16), source, INK3, s)
            d.text((x, y + side + 11), name, INK, fitted(d, name, 700, 31, WIDE - PAD - sw - 24 - x))
            d.text((PAD, y + side + 52), why, INK2, fitted(d, why, 500, 29, WIDE - 2 * PAD))
        w.save(os.path.join(folder, "pairs-%02d.jpg" % n), quality=90)
        print("pairs-%02d.jpg" % n, w.size, [r[1] for r in rs])


def ours(columns=3, each=12):
    os.makedirs(OUT, exist_ok=True)
    side = (WIDE - 2 * PAD - (columns - 1) * GAP) // columns
    tall, all_ = side + 84, rows()
    for n in range(-(-len(all_) // each)):
        rs = all_[n * each:(n + 1) * each]
        w = Image.new("RGB", (WIDE, PAD + -(-len(rs) // columns) * tall), GROUND)
        d = ImageDraw.Draw(w)
        for i, (part, f, name, why, source) in enumerate(rs):
            x, y = PAD + i % columns * (side + GAP), PAD + i // columns * tall
            w.paste(picture(STILLS, f, side), (x, y))
            d.text((x, y + side + 8), name, INK, fitted(d, name, 700, 25, side))
            d.text((x, y + side + 40), "%.2f s" % (f / 20), INK3, font(500, 23))
        w.save(os.path.join(OUT, "%d.jpg" % (n + 1)), quality=86)
        print("board/%d.jpg" % (n + 1), w.size, len(rs))


if __name__ == "__main__":
    if sys.argv[1] == "pairs":
        pairs(sys.argv[2])
    if sys.argv[1] == "ours":
        ours()
