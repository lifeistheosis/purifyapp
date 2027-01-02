#!/bin/bash
# mix.sh <name> <date> <kind> <cols>
cd /home/user/purifyapp; R=/home/user/rig; node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs $R/tools/mix.mjs $R/$1.json $2 $3 && rm -rf $R/out/$1 && docs/plans/update-notes/fixes/walks/widgets/draw.sh $R/$1.json $R/out/$1 "$2 09:30:00" | grep -i "exception\|fail"; python3 docs/plans/update-notes/fixes/walks/widgets/sheet.py $R/out/$1 $R/out/$1.png $4
