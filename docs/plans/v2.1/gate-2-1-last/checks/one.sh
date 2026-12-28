#!/usr/bin/env bash
# one.sh <new|old> <script> [args]: serves one site alone, warms it, runs one measure, stops it.
which=$1; shift; script=$1; shift
if [ "$which" = new ]; then F=/home/user/web-new; P=3100; else F=/home/user/web-old; P=3101; fi
export TREE=/home/user/web-new
bash /home/user/house/walk/serve.sh $F $P > /home/user/logs/serve-$which.txt 2>&1 & S=$!
for i in $(seq 1 60); do curl -s -o /dev/null http://localhost:$P/today && break; sleep 0.5; done
for p in / /today /discover /bible /bible/john /bible/john/1 /bible/john/3 /bible/john/4 /saints /theology /prayers /bible/galatians/1 /saints/basil-the-great; do curl -s -o /dev/null http://localhost:$P$p; done
node --no-warnings $script $P $which "$@"
kill $S; wait $S 2>/dev/null
