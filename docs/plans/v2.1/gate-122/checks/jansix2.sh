#!/bin/bash
# jansix2.sh : what jansix.sh left: the Light palette (its name in the store is "parchment", not "light") from end to end, and Prayers today to its end on three looks. It waits for jansix.sh.
cd /home/user/122; export APP_TREE=/home/user/app-new; L=/home/user/logs; S=$L/jansix2.txt; : > $S
until grep -q "all through" $L/jansix.txt; do sleep 5; done
run() { local n=$1; shift; local t=$(date +%s); timeout 1500 env "$@" > $L/$n.txt 2>&1; rc=$?; echo "$(date -u +%H:%M) $n: exit $rc, $(( $(date +%s) - t )) s, NO $(grep -c '^NO\|^??' $L/$n.txt)" >> $S; }
run janback-light PORT_ON=3100 ONLY=en LOOK=parchment PATHS=/prayers/evening,/prayers/today,/prayers/hours/first-hour node webback.mjs
run janends-light BASE=http://localhost:3100 LOOKS=parchment node janend.mjs
run janends-today BASE=http://localhost:3100 LOOKS=default,parchment,christmas2026 PATHS=/prayers/today node janend.mjs
echo "$(date -u +%H:%M) all through" >> $S
