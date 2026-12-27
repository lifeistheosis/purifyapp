#!/usr/bin/env bash
# walkstep.sh <step> : one local walk of the chain, by itself, on the commit's own export
rm -rf /tmp/claude-0/s/198784341891/scratchpad/walk/$1; mkdir -p /tmp/claude-0/s/198784341891/scratchpad/walk/$1
date -u +"START $1 %H:%M:%S"
GATE213_RECORDS=/home/user/records/walks GATE213_TREE=/home/user/gate GATE213_SCRATCH=/tmp/claude-0/s/198784341891/scratchpad/walk/$1 GATE213_ONLY=$1 bash /home/user/records/walks/chain.sh
cat /tmp/claude-0/s/198784341891/scratchpad/walk/$1/chain.txt; date -u +"END $1 %H:%M:%S"
