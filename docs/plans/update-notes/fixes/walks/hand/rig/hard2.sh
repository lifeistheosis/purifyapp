cd /home/user/purifyapp/docs/plans/update-notes/fixes/walks/widgets; ./build.sh || exit 1
timeout 70 ./go.sh h1 "2027-04-20 09:30:00" today:week,streak,mosaic:season,mysaint xs,f,y 9 letters=1.3 patron=gregory-the-theologian; timeout 70 ./go.sh h2 "2027-12-26 09:30:00" remember,verse,pray,mosaic:season xs,f,y 9 letters=1.3 locale=de step=2; timeout 70 ./go.sh h3 "2027-05-04 19:30:00" pray,streak:number,mosaic:season,countdown:fast,mysaint xs,f,y 9 locale=ka letters=1.3 look=olive count=1234;  cd /home/user/rig; python3 -I -c "
from PIL import Image
n=['h1','h2','h3']; a=[Image.open(f'out/{x}.png') for x in n]; S=Image.new('RGB',(max(i.width for i in a),sum(i.height for i in a))); y=0
for i in a: S.paste(i,(0,y)); y+=i.height
print(S.size); S.resize((S.width*3//8,S.height*3//8)).save('out/hard.png')"
