#!/usr/bin/env bash
# part5.sh: the release candidate's own line, one thing after another, each alone on the machine
bash q.sh m3 steps-m3g.txt > /home/user/logs/m3-g.txt 2>&1
bash q.sh m3 steps-m3h.txt > /home/user/logs/m3-h.txt 2>&1
bash looks122.sh /home/user/exports/m3-android/out m3 390x844:member 800x1280:new 1032x1376:new 800x1280:member 1032x1376:member 390x844:member:light 800x1280:new:light 1032x1376:new:light > /home/user/logs/m3-looks.txt 2>&1
