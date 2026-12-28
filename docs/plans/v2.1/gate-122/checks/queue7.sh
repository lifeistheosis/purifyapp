#!/usr/bin/env bash
# queue7.sh : what goes sideways in every sheet, then the rows that go sideways on pages
cd /home/user/122; L=${LOG:-/home/user/logs/side-new.txt}; : > $L
run() { echo "== $*" >> $L; timeout 280 node "$@" >> $L 2>&1; }
run sideways.mjs bell chapters translation more settings commentary word profile ownprofile
run sideways.mjs aboutcommunity supporter plus arrange practise practisefree write patron filters
run sideways.mjs aboutshop aboutprayers contents aboutbook workmore versemore share rope block
run sideways.mjs study peek addrule note sleep playermore
echo "THE END $(date -u +%H:%M)" >> $L
