# files.py <body> <page> <out> : the two files a browser gets, from a body and a page of the app, both kept beside this without loss
#   python3 files.py front-large saint-paul files/phone-paul.v1      (Pillow 11.3 or newer, numpy; no Blender)
#   front-large is phone.py's own: `phone.py front-large 0 0 0 2340 96` in Blender, a body 1081 wide where the drawing's was 970
import os, shutil, subprocess, sys, tempfile
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
body, page, out = sys.argv[1:4]
with tempfile.TemporaryDirectory() as t:
    Image.open(f"{here}/{body}.webp").convert("RGBA").save(f"{t}/body.png"); shutil.copy(f"{here}/{body}.json", f"{t}/body.json")
    Image.open(f"{here}/{page}.webp").convert("RGB").save(f"{t}/page.png")
    subprocess.run([sys.executable, f"{here}/dress.py", f"{t}/body", f"{t}/page.png", f"{t}/dressed.png"], check=True, stdout=subprocess.DEVNULL)
    im = Image.open(f"{t}/dressed.png"); im.load()
im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox())
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
im.save(f"{out}.avif", quality=58, speed=3, subsampling="4:2:0")
im.save(f"{out}.webp", quality=90, method=6, alpha_quality=100)
for k in ("avif", "webp"): print(f"{os.path.basename(out)}.{k}", *im.size, round(os.path.getsize(f"{out}.{k}") / 1024), "KB")
