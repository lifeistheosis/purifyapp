#!/bin/bash
# odd.sh <name> <date> <sizes> <faces> <cols> [k=v]
cd /home/user/purifyapp; R=/home/user/rig; n=$1
node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs $R/tools/odd.mjs $R/$n.json $2 $3 $4 "${@:6}" && rm -rf $R/out/$n && docs/plans/update-notes/fixes/walks/widgets/draw.sh $R/$n.json $R/out/$n "$2 09:30:00" | grep -i "exception\|fail"; python3 docs/plans/update-notes/fixes/walks/widgets/sheet.py $R/out/$n $R/out/$n.png $5
