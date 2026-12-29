#!/usr/bin/env bash
# waits until the walk that is running has ended and the second row of looks has begun its next size (it lists the tree's pages at its start), then cuts both exports of the named commit
L=/home/user/logs; until grep -q "12 loaded-1" $L/last-m14-m.txt; do sleep 2; done
until grep -q "390x844, member, light" $L/looks-m14-2.txt || [ $(date +%s) -gt $(( START + 900 )) ]; do sleep 2; done; sleep 20
date -u +"%H:%M:%S the cut begins"; bash /home/user/122/cut122.sh eb58143924672440c16511671733e7192adc62ed m15; date -u +"%H:%M:%S the cut has ended"
