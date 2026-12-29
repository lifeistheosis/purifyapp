#!/bin/bash
# Waits until the gate run ends, or a walk of it is red, and prints what it found. Reads only.
run=$1; end=$((SECONDS+6900))
while [ $SECONDS -lt $end ]; do
  s=$(gh api repos/lifeistheosis/purifyapp/actions/runs/$run --jq '.status + " " + (.conclusion // "-")' 2>/dev/null)
  red=$(gh api "repos/lifeistheosis/purifyapp/actions/runs/$run/jobs?per_page=100" --jq '[.jobs[] | select(.conclusion=="failure" or .conclusion=="cancelled" or .conclusion=="timed_out") | .name] | join(", ")' 2>/dev/null)
  if [ -n "$red" ] || [ "${s%% *}" = "completed" ]; then
    date -u; echo "run: $s"; echo "red: ${red:-none}"
    gh api "repos/lifeistheosis/purifyapp/actions/runs/$run/jobs?per_page=100" --jq '[.jobs[] | .status + "/" + (.conclusion // "-")] | group_by(.) | map({(.[0]): length}) | add'
    exit 0
  fi
  sleep 150
done
date -u; echo "still running: $s"
