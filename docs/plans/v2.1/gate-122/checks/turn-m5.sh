#!/usr/bin/env bash
# turn-m5.sh <commit> : when the look that runs has ended, the queue on the older export stops, and both exports are cut from the new commit
C=$1; L=/home/user/logs; until grep -q "member, light: exit" $L/m4-looks.txt; do sleep 0.5; done
for p in $(pgrep -f "bash /home/user/122/looks-m4.sh"; pgrep -f "bash /home/user/122/looks122.sh /home/user/exports/m4-android"); do kill $p; done; sleep 0.5; for p in $(pgrep -f "guardrail-walk.mjs /home/user/exports/m4-android/out"); do kill $p; done; sleep 2
echo "$(date -u +%H:%M:%S) the queue on m4 stopped; left of it: $(pgrep -fc 'guardrail-walk.mjs')" >> $L/m5.txt
bash /home/user/122/cut122.sh $C m5 >> $L/m5.txt 2>&1; echo "$(date -u +%H:%M:%S) cut m5 done" >> $L/m5.txt
