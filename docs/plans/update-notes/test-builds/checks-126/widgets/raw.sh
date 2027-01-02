#!/bin/bash
# raw.sh <name> "<date time>" <families> <sizes> <columns> <strip mode> [key=value ...]: as go.sh, with what was handed over taken away again
H=$(cd "$(dirname "$0")" && pwd); T=${TREE:-/home/user/w/f}; R=${RIG:-/home/user/rig}; mkdir -p $R/out
cd $T && node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs $H/job.mjs $R/$1.json "$3" "$4" today="${2%% *}" "${@:7}" || exit 1
node $H/strip.mjs $R/$1.json $6
$H/draw.sh $R/$1.json $R/out/$1 "$2" | grep -v "^SHOT\|^\.SHOT\|^$\|^Time\|^JUnit\|^OK"; python3 $H/sheet.py $R/out/$1 $R/out/$1.png $5
