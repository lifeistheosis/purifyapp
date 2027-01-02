# sheet.py <dir> <out.png> <columns> [names...]: lay drawn widgets on a grey field
import sys,os
from PIL import Image, ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); names=sys.argv[4:] or sorted(f[:-4] for f in os.listdir(d) if f.endswith('.png'))
ims=[(n,Image.open(f'{d}/{n}.png').convert('RGBA')) for n in names]; g=24
rows=[ims[i:i+c] for i in range(0,len(ims),c)]
W=max(sum(i.width+g for _,i in r) for r in rows)+g; H=sum(max(i.height for _,i in r)+g+22 for r in rows)+g
S=Image.new('RGB',(W,H),(126,138,150)); dr=ImageDraw.Draw(S); y=g
for r in rows:
    x=g
    for n,i in r: dr.text((x,y),n,fill='white'); S.paste(i,(x,y+16),i); x+=i.width+g
    y+=max(i.height for _,i in r)+g+22
S.save(o); print(S.size)
