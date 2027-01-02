import json,sys,math
from PIL import Image,ImageDraw
# as WidgetArt.cut does it
def cut(im,aspect,fx,fy,frm):
    w,h0=im.size; head=round(h0*frm); h=h0-head
    cw=min(w,round(h*aspect)); ch=min(h,round(w/aspect))
    x=max(0,min(w-cw,round(w*fx-cw/2))); y=max(0,min(h-ch,round(h*fy-ch/2)))
    return im.crop((x,head+y,x+cw,head+y+ch))
L=json.load(open('/home/user/rig/icons.json')); which=sys.argv[1]; aspect=float(sys.argv[2]); fy=float(sys.argv[3]); out=sys.argv[4]
def sh(e):
    w,h=Image.open('/home/user/purifyapp/'+e['icon']).size; return w/(h*(1-e.get('from',0)))
L=[dict(e,s=sh(e)) for e in L]; L.sort(key=lambda e:e['s'])
if which=='wide': L=[e for e in L if e['s']>aspect]
elif which=='feast': L=[e for e in L if e.get('feast')]
else:
    a,b=map(int,which.split('-')); L=L[a:b]
W=120; H=round(W/aspect); cols=int(sys.argv[5]) if len(sys.argv)>5 else 14; rows=math.ceil(len(L)/cols)
S=Image.new('RGB',(cols*(W+6),rows*(H+18)),'#222'); d=ImageDraw.Draw(S)
for i,e in enumerate(L):
    im=Image.open('/home/user/purifyapp/'+e['icon']).convert('RGB'); c=cut(im,aspect,.5,fy,e.get('from',0)).resize((W,H))
    x=(i%cols)*(W+6); y=(i//cols)*(H+18); S.paste(c,(x,y)); d.text((x,y+H+2),f"{e['slug'][:16]} {e['s']:.2f}",fill='#ddd')
S.save(out); print(len(L),S.size)
