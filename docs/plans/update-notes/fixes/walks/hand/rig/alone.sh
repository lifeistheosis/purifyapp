#!/usr/bin/env bash
# alone.sh <commit>: that commit by itself on the newest branch, pushed from the clean copy; again while another push came between
cd /home/user/line; L=/home/user/rig/push.log; : > $L
for i in 1 2 3 4 5 6; do git fetch -q origin ccr-07896cf2-bo0afd; git checkout -q --detach FETCH_HEAD; git cherry-pick "$1" > $L.m 2>&1 || { echo "PICK STOPPED" >> $L; tail -5 $L.m >> $L; git cherry-pick --abort; exit 1; }
git push origin HEAD:refs/heads/ccr-07896cf2-bo0afd > $L.$i 2>&1 && { echo "PUSHED $(git log --oneline -1) $(date -u +%T)" >> $L; exit 0; }; tail -12 $L.$i | cut -c1-220 >> $L; grep -qE "cannot lock ref|non-fast-forward|fetch first" $L.$i || { echo "REFUSED" >> $L; exit 1; }; done; echo "STILL BETWEEN" >> $L
