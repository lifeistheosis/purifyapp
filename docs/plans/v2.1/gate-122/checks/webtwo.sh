#!/usr/bin/env bash
# webtwo.sh <commit> <name> [on|off ...] : the website of one commit built with the prayer's screen switched on and off, each in a folder of its own (web-<name>-on, web-<name>-off), against the made-up house
C=$1; N=$2; shift 2; cd /home/user/purifyapp || exit 1; git fetch -q origin ccr-07896cf2-bo0afd
for k in "${@:-on}"; do D=/home/user/web-$N-$k; [ -d $D ] || { git worktree add -q --detach $D $C && cp -al /home/user/web-new/node_modules $D/node_modules; }; (cd $D && git checkout -q --detach $C; . /home/user/house/env.sh; [ $k = on ] && export NEXT_PUBLIC_PRAYER_SCREEN=1; npm run build > /home/user/logs/web-$N-$k.txt 2>&1; echo "$(date -u +%H:%M) $k: exit $?, $(git rev-parse --short HEAD)"); done
