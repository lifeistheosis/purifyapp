#!/usr/bin/env bash
# queue5.sh : the rest that follows a finger, one after another: a held verse, a paragraph, a prayer; words chosen; the month; rows that swipe; the ask card
cd /home/user/122; L=/home/user/logs/rest-new.txt; : > $L
run() { echo "== $*" >> $L; timeout 150 node "$@" >> $L 2>&1; }
run holdmap.mjs /bible/john/1/ 24; run holdmap.mjs /bible/john/1/ 24 lines; run holds.mjs verse,paragraph; run holds.mjs prayer; run words.mjs; run month.mjs; run month.mjs ar
run swipe.mjs saved; run swipe.mjs journal; run swipe.mjs bell; run ask.mjs
echo "THE END $(date -u +%H:%M)" >> $L
