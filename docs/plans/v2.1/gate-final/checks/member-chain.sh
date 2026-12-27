#!/usr/bin/env bash
# the member's looks (no SELLS_PLUS: the same export locks nothing), one after the other, alone on the machine
cd /home/user/gate
for s in 390x844 800x1280 1032x1376; do w=${s%x*}; echo "START $w $(date -u +%T)"; NODE_USE_ENV_PROXY=1 node scripts/guardrail-walk.mjs out --workers 4 --size $s --json /home/user/my/looks/member-$w.json > /home/user/my/looks/member-$w.log 2>&1; echo "END $w $(date -u +%T) $?"; done
