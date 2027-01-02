# sheet3.py <to> <width of one> <columns> <pattern>...: photographs of a Mac run beside each other, each with its name
import sys,glob,os
from PIL import Image,ImageDraw
to,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=[f for p in sys.argv[4:] for f in sorted(glob.glob('/home/user/mac3/w/'+p+'.png'))]
rows=[fs[i:i+c] for i in range(0,len(fs),c)]; out=[]; H=14
for r in rows:
    im=[]
    for f in r:
        i=Image.open(f).convert('RGBA'); i=i.resize((w,int(i.height*w/i.width)),Image.LANCZOS); im.append((f.split('/w/')[1][:-4],i))
    out.append((H,im)); H+=max(i.height for _,i in im)+30
S=Image.new('RGB',(c*(w+14)+14,H),'#6b7280'); d=ImageDraw.Draw(S)
for y,im in out:
    for k,(n,i) in enumerate(im): x=14+k*(w+14); S.paste(i,(x,y),i); d.text((x,y+i.height+4),n,fill='white')
S.save(to); print(to,len(fs),S.size)
