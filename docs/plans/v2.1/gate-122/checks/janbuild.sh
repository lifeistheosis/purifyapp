#!/usr/bin/env bash
# janbuild.sh : waits for the quiet walks to end, then builds the website's January tree (web-jan) and the live website's own tree dc16f3d95 (web-live), one after the other, and serves them: 3100 January's, 3101 the live one's
L=/home/user/logs; while pgrep -f "pschain.sh b122" > /dev/null || pgrep -f "year.mjs 2027" > /dev/null; do sleep 5; done; echo "$(date -u +%H:%M) the quiet walks are through"
fuser -k 3100/tcp 3101/tcp > /dev/null 2>&1; sleep 1
cd /home/user/purifyapp && { [ -d /home/user/web-live ] || git worktree add --detach /home/user/web-live dc16f3d95 > /dev/null 2>&1; }; cd /home/user/web-live && git log -1 --format="live tree %h" && { [ -d node_modules ] || npm ci --no-audit --no-fund > $L/weblive-ci.txt 2>&1; }
for n in jan live; do cd /home/user/web-$n && node scripts/gate/website.mjs build --cwd /home/user/web-$n > $L/web-$n-build.txt 2>&1; rc=$?; echo "$(date -u +%H:%M) web-$n built: exit $rc, $(find .next/server/app -name '*.html' | wc -l) pages"; done
(cd /home/user/web-jan && nohup node scripts/gate/website.mjs start --cwd /home/user/web-jan --port 3100 > $L/web-jan-serve.txt 2>&1 &) ; (cd /home/user/web-live && nohup node scripts/gate/website.mjs start --cwd /home/user/web-live --port 3101 > $L/web-live-serve.txt 2>&1 &); sleep 8
for p in 3100 3101; do echo "$p: $(curl -s -o /dev/null -w '%{http_code} %{size_download}' http://localhost:$p/today)"; done; date -u +%H:%M
