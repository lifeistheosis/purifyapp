cd /home/user/purifyapp/docs/plans/update-notes/fixes/walks/widgets; ./build.sh || exit 1; timeout 70 ./go.sh h1 "2027-12-25 09:30:00" today:day,today:week,countdown:feast xs,s,f,w 4 letters=1.3; timeout 70 ./go.sh h2 "2027-04-20 09:30:00" today:week,today:day,countdown:feast xs,s,f,w 4 letters=1.3; timeout 70 ./go.sh h3 "2027-11-24 09:30:00" countdown:feast,today:day,today:week xs,s,f,w 4 ;  cd /home/user/rig; python3 -I -c "
from PIL import Image
n=['h1','h2','h3']; a=[Image.open(f'out/{x}.png') for x in n]; S=Image.new('RGB',(sum(i.width for i in a),max(i.height for i in a))); x=0
for i in a: S.paste(i,(x,0)); x+=i.width
print(S.size); S.resize((S.width*2//5,S.height*2//5)).save('out/hard.png')"
