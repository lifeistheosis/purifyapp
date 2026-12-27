import sys,glob
from PIL import Image
# sheet.py out.jpg cols cellw files...
out,cols,cw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((cw,round(i.height*cw/i.width)),Image.LANCZOS) for i in ims]
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]; H=sum(max(i.height for i in r)+8 for r in rows)
s=Image.new('RGB',(cols*(cw+8),H),(200,60,60)); y=0
for r in rows:
    x=0
    for i in r: s.paste(i,(x,y)); x+=cw+8
    y+=max(i.height for i in r)+8
s.save(out,quality=85); print(out,s.size)
