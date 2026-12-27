# The twelve founders for "From Christ to today", five wide by six tall. Each is a part of its own file, never changed:
# the head and its halo about half the height, so all twelve faces are seen at one size.
import sys, json
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
D = "/tmp/claude-0/s/437071957538/scratchpad"
APP = f"{D}/draw/public"
L = f"{D}/commons/look"
OUT = f"{D}/draw/public/history/churches"
# name: (file, x of the middle, top, width) in the file's own pixels
CUTS = {
  "jerusalem": (f"{L}/jamesflor.jpg", 620, 74, 340),
  "antioch": (f"{APP}/covers/saints/apostle-peter.v1.jpg", 610, 10, 700),
  "alexandria": (f"{APP}/covers/authors/apostle-mark.v1.jpg", 290, 0, 560),
  "rome": (f"{L}/peter-sinai.jpg", 375, 195, 640),
  "constantinople": (f"{APP}/covers/saints/apostle-andrew.v1.jpg", 440, 10, 760),
  "cyprus": (f"{L}/barnabasluke.jpg", 410, 85, 470),
  "greece": (f"{D}/founders/dionysius.img", 1055, 210, 960),
  "georgia": (f"{L}/ninotbil.jpg", 241, 31, 430),
  "bulgaria": (f"{L}/boris.jpg", 632, 385, 610),
  "russia": (f"{D}/founders/vladimir.img", 1170, 150, 800),
  "serbia": (f"{L}/sava.jpg", 460, 0, 720),
  "romania": (f"{L}/argeshchurch.jpg", 480, 40, 900),
}
CUTS.update(json.load(open(f"{D}/work/cutmore.json")) if len(sys.argv) > 1 else {})
W, H = 540, 648
im2 = Image.new("RGB", (6 * 280, 2 * 336), (0, 0, 0))
import os
os.makedirs(OUT, exist_ok=True)
order = ["jerusalem","antioch","alexandria","rome","constantinople","cyprus","greece","georgia","bulgaria","russia","serbia","romania"]
for name, (src, cx, top, w) in CUTS.items():
    im = Image.open(src).convert("RGB")
    h = w * H / W
    x = max(0, min(im.width - w, cx - w / 2)); y = max(0, min(im.height - h, top))
    c = im.crop((round(x), round(y), round(x + w), round(y + h)))
    k = W / w
    # Never enlarged: a cut smaller than the page's largest size is served at its own.
    if w > W: c = c.resize((W, H), Image.LANCZOS)
    c.save(f"{OUT}/{name}.v1.webp", quality=80, method=6)
    c.save(f"{OUT}/{name}.v1.avif", quality=58)
    s = c.resize((300, 360), Image.LANCZOS)
    s.save(f"{OUT}/{name}-s.v1.webp", quality=80, method=6)
    s.save(f"{OUT}/{name}-s.v1.avif", quality=58)
    print(f"{name:15} from {im.size} at {round(x)},{round(y)} {w}x{round(h)}  {k:.2f}x", os.path.getsize(f"{OUT}/{name}.v1.avif") // 1024, "KB avif", os.path.getsize(f"{OUT}/{name}.v1.webp") // 1024, "KB webp; small", os.path.getsize(f"{OUT}/{name}-s.v1.avif") // 1024, "KB avif")
    i = order.index(name); im2.paste(c.resize((270, 324), Image.LANCZOS), ((i % 6) * 280, (i // 6) * 336))
im2.save(f"{D}/pics/twelve.jpg", quality=88)
