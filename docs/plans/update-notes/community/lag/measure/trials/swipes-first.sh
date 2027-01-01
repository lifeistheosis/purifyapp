# Five rounds in turn: the app as it is and with the six patches, the tool's listener away and left, the posts as they are and laid out ahead.
cd /home/user/purifyapp/docs/plans/update-notes/community/lag/measure; export APP_TREE=/home/user/walkapp WEB_PORT=3100 TIMES=1; L=/home/user/logs/swipe/rounds.txt; : > $L
one() { echo "$1|$(EARS=$2 APP_OUT=/home/user/walkapp/$3 timeout 90 node swipe.mjs "$4" | grep -v "^NOT" | tr '\n' ' ')" >> $L; }
for r in 1 2 3 4 5; do
  if [ $((r % 2)) = 1 ]; then one "before" 0 out-today today; one "patched" 0 out-seven today; one "before, listener left" 1 out-today today; one "before, laid ahead" 0 out-today "laid once"; one "patched, laid ahead" 0 out-seven "laid once"; one "patched, listener left" 1 out-seven today
  else one "patched, listener left" 1 out-seven today; one "patched, laid ahead" 0 out-seven "laid once"; one "before, laid ahead" 0 out-today "laid once"; one "before, listener left" 1 out-today today; one "patched" 0 out-seven today; one "before" 0 out-today today; fi
done; echo done >> $L
