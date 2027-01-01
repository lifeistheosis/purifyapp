#!/bin/bash
# The candle's flame, after everything else has been timed.
cd /home/user/checks/community/lag; export APP_TREE=/home/user/walkapp WEB_PORT=3100 SETTLED=1; L=/home/user/house/logs/again
until grep -q "^done" $L/community.txt; do sleep 2; done
node flame.mjs > $L/flame.txt 2>&1; node candle.mjs > $L/candle.txt 2>&1; echo done >> $L/candle.txt
