#!/usr/bin/env bash
# q.sh <folder for the logs> <file of steps> [only by number,...] : steps one after another, each alone on the machine (FROM=<n>: from that number on; a file PAUSE beside it: waits before the next step): "<name> | <env> | <command>". One line each: how long, how many said no.
L=/home/user/logs/$1; F=$2; ONLY=${3:-}; mkdir -p $L; cd /home/user/122; n=0; export IDS='["sign-of-cross", "glory-to-thee", "heavenly-king", "trisagion", "our-father", "creed", "rising-from-sleep", "jesus-prayer-block", "theotokos-hymn"]'
while IFS='|' read -r name env cmd; do name=$(echo $name); [ -z "$name" ] && continue; case "$name" in \#*) continue;; esac; n=$((n+1)); [ -n "$ONLY" ] && ! echo ",$ONLY," | grep -q ",$n," && continue
  [ -n "${FROM:-}" ] && [ $n -lt $FROM ] && continue; while [ -e /home/user/122/PAUSE2 ]; do sleep 2; done
  T=$(date +%s); env $env timeout 900 $cmd > "$L/$name.txt" 2>&1 < /dev/null; E=$?; echo "$(date -u +%H:%M:%S) $n $name: exit $E, $(( $(date +%s) - T )) s, $(grep -cE '^(NO|.{0,14} NO )' "$L/$name.txt") said no, $(grep -cE '^(ERR|.*Error:)' "$L/$name.txt") errors"; done < $F; echo "$(date -u +%H:%M:%S) done"
