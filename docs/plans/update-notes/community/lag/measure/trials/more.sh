#!/bin/bash
# What the first round left: Community itself, what moves in the editor while nobody touches it, and the sheet with its shut tabs not built.
cd /home/user/checks/community/lag; export APP_TREE=/home/user/walkapp WEB_PORT=3100 SETTLED=1; L=/home/user/house/logs/again
until grep -q "^done" $L/swipe.txt; do sleep 2; done
: > $L/community.txt; rm -f $L/community.jsonl; : > $L/editor-what.txt; : > $L/doors.txt
OUT=$L/community.jsonl node community.mjs "today,eight posts,kept feed,kept and eight" >> $L/community.txt 2>&1
TIME=1 WHAT=1 node editor.mjs pro >> $L/editor-what.txt 2>&1
LATE=700 OUT=$L/doors.jsonl node sheet.mjs "today,shut doors not built,and shut doors not built" >> $L/doors.txt 2>&1
ONLY=ask,all OUT=$L/community.jsonl node community.mjs "no frames,no icons,no pictures,no blur" >> $L/community.txt 2>&1
echo done >> $L/community.txt
