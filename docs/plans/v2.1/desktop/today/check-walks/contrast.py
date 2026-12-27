# For each word: its colour as painted (the pixels that differ most from the bare picture) against the ground behind it (the bare picture's worst place under the word).
import sys, json, numpy as np
from PIL import Image
def lum(a):
    a=a/255.0; a=np.where(a<=0.03928,a/12.92,((a+0.055)/1.055)**2.4); return a[...,0]*0.2126+a[...,1]*0.7152+a[...,2]*0.0722
for tag in sys.argv[1:]:
    A=np.asarray(Image.open(f"pal-{tag}.png").convert("RGB")).astype(float); B=np.asarray(Image.open(f"pal-{tag}-bare.png").convert("RGB")).astype(float); LA,LB=lum(A),lum(B); out=[]
    for b in json.load(open(f"pal-{tag}.json")):
        for k in "xywh": b[k]*=2
        x0,y0,x1,y1=int(max(0,b["x"])),int(max(0,b["y"])),int(b["x"]+b["w"])+1,int(b["y"]+b["h"])+1; a,c=LA[y0:y1,x0:x1],LB[y0:y1,x0:x1]
        if a.size==0: continue
        d=np.abs(a-c); m=d>0.6*d.max() if d.max()>0.004 else None
        if m is None: out.append((0,b,"not painted")); continue
        ink=np.median(a[d>=np.quantile(d[m],0.8)]) if m.any() else a.max(); lo,hi=np.quantile(c,0.02),np.quantile(c,0.98); worst=hi if ink>np.median(c) else lo
        r=(max(ink,worst)+0.05)/(min(ink,worst)+0.05); out.append((r,b,""))
    out.sort(key=lambda t:t[0]); big=lambda b:b["f"]>=24 or (b["f"]>=18.6 and b["b"]>=700); fail=[(r,b,w) for r,b,w in out if r<(3 if big(b) else 4.5)]
    print(f"{tag}: {len(out)} words, lowest {out[0][0]:.1f}; under the measure {len(fail)}: "+"; ".join(f'"{b["t"]}" {r:.1f}{(" "+w) if w else ""}' for r,b,w in fail[:8]))
