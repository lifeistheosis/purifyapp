#!/bin/bash
# go.sh <name> "<date time>" <families|all> <sizes> <columns> [key=value ...]
H=$(cd "$(dirname "$0")" && pwd); T=$(cd "$H/../../../../../.." && pwd); R=${RIG:-/home/user/rig}; mkdir -p $R/out
cd $T && node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs $H/job.mjs $R/$1.json "$3" "$4" today="${2%% *}" "${@:6}" || exit 1
rm -rf $R/out/$1; $H/draw.sh $R/$1.json $R/out/$1 "$2" | grep -v "^SHOT\|^\.SHOT\|^$\|^Time\|^JUnit\|^OK"; python3 $H/sheet.py $R/out/$1 $R/out/$1.png $5
