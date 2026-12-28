# The grounds of the four designs, 868 by 1928 (his phone at 2): the house's own drawings (docs/brand/art/mist/picked/), the front page's hills, and the prayer's icon.
#   python3 docs/plans/v2.1/prayer-screen/variants/grounds.py <out>
import os, sys
from PIL import Image
import numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../../'); D=os.path.join(sys.argv[1],''); W,H=868,1928
ease=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1)); rng=np.random.default_rng(3)
def save(g,name): Image.fromarray(np.clip(g+rng.normal(0,.8,g.shape),0,255).astype(np.uint8)).convert('RGB').save(D+name,quality=95)
def foot(file,cut,sink,top,fade,by=1.0,dark=.6,last=1720,flip=False):
    m=Image.open(R+file).convert('L'); s=W/(cut[2]-cut[0]); c=np.asarray(m.crop(cut).resize((W,int((cut[3]-cut[1])*s)),Image.LANCZOS)).astype(np.float32); y=H-c.shape[0]+sink; f=ease((np.arange(c.shape[0])+top)/fade)[:,None]
    g=np.full((H,W),9.5,np.float32); g[y:]=(c*f*by+9.5*(1-f))[:H-y]; k=np.ones(H,np.float32); k[last:]=np.linspace(1,dark,H-last); g=g*k[:,None]; return g[:,::-1] if flip else g
save(foot('docs/brand/art/mist/picked/empty-offline.jpg',(290,120,990,1024),92,0,520,dark=.62),'g-hour.jpg')        # B, evening
save(foot('docs/brand/art/mist/picked/onboarding-quiet.jpg',(292,0,932,765),20,10,360,by=.9,dark=.5,last=1700,flip=True),'g-dawn.jpg')  # B, morning, facing as he faces on Today
w=Image.open(R+'public/front/church-wide-2x.v1.webp').convert('L'); s=.80; c=np.asarray(w.crop((620,0,620+int(W/s),1500)).resize((W,int(1500*s)),Image.LANCZOS)).astype(np.float32); g=np.zeros((H,W),np.float32); y=H-c.shape[0]+40; g[y:]=(c*ease(np.arange(c.shape[0])/260)[:,None])[:H-y]*.78; save(g,'g-mist.jpg')  # D
i=Image.open(R+'public/sections/prayers.v4.jpg').convert('RGB'); a=np.asarray(i.resize((W,int(i.height*W/i.width)),Image.LANCZOS)).astype(np.float32); n=min(a.shape[0],H); yy=np.arange(n); k=.86*(1-ease((yy-470)/390))*(.42+.58*ease((yy-60)/230)); N=np.array([10,10,12],np.float32); g=np.zeros((H,W,3),np.float32)+N; g[:n]=a[:n]*k[:,None,None]+N*(1-k)[:,None,None]
Image.fromarray(np.clip(g,0,255).astype(np.uint8)).save(D+'g-icon.jpg',quality=95)  # A
