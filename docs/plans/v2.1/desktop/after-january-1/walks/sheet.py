# sheet.py <out> <cols> <scale> <files...> : contact sheet with a label under each picture
import sys
from PIL import Image, ImageDraw
out,cols,scale=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); fs=sys.argv[4:]
ims=[]
for f in fs:
    i=Image.open(f).convert("RGB"); i=i.resize((int(i.width*scale),int(i.height*scale)),Image.LANCZOS); ims.append((f.split("/")[-1].replace(".png",""),i))
w=max(i.width for _,i in ims); rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]; hs=[max(i.height for _,i in r)+16 for r in rows]
S=Image.new("RGB",(cols*(w+8),sum(hs)+8),(70,70,70)); d=ImageDraw.Draw(S); y=4
for r,h in zip(rows,hs):
    for n,(name,i) in enumerate(r): S.paste(i,(n*(w+8)+4,y)); d.text((n*(w+8)+6,y+i.height+2),name[-34:],fill=(255,255,255))
    y+=h
S.save(out); print(S.size)
