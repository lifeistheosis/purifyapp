# Two folders of pictures laid over each other: how many pixels differ, and where.   over.py <a> <b>
import os,sys
from PIL import Image, ImageChops
a,b=sys.argv[1:3]; bad=0
for f in sorted(os.listdir(a)):
    if not os.path.exists(f"{b}/{f}"): print("missing",f); bad+=1; continue
    x=Image.open(f"{a}/{f}").convert("RGB"); y=Image.open(f"{b}/{f}").convert("RGB")
    if x.size!=y.size: print("size",f,x.size,y.size); bad+=1; continue
    d=ImageChops.difference(x,y); box=d.getbbox()
    if box:
        g=d.convert("L"); h=g.histogram(); n=sum(h[1:]); big=sum(h[24:]); print(f"{f}: {n} pixels differ, {big} of them plainly, within {box}"); bad+= 1 if big else 0
    else: print(f"{f}: the same")
print("DIFFERENT:",bad)
