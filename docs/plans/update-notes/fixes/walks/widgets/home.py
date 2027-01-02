# home.py <dir of drawn widgets> <wallpaper> <out.webp> <slot,slot,...> [time]: a phone's home screen with the widgets standing on it.
# A slot is a drawn file's name; a name ending in -b is four cells wide, in -t two. Two pages of one phone, 411 by 891 at 2 pixels to a dp.
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
d, wall, out, slots = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
T = Path(__file__).resolve().parents[6]; K = 2; W, H = 411 * K, 891 * K
font = lambda s: ImageFont.truetype(str(T / 'android/app/src/main/res/font/dm_sans_semibold.ttf'), s * K)
def paper():
    i = Image.open(wall).convert('RGB'); w = i.height * W / H; x = (i.width - w) * 0.62
    return i.crop((int(x), 0, int(x + w), i.height)).resize((W, H), Image.LANCZOS)
def cover(name, w, h): return Image.open(f'{d}/{name}.png').convert('RGBA').resize((w * K, h * K), Image.LANCZOS)
def page(names, n, of):
    s = paper().convert('RGBA'); p = ImageDraw.Draw(s)
    p.text((26 * K, 13 * K), (sys.argv + [''] * 5)[5] or '9:30', font=font(14), fill='white')
    p.rounded_rectangle((365 * K, 16 * K, 385 * K, 27 * K), 3 * K, fill='white')
    y, x = 52, 17
    for name in names:
        wide = name.endswith('-b'); w, h = (376, 200) if wide else (184, 200)
        s.alpha_composite(cover(name, w, h), (x * K, y * K))
        if wide or x > 100: y += h + 12; x = 17
        else: x += w + 8
    for k in range(of):
        cx = 411 / 2 + (k - (of - 1) / 2) * 14
        p.ellipse(((cx - 3) * K, 742 * K, (cx + 3) * K, 748 * K), fill=(255, 255, 255, 255 if k == n else 110))
    icon = Image.open(T / 'public/icon-192.png').convert('RGBA').resize((58 * K, 58 * K), Image.LANCZOS)
    m = Image.new('L', icon.size, 0); ImageDraw.Draw(m).ellipse((0, 0, *icon.size), fill=255)
    s.paste(icon, (int((411 / 2 - 29) * K), 772 * K), m)
    t = 'Purify'; p.text(((411 * K - p.textlength(t, font=font(12))) / 2, 834 * K), t, font=font(12), fill='white')
    m = Image.new('L', s.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, H - 1), 34 * K, fill=255); s.putalpha(m)
    return s
pages = [slots[i:i + 4] for i in range(0, len(slots), 4)]; g = 24 * K
S = Image.new('RGB', (len(pages) * (W + g) - g, H), (17, 17, 19))
for n, names in enumerate(pages): i = page(names, n, len(pages)); S.paste(i, (n * (W + g), 0), i)
S.save(out, quality=88, method=6); print(out, S.size)
