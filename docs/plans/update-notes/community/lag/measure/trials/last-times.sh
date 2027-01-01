#!/bin/bash
# The sheet again in turn, then the editor's tiles in turn. Alone on the machine.
cd /home/user/purifyapp/docs/plans/update-notes/community/lag/measure; export APP_TREE=/home/user/walkapp; L=/home/user/house/logs/again
for i in 1 2 3 4 5; do for v in all today; do WEB_PORT=3201 APP_OUT=/home/user/walkapp/out-$v OUT=$L/sheet-$v.jsonl TIMES=1 timeout 90 node sheet.mjs today 2>>$L/sheet.err | sed "s/^today */$v /" | cut -c1-420; done; done > $L/sheet-more.txt
for i in 1 2 3; do for v in today all; do echo "== $v" >> $L/tiles-$v.txt; WEB_PORT=3100 APP_OUT=/home/user/walkapp/out-$v timeout 100 node tiles.mjs today >> $L/tiles-$v.txt 2>>$L/tiles.err; done; done
date -u > $L/last-times.done
