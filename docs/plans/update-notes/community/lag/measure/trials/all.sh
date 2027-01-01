#!/bin/bash
# Every timed walk of the lag paper, one after another and nothing beside it, with the app settled.
cd /home/user/checks/community/lag; export APP_TREE=/home/user/walkapp WEB_PORT=3100 SETTLED=1; L=/home/user/house/logs/again; : > $L/sheet.txt; : > $L/community.txt; : > $L/swipe.txt; : > $L/editor.txt
LATE=700 OUT=$L/sheet.jsonl node sheet.mjs "today,no bounce,no blur,no specks,still banner,no frame,no pictures,no shadow,nothing moves,the page behind put away,buttons by name,as I would have it" >> $L/sheet.txt 2>&1
TIME=1 node editor.mjs pro >> $L/editor.txt 2>&1
OUT=$L/community.jsonl node community.mjs "today,eight posts,kept feed,kept and eight" >> $L/community.txt 2>&1
ONLY=ask,all OUT=$L/community.jsonl node community.mjs "no frames,no icons,no pictures,no blur" >> $L/community.txt 2>&1
node swipe.mjs "today,all drawn,no frames,no pictures,no icons,no blur" >> $L/swipe.txt 2>&1
echo done >> $L/swipe.txt
