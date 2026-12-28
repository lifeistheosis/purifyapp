#!/usr/bin/env bash
# aside.sh <new|old> <a walk of the repository's scripts/> [its words]... : one of the repository's own walks that the gate's 84 do not run, on an export kept elsewhere: `out` is a link to it for as long as the walk runs, and no longer
W=$1; S=$2; shift 2; case $W in new) T=/home/user/app-new; X=${NEWOUT:-/home/user/exports/m3-android/out};; old) T=/home/user/app-old; X=/home/user/exports/old-android/out;; *) echo "new or old?"; exit 2;; esac
cd $T || exit 1; if [ -e out ] && [ ! -L out ]; then echo "a real out stands in $T"; exit 1; fi; ln -sfn $X out; trap 'rm -f '$T'/out' EXIT INT TERM
echo "$W: $S $*  on $X"; NODE_USE_ENV_PROXY=1 PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/$S.mjs "$@"; E=$?; echo "EXIT $E"; exit $E
