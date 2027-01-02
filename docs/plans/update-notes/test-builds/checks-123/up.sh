#!/usr/bin/env bash
# up.sh : starts my two hands again, 4100 on the commit, 4101 on 122. Only the pids it wrote itself are stopped.
cd /home/user/chk
for p in hand hand122; do f=/home/user/w/logs/$p.pid; if [ -f $f ]; then k=$(cat $f); kill $k 2>/dev/null; for i in 1 2 3 4 5 6 7 8; do kill -0 $k 2>/dev/null || break; sleep 0.25; done; kill -9 $k 2>/dev/null; rm -f $f; fi; done
HAND=4100 nohup node hand.mjs > /home/user/w/logs/hand.log 2>&1 & echo $! > /home/user/w/logs/hand.pid
HAND=4101 APP_TREE=/home/user/w/b122 APP_OUT=/home/user/w/out/b122 PICS=/home/user/chk/pics/b122 nohup node hand.mjs > /home/user/w/logs/hand122.log 2>&1 & echo $! > /home/user/w/logs/hand122.pid
sleep 2.5; cat /home/user/w/logs/hand.log /home/user/w/logs/hand122.log
