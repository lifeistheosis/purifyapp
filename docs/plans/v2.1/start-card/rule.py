# Our own drawing of the prayer corner without the painted icon on its wall: the lamp's own round light is carried across the place.
import numpy as np, os, sys
from PIL import Image, ImageFilter
SRC,OUT=sys.argv[1:3]
a=np.asarray(Image.open(SRC).convert('L')).astype(np.float64); H,W=a.shape
Y0,Y1,X0,X1=112,318,280,457
yy,xx=np.mgrid[0:H,0:W].astype(np.float64); cy,cx=205.0,515.0
r=np.hypot(yy-cy,xx-cx); ang=np.degrees(np.arctan2(yy-cy,xx-cx))
free=(ang>-62)&(ang<6)&(xx>cx+44)                         # the bare wall at the lamp's right, over the smoke
R=np.arange(60,300); prof=np.array([np.median(a[free&(np.abs(r-k)<2)]) for k in R]); prof=np.convolve(np.pad(prof,8,mode='edge'),np.ones(17)/17,'valid')
base=np.interp(r,R,prof)
sm=np.asarray(Image.fromarray(a.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float64)
# what the wall round the hole differs from that light by, carried in smoothly (a membrane over the difference)
d=np.zeros((H,W)); d[:]=sm-base
f=d[Y0-1:Y1+1,X0-1:X1+1].copy(); e=lambda v,k=13: np.convolve(np.pad(v,k,mode='edge'),np.ones(2*k+1)/(2*k+1),'valid')
f[0]=e(f[0]); f[-1]=e(f[-1]); f[:,0]=e(f[:,0]); f[:,-1]=e(f[:,-1]) if False else 0*f[:,-1]+np.interp(np.arange(f.shape[0]),[0,f.shape[0]-1],[f[0,-1],f[-1,-1]])
f[1:-1,1:-1]=f[0].mean()/2+f[-1].mean()/2
for _ in range(9000): f[1:-1,1:-1]=(f[:-2,1:-1]+f[2:,1:-1]+f[1:-1,:-2]+f[1:-1,2:])/4
fill=base.copy(); fill[Y0-1:Y1+1,X0-1:X1+1]+=f
m=np.zeros((H,W)); m[Y0+9:Y1-9,X0+9:X1-6]=1; m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float64)/255; m[:Y0]=0; m[Y1:]=0; m[:,:X0]=0; m[:,X1:]=0
b=a*(1-m)+fill*m
b=np.clip(b+np.random.default_rng(11).normal(0,1.5,b.shape),0,255).round().astype(np.uint8)
Image.fromarray(b).convert('RGB').save(OUT,quality=93,method=6); print(os.path.getsize(OUT)//1024,'KB', b.shape)
e2=np.clip(b.astype(float)*3,0,255).astype(np.uint8); Image.fromarray(np.hstack([b,e2])).resize((1366,510)).save(OUT+'.look.png')
