import sys
from PIL import Image
out, cols, k, *fs = sys.argv[1:]; cols=int(cols); k=float(k)
ims=[Image.open(f).convert('RGB') for f in fs]; s=[i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS) for i in ims]
w,h=max(i.width for i in s),max(i.height for i in s); rows=-(-len(s)//cols); g=16
o=Image.new('RGB',(cols*(w+g)+g,rows*(h+g)+g),(64,64,70))
for n,i in enumerate(s): o.paste(i,(g+(n%cols)*(w+g),g+(n//cols)*(h+g)))
o.save(out); print(o.size)
