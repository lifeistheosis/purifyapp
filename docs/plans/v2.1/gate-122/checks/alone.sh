#!/usr/bin/env bash
# alone.sh <tag> : holds both queues once the question's sizes and Begin are walked, waits until nothing else runs, then walks the timing-sensitive list (last-t.txt) with the machine to itself, and lets the queues go on
T=$1; L=/home/user/logs; cd /home/user/122
until grep -q " 4 askbegin:" $L/last-$T-n.txt; do sleep 1; done; sleep 1; touch PAUSE PAUSE2 PAUSE3
until grep -q " 5 askbegin-ipad:" $L/last-$T-n.txt; do sleep 1; done
# the second queue's running step comes to its end by itself
while pgrep -f "timeout 900" > /dev/null; do sleep 1; done; echo "$(date -u +%H:%M:%S) the machine is free: $(cut -d' ' -f1-3 /proc/loadavg)"
sed -e "s#@E#TAG=$T APP_TREE=/home/user/app-new APP_OUT=/home/user/exports/$T-android/out#g" -e "s#@T#$T#g" last-t.txt > $L/$T/last-t.steps
sed 's#/home/user/122/PAUSE#/home/user/122/PAUSE4#g' q.sh > q4.sh; bash q4.sh $T $L/$T/last-t.steps "${2:-1,2,3,4,5}"; rm -f PAUSE PAUSE2; echo "$(date -u +%H:%M:%S) the queues go on"
