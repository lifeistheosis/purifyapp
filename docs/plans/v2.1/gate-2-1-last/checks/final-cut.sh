#!/usr/bin/env bash
# final-cut.sh <commit> : both exports of one named commit, one after the other, each kept in a folder of its own
C=$1; LOG=/home/user/logs; mkdir -p $LOG /home/user/exports/last-android /home/user/exports/last-ios; cd /home/user/app-new || exit 1
git fetch -q origin ccr-07896cf2-bo0afd; OLD=$(git rev-parse HEAD); git checkout -q --detach "$C" || { echo "NO CHECKOUT"; exit 1; }
git diff --quiet "$OLD" HEAD -- package-lock.json || { echo "packages moved"; npm ci --no-audit --no-fund > $LOG/last-ci.txt 2>&1; }
echo "$(date -u +%H:%M) at $(git rev-parse --short=9 HEAD)"
for p in android ios; do node scripts/gate/export.mjs --cwd /home/user/app-new --platform $p > $LOG/last-$p.txt 2>&1; X=$?; rm -rf /home/user/exports/last-$p/out; mv out /home/user/exports/last-$p/out; echo "$(date -u +%H:%M) $p: exit $X, $(du -sm /home/user/exports/last-$p/out | cut -f1) MB"; done; git status --short | head -5
