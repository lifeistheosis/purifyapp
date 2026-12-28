#!/usr/bin/env bash
# looks-m4.sh: when the short walks are done, every screen by the repository's own rules (scripts/guardrail-walk.mjs), eight goes, the widest first
until [ "$(tail -1 /home/user/logs/m4-b.txt | grep -c done)" = 1 ]; do sleep 5; done
bash /home/user/122/looks122.sh ${1:-/home/user/exports/m4-android/out} ${2:-m4} 800x1280:new 1032x1376:new 390x844:member 390x844:member:light 800x1280:member 1032x1376:member 800x1280:new:light 1032x1376:new:light > /home/user/logs/${2:-m4}-looks.txt 2>&1
echo "$(date -u +%H:%M:%S) looks done" >> /home/user/logs/${2:-m4}-looks.txt
