# python3 webp.py <folder of PNGs> <folder for WebPs> : each picture at its full size, quality 95.
import sys,glob,os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src,dst=sys.argv[1:3]; os.makedirs(dst,exist_ok=True)
def one(f):
    o=os.path.join(dst,"ba-"+os.path.basename(f)[:-4]+".webp"); Image.open(f).convert("RGB").save(o,"WEBP",quality=95,method=6); return os.path.getsize(o)
if __name__=="__main__":
    fs=sorted(glob.glob(src+"/*.png"))
    with ProcessPoolExecutor(4) as e: s=list(e.map(one,fs))
    print(len(s),"pictures,",sum(s)//1024,"KB in all, the largest",max(s)//1024,"KB")
