"""Promo edit 8, "Facing East": the board of stills, to read on a phone.

  python3 docs/plans/promo-edits/edit-8/first/board.py stills 0 3     # draw the stills it needs, one third of them
  python3 docs/plans/promo-edits/edit-8/first/board.py lay            # lay them out: edit-8/first/board/0.jpg to 8.jpg
  python3 docs/plans/promo-edits/edit-8/first/board.py choice         # board/54.jpg: the two pictures he chooses between
  python3 docs/plans/promo-edits/edit-8/first/board.py voice          # board/voice.jpg: our four lines, for him to read aloud

Every cut in its order: a real frame of edit.py, its number and its second, what it is, the frames that break it up in a
row under it, and beside it, small, the reference's own frame at the same moment. Dark ground, DM Sans, 1080 wide, as
edit 7's board was (the design kit's rules: docs/brand/design-kit.md).
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-8")
STILLS, REF, OUT = os.path.join(WORK, "out", "first"), os.path.join(WORK, "ref", "f"), os.path.join(HERE, "board")
GROUND, CARD, INK = (16, 16, 19), (29, 29, 32), (255, 255, 255)   # the kit's --k-ground, --k-card, --k-ink-base
INK2, INK3 = (196, 196, 197), (148, 148, 150)                      # the ink at 75% and 55% on the ground
WIDE, PAD, GAP = 1080, 40, 24
COL = (WIDE - 2 * PAD - GAP) // 2
FULL = WIDE - 2 * PAD

# (frame, the other frames of the same cut, name, note, across the whole width or not)
PARTS = [
    ("The opening", "0 to 8.1 s", [
        (33, [8, 20, 40, 48], "“When an ORTHODOX Christian dies”", "The skull stands where their mask does. In our icons Adam's skull lies under the Cross. It comes out of the dark, and the heavy word turns to an outline and spreads. Philippe de Champaigne, about 1671.", True),
        (90, [], "“His body is laid facing east”", "One small word at a time, spread wide, as theirs arrive.", True),
        (133, [], "“So when the dead are raised he rises facing CHRIST”", "He comes from the east, as the lightning does (Matthew 24:27).", True),
    ], "The last line, “the cross in his hands”, begins at 7.65 s and lands on the drop, as theirs does. A named source stands behind each line, and your priest reads them before you post."),
    ("The drop", "8.15 to 10.35 s", [
        (165, [163, 164, 166, 167, 168], "“The cross in his hands”: the skull breaks", "Six frames, each its own. The last is stamped 27 52: “and the graves were opened.”", True),
        (170, [169, 171, 173, 174], "The guard, asleep", "The soldiers at the tomb. Dečani, 14th century.", False),
        (176, [175, 177, 178, 179, 180], "Death's head", "A real helmet of about 1600, made as a skull.", False),
        (181, [182], "The guard falls", "Cecco del Caravaggio, about 1620.", False),
        (183, [184, 185, 187], "The guard, blinded", "Grünewald, about 1515.", False),
        (188, [], "Thrown down", "Lyaeus, beaten by St. Nestor. Dečani.", False),
        (189, [], "The cross", "It lands on the word. From St. Gregory's vestment, Chora, Constantinople.", False),
        (191, [190, 192, 194], "The soldier", "One of those at the Crucifixion. Dečani.", False),
        (195, [196, 198, 200], "The watch", "The guards on that morning. Ge, 1867.", False),
        (202, [203, 204, 205, 206], "The stone is sealed", "The chief priests and the watch. Dečani.", False),
        (207, [], "The seal", "One frame, in the words of Matthew 27:66.", False),
    ], None),
    ("The third day", "10.4 to 15.45 s", [
        (220, [210, 213], "The cross in his hands", "The martyr Tryphon. The focus comes in on his cross. Manasija, 15th century.", False),
        (228, [230], "Only the linen", "Peter looks into the tomb, and it is empty. Dečani.", False),
        (234, [], "First light", "The first warm sky. F. E. Church, 1860.", False),
        (243, [237, 239], "The hill of crosses", "They come up through the light. Grabarka, Poland.", False),
        (250, [], "The dry bones", "Ezekiel 37. Gustave Doré, 1866.", False),
        (255, [], "The tomb is cut", "Out of the rock. Dečani.", False),
        (259, [], "Alone in the garden", "Christ in Gethsemane. Kuindzhi, 1901.", False),
        (262, [], "Jonah, swallowed", "Three days in the deep, the sign of His own three. Marble, about 280.", False),
        (266, [267, 269, 270, 271, 272], "The sea gives up its dead", "The fish give back a hand and a head. Dečani. Revelation 20:13.", False),
        (277, [], "The dead wake", "In their shrouds, as He comes down to them. Mileševa, 13th century.", False),
        (295, [284, 307], "The two Marys, and the angel on the stone", "Two panels slide in, lie still for a second and slide off, as theirs do. Dečani.", True),
    ], None),
    ("He is not here", "15.5 to 18.4 s", [
        (310, [], "Jerusalem", "One frame, behind the panels as they go. F. E. Church, 1870.", False),
        (313, [315], "The White Angel", "“He is not here: for he is risen.” Mileševa, 13th century.", False),
        (320, [317], "The lightning", "“Out of the east.” Matthew 24:27.", False),
        (327, [], "The trumpet", "The angel wakes the dead. Dečani.", False),
        (333, [], "The beasts give them up", "A lion gives back a hand. Dečani.", False),
        (337, [], "The Good Shepherd", "He comes for them. H. O. Tanner, 1903.", False),
        (342, [], "They run to the tomb", "John and Peter. Burnand, 1898.", False),
        (347, [], "The soldier of Christ", "St. Theodore, with his bow. Dečani.", False),
        (356, [351], "“And he saw, and believed”", "The two disciples at the tomb. H. O. Tanner, about 1906.", False),
        (361, [362, 363, 364, 365, 366, 368], "The watch at the tomb", "Eight frames, each its own. Then black.", False),
    ], None),
    ("He looks at you", "18.45 to 21.4 s", [
        (380, [371], "The face held in the dark", "Where they hold their masked man, He looks at you, and nothing breaks it. The icon of Christ at Sinai, 6th century.", True),
        (387, [], "The warrior", "A soldier saint, sword and lance. Manasija, 15th century.", False),
        (391, [], "The water", "It falls, and the next picture comes up through it.", False),
        (400, [396, 398], "Baptism", "Buried with Him, and risen with Him (Colossians 2:12). Dečani.", False),
        (409, [], "The seraph", "Hagia Sophia, Constantinople.", False),
        (412, [413], "Hell's locks and keys", "Broken and scattered. Dečani.", False),
        (418, [], "He carries him home", "The Good Shepherd. Marble, about 280.", False),
        (421, [], "Hades in chains", "Gračanica, 14th century.", False),
        (426, [], "Its doors, under His feet", "They lie crosswise. Dečani.", False),
    ], None),
    ("Over the graves", "21.45 to 25 s", [
        (430, [], "The graves", "The cemetery of Cernica Monastery, Romania.", False),
        (438, [435, 440, 441, 442], "The cross over them", "The graves show through it, then it stands alone. All-Saints Monastery, Canada.", False),
        (455, [], "The candles", "Where they fly past a city's windows at night.", False),
        (465, [], "The light is passed on", "One candle lights another. David Gareja, Georgia.", False),
        (470, [472], "The church", "St. Mary Magdalene's, Darmstadt.", False),
        (477, [], "Over all", "Christ in the dome. Dečani.", False),
        (485, [], "The river of fire", "The angel who stands over it. Dečani.", False),
        (489, [], "Candles in the sand", "Grabarka, Poland.", False),
        (494, [], "Above eternal peace", "A chapel and its graves over the water. Levitan, 1894.", False),
        (499, [], "He rises", "Grünewald, about 1515.", False),
    ], None),
    ("He raises them", "25.05 to 26.1 s", [
        (501, [], "The door", "A nun goes in. Grabarka.", False),
        (503, [], "By the wrist", "He takes Adam by the wrist, not by the hand. Chora, 14th century.", False),
        (504, [], "Adam", "Gračanica, 14th century.", False),
        (507, [], "Eve", "Chora, Constantinople.", False),
        (511, [], "They stand in their tombs", "Dečani.", False),
        (515, [], "The righteous see Him", "Dečani.", False),
        (518, [], "The second trumpet", "Dečani.", False),
        (521, [], "He is risen", "The Resurrection at Chora, Constantinople.", False),
    ], None),
    ("The end", "26.15 to 28.65 s", [
        (524, [529], "The name", "In smoke, then one white frame.", False),
        (534, [], "The skull, as smoke", "White and blue, as theirs.", False),
        (546, [541, 550], "The red", "Theirs turns red. Ours is the Blood, which falls on Adam's skull in the icons of the Crucifixion.", False),
        (553, [552, 555], "He comes through it", "His face is seen first.", False),
        (572, [], "Christ is risen", "The one picture in its full colour, with nothing on it, and the name under it. Dečani, 14th century.", True),
    ], None),
]


def font(weight, size):
    return ImageFont.truetype(os.path.join(WORK, "fonts", "DMSansX-%d.ttf" % weight), size)


def wrap(text, f, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if f.getlength(trial) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + ([line] if line else [])


def picture(path, side):
    return Image.open(path).convert("RGB").resize((side, side), Image.LANCZOS)


def still(f, side):
    return picture(os.path.join(STILLS, "%03d.jpg" % f), side)


def reference(f, side):
    """The reference's own frame, small. From frame 523 its maker's name stands in the middle: it is covered, since the
    repository is public."""
    im = Image.open(os.path.join(REF, "%03d.jpg" % f)).convert("RGB")
    if f >= 523:
        w, h = im.size
        over = Image.new("L", im.size, 0)
        ImageDraw.Draw(over).ellipse((int(.36 * w), int(.44 * h), int(.66 * w), int(.58 * h)), fill=255)
        im.paste(im.filter(ImageFilter.GaussianBlur(w / 20)), (0, 0), over.filter(ImageFilter.GaussianBlur(w / 60)))
    return im.resize((side, side), Image.LANCZOS)


def card(n, item, wide):
    """One cut. Drawn on its own strip of ground, cut to its height."""
    f, more, name, note, _ = item
    w = FULL if wide else COL
    f_no, f_name, f_note = font(500, 26), font(600, 40 if wide else 33), font(400, 31 if wide else 28)
    im = Image.new("RGB", (w, w + 900), GROUND)
    d = ImageDraw.Draw(im)
    im.paste(still(f, w), (0, 0))
    y = w
    if more:
        per = max(5 if wide else 4, len(more))
        side = (w - 8 * (per - 1)) // per
        for i, g in enumerate(more):
            im.paste(still(g, side), (i * (side + 8), y + 8))
        y += side + 8
    y += 18
    small = 150 if wide else 112
    im.paste(reference(f, small), (w - small, y))
    d.text((0, y - 4), "%d  ·  %.2f s" % (n, f / 20), font=f_no, fill=INK3)
    ty = y + 30
    for line in wrap(name, f_name, w - small - 20):
        d.text((0, ty), line, font=f_name, fill=INK)
        ty += 48 if wide else 40
    ty = max(ty + 6, y + small + 10)
    for line in wrap(note, f_note, w):
        d.text((0, ty), line, font=f_note, fill=INK2)
        ty += 42 if wide else 37
    return im.crop((0, 0, w, ty + 6))


def part(k, n):
    title, when, items, foot = PARTS[k]
    rows, row = [], []
    for item in items:
        c = card(n, item, item[4])
        n += 1
        if item[4]:
            if row:
                rows.append(row)
                row = []
            rows.append([c])
        else:
            row.append(c)
            if len(row) == 2:
                rows.append(row)
                row = []
    if row:
        rows.append(row)
    f_title, f_sub, f_foot = font(600, 54), font(400, 29), font(400, 31)
    foot_lines = wrap(foot, f_foot, FULL) if foot else []
    total = 56 + 66 + 40 + 40 + 44 + sum(max(c.height for c in r) + 44 for r in rows) + (42 * len(foot_lines) + 16) + 20
    im = Image.new("RGB", (WIDE, total), GROUND)
    d = ImageDraw.Draw(im)
    d.text((PAD, 52), title, font=f_title, fill=INK)
    d.text((PAD, 124), "Facing East  ·  %d of %d  ·  %s" % (k + 1, len(PARTS), when), font=f_sub, fill=INK3)
    d.text((PAD, 164), "The small picture is the reference at the same moment.", font=f_sub, fill=INK3)
    y = 56 + 66 + 40 + 40 + 44
    for r in rows:
        for j, c in enumerate(r):
            im.paste(c, (PAD + j * (COL + GAP), y))
        y += max(c.height for c in r) + 44
    for line in foot_lines:
        d.text((PAD, y), line, font=f_foot, fill=INK2)
        y += 42
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, "%d.jpg" % (k + 1))
    im.save(path, quality=80, optimize=True, progressive=True)
    print(path, im.size, os.path.getsize(path) // 1024, "KB")
    return n


def whole():
    """The edit at a glance: every cut small, in its order, on one screen of a phone."""
    cuts = sorted([item[0] for part_ in PARTS for item in part_[2]] + [8, 20, 167, 270, 555])     # and five more, which fill the last row
    cols, gap = 6, 10
    side = (FULL - gap * (cols - 1)) // cols
    rows = -(-len(cuts) // cols)
    f_title, f_sub, f_t = font(600, 54), font(400, 29), font(400, 22)
    im = Image.new("RGB", (WIDE, 246 + rows * (side + 40) + 20), GROUND)
    d = ImageDraw.Draw(im)
    d.text((PAD, 52), "Facing East", font=f_title, fill=INK)
    d.text((PAD, 124), "28.65 s  ·  square  ·  %d stills, in order" % len(cuts), font=f_sub, fill=INK3)
    d.text((PAD, 164), "Nothing is rendered yet. The next pictures show each one large.", font=f_sub, fill=INK3)
    for i, f in enumerate(cuts):
        x, y = PAD + i % cols * (side + gap), 246 + i // cols * (side + 40)
        im.paste(still(f, side), (x, y))
        d.text((x, y + side + 3), "%.2f" % (f / 20), font=f_t, fill=INK3)
    path = os.path.join(OUT, "0.jpg")
    im.save(path, quality=84, optimize=True, progressive=True)
    print(path, im.size, os.path.getsize(path) // 1024, "KB")


def choice():
    """Still 54: the painting that stands on the board and the one that could take its place, each large, then each
    between the cuts before and after it."""
    f, near = 499, (485, 489, 494, None, 501, 503)
    ways = [("A", "On the board", "He rises", "Grünewald, about 1515. A Western painting. The face is pale and the colour loud beside the rest.",
             os.path.join(STILLS, "499.jpg")),
            ("B", "Advised", "The youth in the fire", "Dečani, 14th century. “The fire touched them not at all” (Daniel 3:50). Sung in the canon of Pascha.",
             os.path.join(STILLS, "499-furnace.jpg"))]
    f_title, f_sub, f_no, f_name, f_note = font(600, 54), font(400, 29), font(500, 26), font(600, 36), font(400, 29)
    im = Image.new("RGB", (WIDE, 1900), GROUND)
    d = ImageDraw.Draw(im)
    d.text((PAD, 52), "Still 54, two ways", font=f_title, fill=INK)
    d.text((PAD, 124), "24.90 to 25.05 s", font=f_sub, fill=INK3)
    d.text((PAD, 164), "The small picture is the reference at the same moment.", font=f_sub, fill=INK3)
    im.paste(reference(f, 150), (WIDE - PAD - 150, 52))
    y = 246
    ends = []
    for j, (letter, word, name, note, path) in enumerate(ways):
        x = PAD + j * (COL + GAP)
        im.paste(picture(path, COL), (x, y))
        d.text((x, y + COL + 16), "%s  ·  %s" % (letter, word), font=f_no, fill=INK3)
        d.text((x, y + COL + 50), name, font=f_name, fill=INK)
        ty = y + COL + 102
        for line in wrap(note, f_note, COL):
            d.text((x, ty), line, font=f_note, fill=INK2)
            ty += 38
        ends.append(ty)
    y = max(ends) + 40
    side = (FULL - 8 * (len(near) - 1)) // len(near)
    for letter, word, name, note, path in ways:
        d.text((PAD, y), "%s, in its place" % letter, font=f_no, fill=INK3)
        y += 40
        for i, g in enumerate(near):
            im.paste(picture(path, side) if g is None else still(g, side), (PAD + i * (side + 8), y))
        y += side + 30
    im = im.crop((0, 0, WIDE, y + 12))
    path = os.path.join(OUT, "54.jpg")
    im.save(path, quality=86, optimize=True, progressive=True)
    print(path, im.size, os.path.getsize(path) // 1024, "KB")


# Our four lines as he would say them, broken where he breathes, with the second each begins and the second by which it
# has ended (edit.py, LINES). The heavy word of a line is given with it.
SAID = [("0.2 to 2.1 s", ["When an Orthodox", "Christian dies,"], "Orthodox"),
        ("2.5 to 4.8 s", ["his body is laid", "facing east."], None),
        ("5.0 to 7.4 s", ["So when the dead", "are raised, he rises", "facing Christ,"], "Christ,"),
        ("7.6 to 9.0 s", ["the cross in his hands."], None)]


def voice():
    """One card to read from, on a phone."""
    pad = 72
    light, heavy = font(500, 80), font(900, 80)
    im = Image.new("RGB", (WIDE, 2400), GROUND)
    d = ImageDraw.Draw(im)
    d.text((pad, 78), "In your voice", font=font(600, 60), fill=INK)
    d.text((pad, 164), "Four lines, low and calm. Lean on the heavy words.", font=font(400, 35), fill=INK3)
    y = 276
    for when, lines, strong in SAID:
        d.text((pad, y), when, font=font(500, 35), fill=INK3)
        y += 52
        for line in lines:
            x = pad
            for word in line.split():
                f = heavy if word == strong else light
                d.text((x, y), word, font=f, fill=INK)
                x += f.getlength(word) + light.getlength(" ")
            assert x < WIDE - pad + 40, line + " is too wide for the card"
            y += 94
        y += 50
    d.text((pad, y + 6), "A quiet room, the phone a hand away, no music.", font=font(400, 38), fill=INK2)
    im = im.crop((0, 0, WIDE, y + 126))
    path = os.path.join(OUT, "voice.jpg")
    im.save(path, quality=90, optimize=True, progressive=True)
    print(path, im.size, os.path.getsize(path) // 1024, "KB")


def needed():
    out = []
    for _, _, items, _ in PARTS:
        for f, more, *_ in items:
            out += [f] + more
    return sorted(set(out))


if __name__ == "__main__":
    if sys.argv[1] == "stills":
        import edit
        os.makedirs(STILLS, exist_ok=True)
        me, of = int(sys.argv[2]), int(sys.argv[3])
        todo = [f for f in needed() if not os.path.exists(os.path.join(STILLS, "%03d.jpg" % f))]
        size = -(-len(todo) // of)
        for f in todo[me * size:(me + 1) * size]:            # neighbours together, so a picture is read once
            edit.save(edit.frame(f), os.path.join(STILLS, "%03d.jpg" % f), 94)
        print("left:", len([f for f in needed() if not os.path.exists(os.path.join(STILLS, "%03d.jpg" % f))]))
    elif sys.argv[1] == "choice":
        path = os.path.join(STILLS, "499-furnace.jpg")
        if not os.path.exists(path):
            import edit
            edit.choose(edit.FURNACE)
            edit.save(edit.frame(499), path, 94)
        choice()
    elif sys.argv[1] == "voice":
        voice()
    else:
        want = [int(v) - 1 for v in sys.argv[2:]] or range(len(PARTS))
        n = 1
        for k in range(len(PARTS)):
            n = part(k, n) if k in want else n + len(PARTS[k][2])
        if len(want) == len(PARTS):
            whole()
