# Pictures of eyes.mjs four to a sheet: four.py <tag> <numbers> <out folder>
import sys, os
from PIL import Image, ImageDraw
tag, nums, out = sys.argv[1], [int(x) for x in sys.argv[2].split(',')], sys.argv[3]
P='/home/user/122/pics'; W,H,G=434,964,14; k=0
for i in range(0,len(nums),4):
    part=nums[i:i+4]; s=Image.new('RGB',(len(part)*(W+G)+G,H+G*2+16),(120,120,120)); d=ImageDraw.Draw(s)
    for j,n in enumerate(part):
        f=f'{P}/eye-{tag}-{n}.png'
        if not os.path.exists(f): continue
        im=Image.open(f).convert('RGB').resize((W,H)); s.paste(im,(G+j*(W+G),G+16)); d.text((G+j*(W+G),6),f'{tag} {n}',fill=(255,255,255))
    s.save(f'{out}/four-{tag}-{k}.png'); print(f'{out}/four-{tag}-{k}.png', part); k+=1
