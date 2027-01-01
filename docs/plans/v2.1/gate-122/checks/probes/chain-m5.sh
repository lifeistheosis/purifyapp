#!/usr/bin/env bash
# chain-m5.sh : after the looks on m5: my own quick probes, then the export walk's parts on the events' pictures, then the repository's walks that the gate does not run
L=/home/user/logs; until grep -q "looks done" $L/m5-looks.txt; do sleep 3; done; cd /home/user/122; export TAG=m5 APP_TREE=/home/user/app-new APP_OUT=/home/user/exports/m5-android/out NEWOUT=/home/user/exports/m5-android/out
timeout 300 node savedprayer.mjs > $L/m5-savedprayer.txt 2>&1; timeout 1500 node praymap.mjs $L/praymap-m5.json > $L/praymap-m5.txt 2>&1; timeout 900 node landmap.mjs $L/landmap-m5.json > $L/landmap-m5.txt 2>&1; echo "$(date -u +%H:%M:%S) probes on m5 done" >> $L/m5-i.txt
until [ -e $L/go-walks ]; do sleep 3; done; bash q.sh m5 steps-m5a.txt >> $L/m5-i.txt 2>&1; bash q.sh m5 steps-m3i.txt >> $L/m5-i.txt 2>&1; echo "$(date -u +%H:%M:%S) other walks on m5 done" >> $L/m5-i.txt
