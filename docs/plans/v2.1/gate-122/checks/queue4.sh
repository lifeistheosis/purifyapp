#!/usr/bin/env bash
# queue4.sh : the ends of pages again: Arabic, less motion, a processor four times slower, the last part of a book, a chapter shorter than the screen
cd /home/user/122; L=/home/user/logs/ends-new2.txt; : > $L
W=/saints/cyprian-of-carthage/on-the-mortality/; C=/councils/first-nicaea/the-twenty-canons/; B=/bible/titus/1/
run() { echo "== $*" >> $L; timeout 200 node ends.mjs "$@" >> $L 2>&1; }
run $W ar; run $B ar; run $B still; run $W still; run $B slow; run $W slow
run "$W#s26" last; run /bible/revelation/22/ last; run "$C#s21" last; run /bible/psalms/117/
echo "THE END $(date -u +%H:%M)" >> $L
