#!/usr/bin/env bash
# sheets.sh <folder of pictures> <name of the sheets> <how many on one> : lays every picture of a folder on sheets, five or so side by side, to look at them one by one
cd "$1"; n=0; i=1; set --  "$1" "$2" "${3:-5}"; ls *.png | grep -v '^_' > /tmp/claude-0/s/400686912189/scratchpad/sheets.txt; while mapfile -t -n "$3" a && [ ${#a[@]} -gt 0 ]; do EACH=${EACH:-380} node /home/user/122/sheetof.mjs "../$2-$i.png" "${a[@]}" > /dev/null; echo "$2-$i: ${a[*]}"; i=$((i+1)); done < /tmp/claude-0/s/400686912189/scratchpad/sheets.txt
