#!/bin/bash
# tapone.sh <export> <name> : the gate's own tap walk and its reduced motion walk on the pages whose mends they saw, alone.
E=$1; N=$2; L=/home/user/logs/m3; mkdir -p $L; cd /home/user/app-new
for g in en ar; do SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/tap-walk.mjs $E --only /councils/ancyra-314/the-twenty-five-canons/ --workers 1 --max 30 $([ $g = ar ] && echo --lang ar) > $L/tap-$g-$N.txt 2>&1; echo "tap $g exit $?: $(grep -E 'controls tapped' $L/tap-$g-$N.txt)"; done
SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs $E --reduced --only /councils/ancyra-314/the-twenty-five-canons/,/bible/john/1/,/prayers/morning/ --workers 1 > $L/reduced-$N.txt 2>&1; echo "reduced exit $?"; grep FAIL $L/reduced-$N.txt | cut -c1-300
