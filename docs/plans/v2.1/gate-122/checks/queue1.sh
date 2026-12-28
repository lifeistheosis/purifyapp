#!/usr/bin/env bash
# queue1.sh : every sheet of the app, one after another, by a thumb
cd /home/user/122; : > /home/user/logs/pull-new.txt
for n in "bell chapters" "translation settings" "commentary word" "profile ownprofile" "aboutcommunity supporter" "plus practise" "practisefree write" "crop patron" "filters aboutshop" "aboutprayers contents" "aboutbook workmore" "versemore share" "ambience more"; do timeout 120 node pull.mjs $n >> /home/user/logs/pull-new.txt 2>&1; done; echo "THE END $(date -u +%H:%M)" >> /home/user/logs/pull-new.txt
