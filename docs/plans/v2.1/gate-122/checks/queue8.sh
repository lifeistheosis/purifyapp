#!/usr/bin/env bash
# queue8.sh : every row on a page that goes sideways
cd /home/user/122; L=${LOG:-/home/user/logs/rails-new.txt}; : > $L
run() { echo "== $*" >> $L; timeout 280 node "$@" >> $L 2>&1; }
run rails.mjs /today/ /chants/ /saints/ /theology/ /prayers/
run rails.mjs /history/council-of-jerusalem/ /history/alaska-mission/ /theology/subjects/ /search/
run rails.mjs /shop/@plus /bible/ /whats-new/ /journal/write/@plus
echo "THE END $(date -u +%H:%M)" >> $L
