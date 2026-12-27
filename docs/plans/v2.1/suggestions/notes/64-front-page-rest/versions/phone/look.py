# look.py <name> <body> <screen png> : dresses a body, cuts it to itself, and saves it for the drawing at the size the page can use
import subprocess, sys, re
from PIL import Image
name, body, shot = sys.argv[1:4]
import os; D = os.environ.get("ROOT", ".")
subprocess.run([sys.executable, "dress.py", f"out/{body}", shot, f"out/{name}.png"], check=True, stdout=subprocess.DEVNULL)
im = Image.open(f"out/{name}.png"); a = im.getchannel("A").point(lambda v: 255 if v > 6 else 0)
im = im.crop(a.getbbox())
import os; os.makedirs(f"{D}/public/front/look", exist_ok=True)
im.save(f"{D}/public/front/look/{name}.webp", quality=90, method=6, alpha_quality=100)
p = f"{D}/components/marketing/front/path/looks/PathAppLooks.tsx"; s = open(p).read()
key = name if re.match(r"^\w+$", name) else f'"{name}"'
s = re.sub(rf"(\n  {re.escape(key)}: {{ )w: \d+, h: \d+", rf"\g<1>w: {im.width}, h: {im.height}", s); open(p, "w").write(s)
print(name, im.size, os.path.getsize(f"{D}/public/front/look/{name}.webp") // 1024, "KB")
