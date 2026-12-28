#!/usr/bin/env bash
# part5b.sh: after part5.sh, the repository's own walks that the gate's 84 do not run (steps-m3i.txt), each alone
while pgrep -f "bash part5.sh" > /dev/null; do sleep 10; done; bash q.sh m3 steps-m3i.txt > /home/user/logs/m3-i.txt 2>&1
