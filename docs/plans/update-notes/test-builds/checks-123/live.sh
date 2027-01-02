#!/usr/bin/env bash
# live.sh <command...>: the live website's code stands on 3101 while the command runs, and is put down when it ends.
mine=""
if ! curl -s -o /dev/null -m 3 http://127.0.0.1:3101/robots.txt; then
  setsid bash /home/user/house/walk/serve.sh /home/user/w/live 3101 > /home/user/w/logs/serve-live.log 2>&1 &
  mine=$!
  for i in $(seq 1 60); do curl -s -o /dev/null -m 2 http://127.0.0.1:3101/robots.txt && break; sleep 0.5; done
fi
trap '[ -n "$mine" ] && kill -- -"$mine" 2>/dev/null' EXIT
"$@"
