# page.py <out.jpg> <columns> <width of each> <window.png> ...    a computer's windows, in the order they are met
import sys
from PIL import Image
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
pics = [Image.open(p).convert("RGB") for p in sys.argv[4:]]
pics = [p.resize((w, round(p.height * w / p.width)), Image.LANCZOS) for p in pics]
gap, h = max(12, w // 60), max(p.height for p in pics)
rows = -(-len(pics) // cols)
sheet = Image.new("RGB", (cols * w + (cols + 1) * gap, rows * h + (rows + 1) * gap), (104, 104, 108))
for i, p in enumerate(pics):
    sheet.paste(p, (gap + (i % cols) * (w + gap), gap + (i // cols) * (h + gap)))
sheet.save(out, quality=86, optimize=True, progressive=True)
print(out, sheet.size)
