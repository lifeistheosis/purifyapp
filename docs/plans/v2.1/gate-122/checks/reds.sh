#!/bin/bash
# reds.sh <export's out> <name> : the gate's new reds of run 52252430006 walked again alone: the reduced-motion screens, the twenty switches with a sound and with a track, and the journey's six depth maps.
E=$1; N=$2; L=/home/user/logs/m1/again; mkdir -p $L; cd ${TREE:-/home/user/app-new}
SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs $E --reduced --only /community/moderate/,/prayers/bows/,/shop/category/all/,/calendar/,/councils/ancyra-314/the-twenty-five-canons/ --workers 1 --shots $L/shots-reduce-$N > $L/reduce-$N.txt 2>&1; echo "reduced $N exit $?"
for k in sound track; do NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs $E --loaded $k --reduced --shots $L/shots-loaded-$k-$N > $L/loaded-$k-$N.txt 2>&1; echo "loaded $k $N exit $?"; done
[ "$3" = depth ] && { node scripts/export-walk.mjs $E --sections 70 > $L/s70-$N.txt 2>&1; echo "section 70 $N exit $?"; }
