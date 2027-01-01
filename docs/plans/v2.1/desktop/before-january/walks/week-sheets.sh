#!/bin/bash
# Contact sheets of one run: the days that wait, then the kept ones and the end.
cd /home/user/checker/shots/week/$1 || exit 1
w=${2:-368}; n=${3:-4}
montage $(ls [0-9][0-9].png | head -28) -tile ${n}x -geometry ${w}x+8+8 -background '#55555c' /home/user/checker/shots/week/_$(basename $1)${SFX}-waits.png
montage $(ls [0-9][0-9].png | tail -15) -tile ${n}x -geometry ${w}x+8+8 -background '#55555c' /home/user/checker/shots/week/_$(basename $1)${SFX}-kept.png
