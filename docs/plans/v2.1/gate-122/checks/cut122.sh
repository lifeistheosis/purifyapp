#!/usr/bin/env bash
# cut122.sh <commit> [name] : both exports of one named commit, one after the other, each kept in a folder of its own (exports/<name>-android, <name>-ios), then the iPhone's with its bar's own rule on
C=$1; N=${2:-last}; LOG=/home/user/logs; X=/home/user/exports; mkdir -p $LOG $X/$N-android $X/$N-ios; cd /home/user/app-new || exit 1
git fetch -q origin ccr-07896cf2-bo0afd; OLD=$(git rev-parse HEAD); git checkout -q --detach "$C" || { echo "NO CHECKOUT"; exit 1; }
git diff --quiet "$OLD" HEAD -- package-lock.json || { echo "packages moved"; npm ci --no-audit --no-fund > $LOG/$N-ci.txt 2>&1; }
echo "$(date -u +%H:%M) at $(git rev-parse HEAD)"; git merge-base --is-ancestor HEAD origin/ccr-07896cf2-bo0afd && echo "it is on the branch" || echo "NOT ON THE BRANCH"
for p in android ios; do node scripts/gate/export.mjs --cwd /home/user/app-new --platform $p > $LOG/$N-$p.txt 2>&1; E=$?; rm -rf $X/$N-$p/out; mv out $X/$N-$p/out; echo "$(date -u +%H:%M) $p: exit $E, $(du -sm $X/$N-$p/out | cut -f1) MB, $(find $X/$N-$p/out -name index.txt | wc -l) pages"; done
bash /home/user/122/iphonebar.sh $X/$N-ios/out $X/$N-ios65/out 2>&1 | tail -2; git status --short | head -5
