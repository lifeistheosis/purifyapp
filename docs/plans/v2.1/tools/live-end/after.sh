#!/bin/bash
# All looks after a push, in two halves so the machine is never crowded. Each writes its own log.
#   bash after.sh <commit>
D=/tmp/claude-0/s/087708310585/scratchpad/live-end; cd /home/user/purifyapp; S=$(date +%s)
( node scripts/overseer/live-look.mjs "$1" > $D/look.txt 2>&1; echo "exit $?" >> $D/look.txt ) &
( node --no-warnings scripts/overseer/apps-answers.mjs after > $D/apps.txt 2>&1; echo "exit $?" >> $D/apps.txt ) &
( node scripts/release.mjs live > $D/release.txt 2>&1; echo "exit $?" >> $D/release.txt ) &
wait
( node scripts/chants/probe-live.mjs > $D/chants.txt 2>&1; echo "exit $?" >> $D/chants.txt ) &
( node scripts/search-engine-walk.mjs https://purifyapp.net > $D/engine.txt 2>&1; echo "exit $?" >> $D/engine.txt ) &
( cd $D; timeout 100 node end.cjs https://purifyapp.net > $D/end.txt 2>&1; echo "exit $?" >> $D/end.txt ) &
wait
echo "took $(( $(date +%s) - S )) s"
