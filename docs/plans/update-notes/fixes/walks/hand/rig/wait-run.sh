#!/usr/bin/env bash
# wait-run.sh <run id>: ends when a GitHub run has ended, and says how
R=repos/lifeistheosis/purifyapp/actions/runs/$1; while :; do s=$(gh api $R --jq '.status+" "+(.conclusion//"")' 2>/dev/null); case "$s" in completed*) echo "$s"; exit 0;; esac; sleep 45; done
