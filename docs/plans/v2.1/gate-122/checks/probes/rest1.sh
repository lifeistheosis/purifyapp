#!/usr/bin/env bash
# rest1.sh : what was left of last.sh m13 a b wk after its queue was cut: list a from step 24, list b, the iPhone's own engine
cd /home/user/122; T=m13; L=/home/user/logs; I=/home/user/exports/$T-ios65/out; A=/home/user/exports/$T-android/out
fill() { sed -e "s#@E#TAG=$T APP_TREE=/home/user/app-new APP_OUT=$A#g" -e "s#@T#$T#g" last-$1.txt > $L/$T/last-$1.steps; }
echo "$(date -u +%H:%M) == a from 24"; fill a; FROM=24 bash q.sh $T $L/$T/last-a.steps
echo "$(date -u +%H:%M) == b"; fill b; bash q.sh $T $L/$T/last-b.steps
echo "$(date -u +%H:%M) == wk"; for q in $(pgrep -f "wkserve.mjs /home/user/exports"); do kill $q; done; sleep 1; MEDIA=/home/user/web-new/public nohup node wkserve.mjs $I 80 > $L/wkserve.txt 2>&1 & sleep 2; fill wk; bash q.sh $T $L/$T/last-wk.steps; echo "$(date -u +%H:%M) all done"
