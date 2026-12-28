#!/usr/bin/env bash
# last.sh <tag> <a|b|ps|wk|looks|x>... : the whole last look at one named commit's exports (cut122.sh), list after list, each step alone on the machine: ways and comparisons (last-a.txt), the release candidate's own line (last-b.txt), the prayer's own screen (pschain.sh and its small walks), the iPhone's own engine (last-wk.txt), the looks at every size (looks122.sh), the walks the gate does not run (last-x.txt)
T=$1; shift; cd /home/user/122 || exit 1; L=/home/user/logs; mkdir -p $L/$T; A=/home/user/exports/$T-android/out; I=/home/user/exports/$T-ios65/out
fill() { sed -e "s#@E#TAG=$T APP_TREE=/home/user/app-new APP_OUT=$A#g" -e "s#@T#$T#g" last-$1.txt > $L/$T/last-$1.steps; }
for p in "$@"; do echo "$(date -u +%H:%M) == $p"; case $p in
  ps) bash pschain.sh $T | tail -16; WALKS="${PSMORE:-psfew3 psbows psflick psless psclick0 psside psturn psaway psquote psodd pslang pssizes pslooks}"; cp $L/pschain-$T.txt $L/pschain-$T-1.txt; WALKS="$WALKS" bash pschain.sh $T;;
  wk) for q in $(pgrep -f "wkserve.mjs /home/user/exports"); do kill $q; done; sleep 1; MEDIA=/home/user/web-new/public nohup node wkserve.mjs $I 80 > $L/wkserve.txt 2>&1 & sleep 2; fill wk; bash q.sh $T $L/$T/last-wk.steps;;
  looks) bash looks122.sh $A $T ${LOOKS:-390x844:new 390x844:member 800x1280:new 800x1280:member 1032x1376:new 1032x1376:member 390x844:new:light 390x844:member:light 800x1280:new:light 1032x1376:new:light};;
  *) fill $p; bash q.sh $T $L/$T/last-$p.steps;; esac; done; echo "$(date -u +%H:%M) all done"
