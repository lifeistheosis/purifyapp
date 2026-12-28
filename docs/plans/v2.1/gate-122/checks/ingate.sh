#!/usr/bin/env bash
# ingate.sh <script> <tag> <name> <what else>... : one of the gate's own walks on my Android export of <tag>, from the tree of the named commit, as the gate starts it (a new reader; MEMBER=1: a reader for whom nothing is locked)
S=$1; T=$2; N=$3; shift 3; cd /home/user/app-new || exit 1; [ -n "$MEMBER" ] || export SELLS_PLUS=1; NODE_USE_ENV_PROXY=1 PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/$S /home/user/exports/$T-android/out "$@" --json /home/user/logs/$T/$N.json 2>&1
