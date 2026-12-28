#!/usr/bin/env bash
# after-looks-m5.sh : when the looks on m5 are done, the parts of the export's walk that look at the events' pictures, then the 36 walks of the repository that the gate does not run, one after another
L=/home/user/logs; until grep -q "looks done" $L/m5-looks.txt; do sleep 5; done
export NEWOUT=/home/user/exports/m5-android/out; bash /home/user/122/q.sh m5 /home/user/122/steps-m5a.txt >> $L/m5-i.txt 2>&1; bash /home/user/122/q.sh m5 /home/user/122/steps-m3i.txt >> $L/m5-i.txt 2>&1; echo "$(date -u +%H:%M:%S) other walks on m5 done" >> $L/m5-i.txt
