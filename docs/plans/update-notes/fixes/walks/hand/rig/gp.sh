#!/usr/bin/env bash
# gp.sh <commit>: push it from the clean copy /home/user/line, taking in what others pushed; again while another push came between
cd /home/user/line; L=/home/user/rig/push.log; : > $L; git checkout -q --detach "$1" || { echo "NO CHECKOUT" >> $L; exit 1; }
for i in 1 2 3 4 5 6 7 8; do git fetch -q origin ccr-07896cf2-bo0afd; git merge --no-edit FETCH_HEAD > $L.m 2>&1 || { echo "MERGE STOPPED" >> $L; tail -5 $L.m >> $L; exit 1; }
git push origin HEAD:refs/heads/ccr-07896cf2-bo0afd > $L.$i 2>&1 && { echo "PUSHED $(git log --oneline -1) $(date -u +%T)" >> $L; exit 0; }; tail -6 $L.$i | cut -c1-220 >> $L; grep -qE "cannot lock ref|non-fast-forward|fetch first" $L.$i || { echo "REFUSED" >> $L; exit 1; }; done; echo "STILL BETWEEN" >> $L
