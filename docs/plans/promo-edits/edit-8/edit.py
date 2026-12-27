"""Promo edit 8, "Facing East": the film, frame by frame.

It stands on the reference one to one: the same shots at the same seconds, as near and as dark, with the same light, the
same breaks and the same words' place and size, and Orthodox pictures in them. The numbers are the reference's own frames,
twenty a second, 1 to 572.

  skull.py    1 to 162     Adam's skull in white paint, with the first three lines and the fourth's beginning
  treated.py  163 to 207   the drop: torn, burnt, drawn and printed frames; and the short torn runs between later shots
  shots.py    208 to 522   the shots
  ending.py   523 to 572   the name, one white breath, the skull as smoke, and the red that takes it
  words.py    the four lines, and how they come and go
  look.py, treat.py, cards.py   the tools: the measured light, the breaks, what is printed or stamped

  python3 -I edit.py still <frame> ...      single frames, into .promo/edit-8/out/stills/
  python3 -I edit.py sheet <file> <columns> <cell> <frame> ...      a few of them on one sheet

The first design, which followed the reference in its spirit only, is kept in first/.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True

import ending
import shots
import treated
from look import *
from skull import skull

STILLS = os.path.join(OUT, "stills")


def drawn(f):
    n = int(f)
    if n <= 162:
        return skull(f)
    if n >= 523:
        return ending.end(f)
    if n <= 207 or n in treated.FRAMES:
        return treated.treated(n)
    return shots.picture(f)


def frame(f):
    """The film at a frame. f may stand between two of the reference's frames where a thing moves."""
    return their_ends(np.clip(drawn(f), 0, 1).astype(np.float32), f)


if __name__ == "__main__":
    what, rest = sys.argv[1], sys.argv[2:]
    if what == "still":
        for a in rest:
            save(frame(float(a)), os.path.join(STILLS, "%03d.jpg" % int(float(a))))
    if what == "sheet":
        out, cols, cell = rest[0], int(rest[1]), int(rest[2])
        fs = [int(a) for a in rest[3:]]
        w = Image.new("RGB", (cols * (cell + 6) - 6, -(-len(fs) // cols) * (cell + 6) - 6), (20, 21, 24))
        for i, f in enumerate(fs):
            p = os.path.join(STILLS, "%03d.jpg" % f)
            if not os.path.exists(p):
                save(frame(f), p)
            w.paste(Image.open(p).resize((cell, cell), Image.LANCZOS), (i % cols * (cell + 6), i // cols * (cell + 6)))
        w.save(out, quality=92)
