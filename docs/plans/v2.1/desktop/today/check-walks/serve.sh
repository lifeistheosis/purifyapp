#!/usr/bin/env bash
# serve.sh <day>  both sites again on another day; writes their pids. Only what this file started is stopped.
P=/home/user/check/mine/pids
if [ -f $P ]; then for x in $(cat $P); do kill $x 2>/dev/null; done; for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null http://localhost:3100/ || curl -s -o /dev/null http://localhost:3101/ || break; sleep 0.3; done; sleep 0.5; fi
: > $P
for x in "r3d 3100" "r2 3101"; do set -- $x "$1"; TREE=/home/user/check/r3d nohup bash /home/user/house/walk/serve.sh /home/user/check/$1 $2 ${DAYSET:-$3} > /home/user/check/logs/serve-$1.log 2>&1 & echo $! >> $P; done
for i in $(seq 1 60); do a=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3100/prayers/today); b=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3101/prayers/today); [ "$a$b" = 200200 ] && break; sleep 0.3; done
echo "up $a $b $DAYSET"
