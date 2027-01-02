# before over after, no words on it but two labels
from PIL import Image, ImageDraw, ImageFont
N=['1-day','2-saint','6-week','4-letters','3-corner','5-days']; g=40; f=ImageFont.truetype('/home/user/purifyapp/android/app/src/main/res/font/dm_sans_semibold.ttf',40)
A=[[Image.open(f'{r}/out/frame/{n}.png').convert('RGBA') for n in N] for r in ('/home/user/rig-old','/home/user/rig')]
W=sum(i.width+g for i in A[0])+g; h=[max(i.height for i in r) for r in A]; S=Image.new('RGB',(W,sum(h)+2*100+g),(126,138,150)); d=ImageDraw.Draw(S); y=0
for r,t,H in zip(A,('Before','After'),h):
    d.text((g,y+30),t,font=f,fill='white'); x=g
    for i in r: S.paste(i,(x,y+96),i); x+=i.width+g
    y+=100+H
print(S.size); S=S.resize((S.width//2,S.height//2),Image.LANCZOS); S.save('/home/user/rig/out/frame.png'); S.save('/home/user/purifyapp/docs/plans/update-notes/fixes/frames/n71-mended.webp',quality=86)
