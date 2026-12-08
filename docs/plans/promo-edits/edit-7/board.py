"""Promo edit 7: the storyboard, as boards to read on a phone.

  python3 docs/plans/promo-edits/edit-7/board.py

Reads the stills edit.py --stills made (.promo/edit-7/out/stills) and lays them in order, each under its number,
its second and its name, with one line saying what it is and why. Dark ground, DM Sans, 1080 wide (the design
kit's rules for anything he looks at: docs/brand/design-kit.md). Written to .promo/edit-7/out/board-N.jpg.
"""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
WORK = os.path.join(ROOT, ".promo", "edit-7")
STILLS = os.path.join(WORK, "out", "stills")
GROUND, CARD, INK = (16, 16, 19), (29, 29, 32), (255, 255, 255)   # the kit's --k-ground, --k-card, --k-ink-base
INK2, INK3 = (196, 196, 197), (148, 148, 150)                      # the ink at 75% and 55% on the ground
WIDE, PAD = 1080, 48


def font(weight, size):
    return ImageFont.truetype(os.path.join(WORK, "assets", "DMSans-%d.ttf" % weight), size)


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=f) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


BOARDS = [
    ("The noise", "Part 1 · 0:00 to 0:19 · the monitor in the dark room", [
        ("01-latest-report", "0:00", "The room wakes",
         "Black, then smoke, a window and a monitor. LATEST REPORT is typed on it. The reference's own opening."),
        ("02-church-scandal", "0:04", "A church in scandal",
         "Your NBC clip. Only the anchor and the headline: the man who was abused and the photos are left out."),
        ("03-below-majority", "0:08", "The churches emptying",
         "Fox reads Gallup's report of 2021: church membership below half of Americans, for the first time."),
        ("04-loneliness", "0:10", "Gen Z alone",
         "ABC7, 2024: Loneliness hits Gen Z."),
        ("05-nation-divided", "0:12", "A nation divided",
         "ABC, the fires of 2020."),
        ("06-street-clash", "0:14", "Left and right in the street",
         "CBS, Charlottesville 2017. One riot from each side, so neither side is the villain."),
    ], "From 0:15 the cuts come faster, one on every beat, through these same broadcasts. At 0:19 it cuts to black in the middle of a word."),
    ("The question, the answer", "Parts 2 and 3 · 0:19 to 0:38 · the search and the articles", [
        ("07-search-close", "0:19", "The question is typed",
         "The search bar filmed close and slanted, a letter at a time. Copied 1 to 1 from the reference."),
        ("08-google", "0:23", "Is Christianity dying in America",
         "Google's real page, with the question in its real field."),
        ("09-article-close", "0:26", "The highlight",
         "Pew Research, 2019. The real page, with the highlight drawn across the headline as the reference does."),
        ("10-article-head", "0:30", "The pages run fast",
         "Quick cuts of the real pages. Pew: Decline of Christianity Continues at Rapid Pace."),
        ("11-gallup", "0:31", "Gallup, 2021",
         "Falls Below Majority for First Time."),
        ("12-the-turn", "0:34", "The turn",
         "The cuts stop. Pew, 2025: the decline Has Slowed, May Have Leveled Off. This is where it pivots."),
        ("13-resurgence", "0:36", "The return",
         "Barna, 2025: Young Adults Lead a Resurgence in Church Attendance."),
    ], "Every headline is real, with its date on screen. Nothing is written by us."),
    ("The name", "Part 4 · 0:38 to 0:45 · then the trailer goes on", [
        ("14-title-torn", "0:38", "Interference",
         "The title arrives through static, as the reference's does. Silver, Purify's colour, where theirs is green."),
        ("15-title", "0:39", "The noise stops",
         "INTRODUCING PURIFY 2.0, still and quiet after 38 seconds of noise. The name is the calm."),
        ("16-from", "0:41", "Who it is from",
         "Where the reference says Directed by."),
        ("17-mark", "0:43", "The cross",
         "Clean and still. The cross is never put through the static."),
    ], "The rest of the trailer picks up from here, part by part."),
]


def board(n, title, sub, rows, foot, whole=False):
    """One board. whole: show each still with its black bars, for stills that carry words in them."""
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    f_title, f_sub = font(600, 54), font(400, 30)
    f_no, f_name, f_note, f_foot = font(500, 26), font(600, 40), font(400, 31), font(400, 30)
    text_w = WIDE - 2 * PAD
    pic_h = round(WIDE * (1080 if whole else 864) / 1920)
    heights = []
    for _, _, _, note in rows:
        heights.append(34 + 50 + 16 + pic_h + 20 + 42 * len(wrap(probe, note, f_note, text_w)) + 44)
    foot_lines = wrap(probe, foot, f_foot, text_w - 56)
    total = 70 + 66 + 44 + 46 + sum(heights) + 40 * len(foot_lines) + 56 + 60
    im = Image.new("RGB", (WIDE, total), GROUND)
    d = ImageDraw.Draw(im)
    y = 70
    d.text((PAD, y), title, font=f_title, fill=INK)
    y += 66
    d.text((PAD, y + 6), sub, font=f_sub, fill=INK3)
    y += 44 + 46
    for (name, when, label, note), h in zip(rows, heights):
        d.text((PAD, y), "%s  ·  %s" % (name[:2].lstrip("0"), when), font=f_no, fill=INK3)
        y += 34
        d.text((PAD, y), label, font=f_name, fill=INK)
        y += 50 + 16
        still = Image.open(os.path.join(STILLS, name + ".jpg"))
        still = (still if whole else still.crop((0, 108, 1920, 972))).resize((WIDE, pic_h), Image.LANCZOS)
        im.paste(still, (0, y))
        y += pic_h + 20
        for line in wrap(d, note, f_note, text_w):
            d.text((PAD, y), line, font=f_note, fill=INK2)
            y += 42
        y += 44
    box_h = 40 * len(foot_lines) + 56
    d.rounded_rectangle((PAD, y, WIDE - PAD, y + box_h), radius=18, fill=CARD)
    yy = y + 28
    for line in foot_lines:
        d.text((PAD + 28, yy), line, font=f_foot, fill=INK2)
        yy += 40
    out = os.path.join(WORK, "out", "board-%d.jpg" % n)
    im.save(out, quality=90)
    print(out, im.size)


if __name__ == "__main__":
    for i, (title, sub, rows, foot) in enumerate(BOARDS, 1):
        board(i, title, sub, rows, foot)
