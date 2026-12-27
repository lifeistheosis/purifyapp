#!/bin/bash
# all.sh <port>   all of it on the seven pages, one part after another. Run it from the checkout, on its finished website build. Not run whole yet.
H="$(cd "$(dirname "$0")" && pwd)"; P=$1; A=/history/apostolic-succession; C=$A/constantinople; LOG=$(mktemp -d)
PAGES="/history /history/timeline $A $C $C/jeremias-ii $C/nestorius /saints/macedonius-ii-of-constantinople"
part() { echo; echo "## $1"; shift; "$@"; }
part "Doors" node $H/doors.mjs $P $PAGES
part "The line on a phone" node $H/line-down.mjs $P
part "The line on a wider screen" node $H/line-across.mjs $P
part "Words" node $H/words.mjs $P $C $A
part "21 languages" node $H/languages.mjs $P
part "For readers who cannot see well" node $H/axe.mjs $P $PAGES
part "First screens" node $H/first-screen.mjs $P $A /history $C $C/jeremias-ii
part "The red number" node $H/red-number.mjs $P
echo; echo "## checkMock, seven palettes"
for p in $PAGES; do for w in "390 en" "800 en" "1032 en" "1440 en" "390 ar" "1440 ar"; do echo "$p $w"; done; done |
  xargs -P 3 -L 1 bash -c 'node "$0/mock.mjs" '$P' "$1" "$2" "$3" > "'$LOG'/$(echo "$1-$2-$3" | tr / _).log" 2>&1' $H
grep -h "^==" $LOG/*.log | grep -c PASS; echo "of $(ls $LOG | wc -l) pass"; grep -L "PASS$" $LOG/*.log | xargs -r cat
