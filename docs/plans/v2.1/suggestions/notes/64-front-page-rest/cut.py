# cut.py <tall.png> <out.jpg> <scale> <window height, css px> <dpr>   one long page, cut into windows that follow each other, side by side
import sys
from PIL import Image
src, out, scale, high, dpr = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
im = Image.open(src).convert("RGB")
h = high*dpr
n = -(-im.height//h)
g = int(30*dpr)
s = Image.new("RGB", (n*im.width+(n+1)*g, h+2*g), (110, 110, 116))
for k in range(n):
    s.paste(im.crop((0, k*h, im.width, min((k+1)*h, im.height))), (g+k*(im.width+g), g))
s = s.resize((int(s.width*scale), int(s.height*scale)), Image.LANCZOS)
s.save(out, quality=88)
print(out, s.size, n, "windows")
