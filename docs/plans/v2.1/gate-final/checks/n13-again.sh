#!/bin/bash
# The pages the third run named alone, walked again by themselves with nothing else running.
export SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 PW_CHROMIUM=/opt/pw-browsers/chromium
date -u
for n in 1 2; do cd /home/user/new && node scripts/motion-walk.mjs out --workers 1 --cpu 4 --only /reading/councils/ --json /home/user/my/n13/rc-$n.json --shots /home/user/my/n13/rc-$n > /home/user/my/n13/rc-$n.log 2>&1; echo "reading/councils $n: exit $?"; date -u; done
cd /home/user/new && node scripts/motion-walk.mjs out --workers 1 --cpu 4 --only /councils/ --json /home/user/my/n13/co.json > /home/user/my/n13/co.log 2>&1; echo "councils: exit $?"; date -u
for t in new gate; do cd /home/user/$t && node scripts/motion-walk.mjs out --workers 1 --cpu 4 --only /prayers/hours/ --json /home/user/my/n13/ho-$t.json > /home/user/my/n13/ho-$t.log 2>&1; echo "prayers/hours on $t: exit $?"; date -u; done
echo done
