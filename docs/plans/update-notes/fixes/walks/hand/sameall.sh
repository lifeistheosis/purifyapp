cd /home/user/fx
LIM=200 ./fx r6 samesteps.mjs 434:964,360:640 S1b; echo "control, old against old:"; node samecmp.mjs r6-S1 r6-S1b
for s in 320:568,844:390,434:450 768:1024,1024:768,1280:700 820:1180,1100:560,600:580; do n=$(echo $s | tr -d ':,'); for x in r6 r7; do LIM=280 ./fx $x samesteps.mjs $s S$n; done; echo "== steps $s"; node samecmp.mjs r6-S$n r7-S$n; done
for s in 320:568,844:390 434:450,768:1024 1024:768,1280:700 360:640,820:1180; do n=$(echo $s | tr -d ':,'); for x in r6 r7; do LIM=280 ./fx $x same.mjs $s P$n; done; echo "== pages $s"; node samecmp.mjs r6-P$n r7-P$n; done; echo DONE
