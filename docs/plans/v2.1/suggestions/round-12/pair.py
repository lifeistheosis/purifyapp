# Round 12: today's screen and the proposed one side by side, at the same scale, each under its word.
#   python3 docs/plans/v2.1/suggestions/round-12/pair.py <item>
import sys, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "one-by-one")
n = int(sys.argv[1]); nn = f"{n:02d}"
now = Image.open(os.path.join(HERE, f"{nn}.jpg")).convert("RGB")
after = Image.open(os.path.join(HERE, f"{nn}-after.jpg")).convert("RGB")
W = 520  # each side, at the same scale: both are drawn at 2x a 390 point phone
now = now.resize((W, round(now.height * W / now.width)))
after = after.resize((W, round(after.height * W / after.width)))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
gap, top = 24, 56
sheet = Image.new("RGB", (W * 2 + gap, top + max(now.height, after.height)), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for i, (word, im) in enumerate((("Now", now), ("Proposed", after))):
    x = i * (W + gap)
    d.text((x + 6, 12), word, fill=(20, 20, 22), font=font)
    sheet.paste(im, (x, top))
sheet.save(os.path.join(HERE, f"{nn}-pair.jpg"), quality=84)
print(f"{nn}-pair.jpg", sheet.size)
