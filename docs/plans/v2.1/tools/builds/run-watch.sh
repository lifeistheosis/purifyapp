#!/bin/bash
# Waits for one GitHub run to end and says how.   bash run-watch.sh <run id>
cd /home/user/purifyapp; R=repos/lifeistheosis/purifyapp/actions/runs/$1
while :; do s=$(gh api $R --jq '"\(.status) \(.conclusion)"' 2>/dev/null); case "$s" in completed*) echo "$1 $s $(date -u +%T)"; gh api "$R/jobs?per_page=50" --jq '.jobs[] | "\(.name): \(.conclusion)", (.steps[] | select(.conclusion!="success" and .conclusion!="skipped") | "   \(.name): \(.conclusion)")'; exit;; esac; sleep 20; done
