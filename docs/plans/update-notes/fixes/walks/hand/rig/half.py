import sys
from PIL import Image
for n in sys.argv[1:]:
    i=Image.open('/home/user/rig/out/'+n+'.png'); i.resize((i.width//2,i.height//2)).save('/home/user/rig/out/'+n+'s.png')
