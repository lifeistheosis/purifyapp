#!/usr/bin/env bash
# queue2.sh : the further kinds of sheet, one after another, by a thumb
cd /home/user/122; : > /home/user/logs/pull-new2.txt
for n in "rope block" "study peek" "addrule sleep" "playermore"; do timeout 120 node pull.mjs $n >> /home/user/logs/pull-new2.txt 2>&1; done; echo "THE END $(date -u +%H:%M)" >> /home/user/logs/pull-new2.txt
