# What earned it: each saved build alone, in turn, the order turned at each round. The tool's listener away.
cd /home/user/purifyapp/docs/plans/update-notes/community/lag/measure; export APP_TREE=/home/user/walkapp WEB_PORT=3100 TIMES=1; L=/home/user/logs/swipe/builds.txt; : > $L
B="today 8 86 867 head final"
for r in 1 2 3 4; do [ $((r % 2)) = 1 ] && list="$B" || list=$(echo $B | tr ' ' '\n' | tac | tr '\n' ' '); for o in $list; do echo "$o|$(APP_OUT=/home/user/walkapp/out-$o timeout 90 node swipe.mjs today | grep -v "^NOT" | tr '\n' ' ')" >> $L; done; done; echo done >> $L
