# The reveals, a row each, the time under each frame: python3 -I strips.py <out.jpg> <name=dir:first:step:count:width> ...
# A film's frames are named by the time they were seen at (ms, after the last dash).
import os, re, sys
from PIL import Image, ImageDraw, ImageFont
out, rows = sys.argv[1], sys.argv[2:]
GROUND, GAP = (104, 104, 108), 14
FONT = ImageFont.truetype(os.environ["FONT"], 20) if os.environ.get("FONT") else ImageFont.load_default(20)
made = []
for row in rows:
    name, rest = row.split("=")
    d, first, step, count, w = rest.split(":")
    names = sorted(os.listdir(d))
    if os.environ.get("TURN") and names[0][1] == "-" and names[0].endswith(".jpg"): names = [n for n in names if n.startswith(os.environ["TURN"] + "-")]
    names = names[int(first)::int(step)][: int(count)]
    ims = [Image.open(os.path.join(d, n)).convert("RGB") for n in names]
    w = int(w); h = round(ims[0].height * w / ims[0].width)
    line = Image.new("RGB", (len(ims) * (w + GAP) + GAP, h + 78), GROUND)
    pen = ImageDraw.Draw(line)
    pen.text((GAP, 10), name.replace("_", " "), fill="white", font=FONT)
    for i, (n, im) in enumerate(zip(names, ims)):
        x = GAP + i * (w + GAP)
        line.paste(im.resize((w, h), Image.LANCZOS), (x, 42))
        pen.text((x, h + 48), f"{int(re.search(r'-(\d+)(?:ms)?\.', n).group(1)) / 1000:.2f} s", fill=(225, 225, 228), font=FONT)
    made.append(line)
W = max(l.width for l in made)
sheet = Image.new("RGB", (W, sum(l.height for l in made)), GROUND)
y = 0
for l in made: sheet.paste(l, (0, y)); y += l.height
sheet.save(out, quality=82, optimize=True, progressive=True)
print(out, sheet.size, os.path.getsize(out) // 1024, "KB")
