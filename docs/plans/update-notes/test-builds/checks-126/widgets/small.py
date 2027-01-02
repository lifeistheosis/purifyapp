import sys
from PIL import Image
n,k,to=sys.argv[1],float(sys.argv[2]),sys.argv[3]
i=Image.open(f'/home/user/rig/out/{n}.png'); i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS).save(f'/home/user/chk/pics/n4/{to}.png'); print(to,i.size)
