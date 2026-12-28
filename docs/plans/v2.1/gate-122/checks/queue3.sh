#!/usr/bin/env bash
# queue3.sh : the ends of pages: the thirteen ways of docs/plans/v2.1/pull-onward/pulls.mjs, then my own of ends.mjs, one after another
cd /home/user/122; L=/home/user/logs/ends-new.txt; : > $L; O=/home/user/exports/new-android/out; P=/home/user/app-new/docs/plans/v2.1/pull-onward/pulls.mjs
W=/saints/cyprian-of-carthage/on-the-mortality/; C=/councils/first-nicaea/the-twenty-canons/; B=/bible/titus/1/
for p in $W $B $C; do echo "== pulls $p" >> $L; timeout 200 node $P $O $p >> $L 2>&1; done
for p in $W $B $C; do echo "== ends $p" >> $L; timeout 200 node ends.mjs $p >> $L 2>&1; done
echo "THE END $(date -u +%H:%M)" >> $L
