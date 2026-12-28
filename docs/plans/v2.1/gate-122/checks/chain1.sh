#!/usr/bin/env bash
# chain1.sh : the export of build 121's own commit, then the website of the new commit, built against the made-up house
cd /home/user/app-old || exit 1
date -u; node scripts/gate/export.mjs --cwd /home/user/app-old --platform android > /home/user/logs/old-android.txt 2>&1; echo "old android: exit $?"; rm -rf /home/user/exports/old-android/out; mv out /home/user/exports/old-android/out; du -sm /home/user/exports/old-android/out | cut -f1; git status --short | head -3
[ -d /home/user/web-new ] || { cd /home/user/purifyapp && git worktree add -q --detach /home/user/web-new 6137f6109 && cp -al node_modules /home/user/web-new/node_modules; }
cd /home/user/web-new || exit 1; . /home/user/house/env.sh; date -u; npm run build > /home/user/logs/web-new.txt 2>&1; echo "web-new: exit $?"; date -u
