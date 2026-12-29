#!/bin/bash
# jansix.sh : the six points on the website's tree (3100) beside the live one (3101), one walk after another; a line for each in logs/jansix.txt
cd /home/user/122; export APP_TREE=/home/user/app-new; L=/home/user/logs; S=$L/jansix.txt; : > $S
run() { local n=$1; shift; local t=$(date +%s); timeout 1500 env "$@" > $L/$n.txt 2>&1; rc=$?; echo "$(date -u +%H:%M) $n: exit $rc, $(( $(date +%s) - t )) s, NO $(grep -c '^NO\|^??' $L/$n.txt)" >> $S; }
run janless BASE=http://localhost:3100 node janless.mjs
run janback-dark PORT_ON=3100 ONLY=en PATHS=/prayers/evening,/prayers/today,/prayers/hours/first-hour node webback.mjs
run janback-light PORT_ON=3100 ONLY=en LOOK=light PATHS=/prayers/evening,/prayers/today,/prayers/hours/first-hour node webback.mjs
run janback-christmas PORT_ON=3100 ONLY=en LOOK=christmas2026 PATHS=/prayers/evening,/prayers/today,/prayers/hours/first-hour node webback.mjs
run janends BASE=http://localhost:3100 node janend.mjs
run janweb PORT_ON=3100 PORT_OFF=3101 ONLY=ways,tab,keys node pweb.mjs
run janchant BASE=http://localhost:3100 node webchant.mjs
run janlive LIVE=http://localhost:3101 WEB_PORT=3100 W=1440,390 DEPTH=8 node weblive.mjs "$(cat janpages.txt)"
run jancost PORT_ON=3100 PORT_OFF=3101 node pwebcost.mjs /today,/prayers/morning,/
echo "$(date -u +%H:%M) all through" >> $S
