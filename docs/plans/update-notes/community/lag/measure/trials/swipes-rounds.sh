# The deciding rounds: before and with the patches (the same commit under both), eight faces or fifty, laid out ahead or not; and with the tool's listener left, for the scale of it.
cd /home/user/purifyapp/docs/plans/update-notes/community/lag/measure; export APP_TREE=/home/user/walkapp WEB_PORT=3100 TIMES=1; L=/home/user/logs/swipe/deciding.txt; : > $L
one() { echo "$1 | $3 | listener $2 |$(EARS=$2 APP_OUT=/home/user/walkapp/out-$1 timeout 90 node swipe.mjs "$3" | grep -v "^NOT" | tr '\n' ' ')" >> $L; }
A=("head|0|today" "final|0|today" "head|0|own faces" "final|0|own faces" "head|0|own faces, laid once" "final|0|own faces, laid once" "head|1|own faces" "final|1|own faces")
for r in 1 2 3 4 5; do for i in 0 1 2 3 4 5 6 7; do k=$([ $((r % 2)) = 1 ] && echo $i || echo $((7 - i))); IFS='|' read -r o e t <<< "${A[$k]}"; one "$o" "$e" "$t"; done; done; echo done >> $L
