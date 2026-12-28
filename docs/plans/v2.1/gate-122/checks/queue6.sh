#!/usr/bin/env bash
# queue6.sh : sheets caught and by a second finger; every slider; things moved to another place; the bars; the two maps; rows that go sideways
cd /home/user/122; L=${LOG:-/home/user/logs/rest-new2.txt}; : > $L; export IDS='["sign-of-cross", "glory-to-thee", "heavenly-king", "trisagion", "our-father", "creed", "rising-from-sleep", "jesus-prayer-block", "theotokos-hymn"]'
run() { echo "== $*" >> $L; timeout 170 node "$@" >> $L 2>&1; }
run caught.mjs bell chapters commentary plus
for s in size ambience readersize crop century picture; do run slide.mjs $s; done
run order.mjs doors; run order.mjs rule
run away.mjs /bible/john/1/ /saints/mary-of-egypt/ /prayers/morning/; run web.mjs; run atlas.mjs
echo "THE END $(date -u +%H:%M)" >> $L
