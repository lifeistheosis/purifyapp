import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; w=int(sys.argv[2]); cols=int(sys.argv[3]); fs=sys.argv[4:]
ims=[]
for f in fs:
    im=Image.open(f).convert("RGB"); im=im.resize((w,int(im.height*w/im.width))); d=ImageDraw.Draw(im); d.rectangle([0,0,w,14],fill="white"); d.text((3,1),f.split("/")[-1][:-4],fill="black"); ims.append(im)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
H=sum(max(i.height for i in r)+8 for r in rows); s=Image.new("RGB",(cols*(w+8),H),"#777"); y=0
for r in rows:
    for k,i in enumerate(r): s.paste(i,(k*(w+8),y))
    y+=max(i.height for i in r)+8
s.save(out)
