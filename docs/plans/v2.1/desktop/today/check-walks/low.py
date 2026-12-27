# The lowest words of one picture by name, and the bar's drawn icons against the ground they lie on.
import sys, json, numpy as np
from PIL import Image
def lum(a):
    a=a/255.0; a=np.where(a<=0.03928,a/12.92,((a+0.055)/1.055)**2.4); return a[...,0]*0.2126+a[...,1]*0.7152+a[...,2]*0.0722
def ratio(p,q): return (max(p,q)+0.05)/(min(p,q)+0.05)
for tag in sys.argv[1:]:
    A=lum(np.asarray(Image.open(f"pal-{tag}.png").convert("RGB")).astype(float)); B=lum(np.asarray(Image.open(f"pal-{tag}-bare.png").convert("RGB")).astype(float)); rows=[]
    boxes=json.load(open(f"pal-{tag}.json")); keys=[k for k in boxes[0] if k not in "xywh"]
    for b in boxes:
        x0,y0,x1,y1=[int(v) for v in (max(0,b["x"]*2),max(0,b["y"]*2),(b["x"]+b["w"])*2+1,(b["y"]+b["h"])*2+1)]; a,c=A[y0:y1,x0:x1],B[y0:y1,x0:x1]
        if a.size==0: continue
        d=np.abs(a-c)
        if d.max()<=0.004: continue
        m=d>0.6*d.max(); ink=np.median(a[m]); ground=np.percentile(c,98 if ink>np.median(c) else 2); rows.append((round(float(ratio(ink,ground)),1),{k:b[k] for k in keys}))
    print(tag,[ (r,{k:(str(v)[:34]) for k,v in w.items()}) for r,w in sorted(rows,key=lambda x:x[0])[:3]])
    W=A.shape[1]; d=np.abs(A[20:124]-B[20:124]); xs=np.where((d>0.15).any(axis=0))[0]; xs=xs[xs>W*0.7]
    if len(xs):
        groups=np.split(xs,np.where(np.diff(xs)>24)[0]+1)
        for g in groups:
            if len(g)<8: continue
            a,c=A[20:124,g[0]:g[-1]+1],B[20:124,g[0]:g[-1]+1]; e=np.abs(a-c); m=e>0.6*e.max(); ink=np.median(a[m]); near=c[m]; print("   an icon at x",g[0]//2,"to",g[-1]//2,": usual ground",round(float(ratio(ink,np.median(near))),1),"to 1, the brightest tenth",round(float(ratio(ink,np.percentile(near,90))),1),"to 1")
