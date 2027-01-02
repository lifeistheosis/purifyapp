#!/usr/bin/env bash
# up.sh [clock file] : stop my two servers of the made-up house by what listens on their ports, and start them again. NOW and WAS name two other trees
cd /home/user/checker/rig
python3 onport.py 3102 3103 | sort -u | while read pid port; do kill "$pid"; done
for i in $(seq 1 60); do [ -z "$(python3 onport.py 3102 3103)" ] && break; sleep 0.25; done
for x in ${NOW:-next-h}:3102 ${WAS:-live-h}:3103; do f=${x%%:*}; p=${x##*:}; (nohup bash serve.sh /home/user/$f $p "$1" > $f.log 2>&1 & echo $! > $f.pid); done
for p in 3102 3103; do for i in $(seq 1 60); do c=$(curl -s -o /dev/null -w '%{http_code}' --noproxy '*' http://localhost:$p/about); [ "$c" = 200 ] && break; sleep 0.5; done; echo "$p $c"; done
python3 onport.py 3102 3103
