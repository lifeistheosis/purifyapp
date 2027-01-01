#!/usr/bin/env bash
# pschain.sh <tag> : every walk of the prayer's own screen on one export with the switch on, one after another, each to a log of its own
T=$1; cd /home/user/122 || exit 1; export TAG=$T APP_TREE=/home/user/app-new APP_OUT=/home/user/exports/$T-android/out; L=/home/user/logs; : > $L/pschain-$T.txt
go() { n=$1; shift; s=$(date +%s); "$@" > $L/$n-$T.txt 2>&1; rc=$?; echo "$(date -u +%H:%M) $n: exit $rc, $(( $(date +%s) - s )) s, NO $(grep -cE '^NO' $L/$n-$T.txt)" >> $L/pschain-$T.txt; }
for w in ${WALKS:-pspull pshome pshome360 psall psall360 psopen psover pslate2 psforty psforty0 pschant0 psmarks psways pskeys pspill pscost}; do case $w in
  pspull) go pspull timeout 900 node pspull.mjs;; pshome) go pshome timeout 300 node pshome.mjs 434x964;; pshome360) go pshome360 timeout 300 node pshome.mjs 360x640;;
  psall) go psall timeout 900 node psall.mjs;; psall360) go psall360 timeout 900 node psall.mjs 360 640;; psopen) go psopen timeout 300 node psopen.mjs;; psover) go psover timeout 400 node psover.mjs;; pslate2) go pslate2 timeout 400 node pslate2.mjs;;
  psforty) go psforty timeout 300 node psforty.mjs;; psforty0) go psforty0 timeout 300 env DOOR='[data-f="begin"]' node psforty.mjs 40 /;; pschant0) go pschant0 timeout 300 env DOOR='[data-f="begin"]' node pschant.mjs /;; psaway0) go psaway0 timeout 300 env DOOR='[data-f="begin"]' node psaway.mjs /;;
  psmarks) go psmarks timeout 600 node psmarks.mjs;; psways) go psways timeout 1500 node psways.mjs;; pskeys) go pskeys timeout 300 node pskeys.mjs;; pspill) go pspill timeout 300 node pspill.mjs;; pscost) go pscost timeout 400 node pscost.mjs 4;; *) go $w timeout 600 node $w.mjs;; esac; done; cat $L/pschain-$T.txt
