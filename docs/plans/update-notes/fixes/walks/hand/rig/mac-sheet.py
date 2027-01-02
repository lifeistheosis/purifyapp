import sys,glob,os
from PIL import Image,ImageDraw
for look in sys.argv[1:]:
    for sz,cols,sc in (("s",6,.5),("m",3,.5),("l",5,.4)):
        fs=sorted(glob.glob(f"/home/user/mac/w/{look}/*-{sz}.png"))
        if not fs: continue
        ims=[(os.path.basename(f)[:-4],Image.open(f).convert("RGBA")) for f in fs]
        w=int(max(i.width for _,i in ims)*sc); h=int(max(i.height for _,i in ims)*sc)
        rows=-(-len(ims)//cols); S=Image.new("RGB",(cols*(w+16)+16,rows*(h+34)+16),"#6b7280"); d=ImageDraw.Draw(S)
        for k,(n,i) in enumerate(ims):
            x=16+(k%cols)*(w+16); y=16+(k//cols)*(h+34); j=i.resize((int(i.width*sc),int(i.height*sc)),Image.LANCZOS); S.paste(j,(x,y),j); d.text((x,y+h+4),n,fill="white")
        S.save(f"/home/user/mac/{look}-{sz}.png"); print(look,sz,len(ims),S.size,ims[0][1].size)
