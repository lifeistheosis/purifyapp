#!/usr/bin/env bash
# looks3.sh : looks122.sh with a hold (the file PAUSE3: waits before the next size)
# looks122.sh <export's folder> <name> <size:reader[:light|:ar]>... : checkMock over every screen, one size and one reader after another. reader: new (no Plus, the Android shell) or member (nothing locked); light = the light looks, ar = in Arabic
O=$1; N=$2; shift 2; cd /home/user/app-new || exit 1
for x in "$@"; do while [ -e /home/user/122/PAUSE3 ]; do sleep 3; done; IFS=: read -r s r k <<< "$x"; T=$(date +%s); if [ "$r" = new ]; then export SELLS_PLUS=1; else unset SELLS_PLUS; fi; more=""; [ "$k" = light ] && more="--light"; [ "$k" = ar ] && more="--lang ar"; F=/home/user/logs/looks-$N-$r-$s${k:+-$k}
  NODE_USE_ENV_PROXY=1 timeout 7000 node --no-warnings scripts/guardrail-walk.mjs "$O" --workers ${WORKERS:-4} --size $s $more --looks $F --json $F.json > $F.txt 2>&1; rc=$?; echo "$(date -u +%H:%M) $s, $r${k:+, $k}: exit $rc, $(( ($(date +%s) - T) / 60 )) min | $(grep -E 'screens measured|screens of|failed' $F.txt | tail -1 | cut -c1-200)"; done
