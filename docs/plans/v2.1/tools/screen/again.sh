#!/bin/bash
S=/tmp/claude-0/s/087708310585/scratchpad/screen
bash $S/stop.sh >/dev/null 2>&1; sleep 1
cd /home/user/purifyapp && rm -rf .next/dev
nohup setsid bash $S/dev.sh > $S/dev.log 2>&1 < /dev/null &
for i in $(seq 1 60); do sleep 1; curl -s -o /dev/null --max-time 2 http://localhost:3177/robots.txt && break; done
curl -s -o /dev/null -w "today %{http_code} %{time_total}s\n" --max-time 100 http://localhost:3177/prayers/today
curl -s -o /dev/null -w "evening %{http_code} %{time_total}s\n" --max-time 100 http://localhost:3177/prayers/evening
