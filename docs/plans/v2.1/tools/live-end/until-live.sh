#!/bin/bash
# Waits until purifyapp.net serves the commit given, at most 25 minutes. Reads only.
want=$1; end=$((SECONDS+1500))
while [ $SECONDS -lt $end ]; do
  now=$(curl -s -m 15 https://purifyapp.net/calendar | grep -o 'data-dpl-id="[^"]*"' | head -1)
  case "$now" in *"${want:0:12}"*) date -u +"live %H:%M:%S UTC  $now"; exit 0;; esac
  sleep 12
done
date -u +"not live yet at %H:%M:%S UTC  $now"; exit 1
