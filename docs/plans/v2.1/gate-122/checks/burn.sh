#!/bin/bash
# burn.sh <how many> <seconds> : that many processes that only count, to make this machine as busy as a slow one; they end by themselves.
for i in $(seq 1 $1); do timeout $2 node -e 'let x=0; for(;;) x+=Math.random()' & done; wait
