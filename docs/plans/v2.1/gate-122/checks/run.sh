#!/usr/bin/env bash
# run.sh <run's number> : how far a gate's run on GitHub is; when it is done, every job's file fetched into /home/user/runs/<number>/<step>/
R=$1; REPO=lifeistheosis/purifyapp; D=/home/user/runs/$R; mkdir -p $D
gh api "repos/$REPO/actions/runs/$R" --jq '"\(.head_sha) \(.status) \(.conclusion) started \(.run_started_at)"'
for p in 1 2; do gh api "repos/$REPO/actions/runs/$R/jobs?per_page=100&page=$p" --jq '.jobs[] | "\(.status) \(.conclusion) \(.name)"'; done | sort | awk '{k=$1" "$2; n[k]++; if ($2!="success" && $1=="completed") l[k]=l[k]" "$0} END {for (k in n) print n[k], k, l[k]}'
if [ "${2:-}" = get ]; then for p in 1 2 3; do gh api "repos/$REPO/actions/runs/$R/artifacts?per_page=100&page=$p" --jq '.artifacts[] | "\(.id) \(.name) \(.size_in_bytes)"'; done | while read id name size; do n=${name#walk-}; [ -d $D/$n ] && continue; gh api "repos/$REPO/actions/artifacts/$id/zip" > /tmp/claude-0/s/400686912189/scratchpad/a.zip 2>/dev/null && mkdir -p $D/$n && (cd $D/$n && unzip -oq /tmp/claude-0/s/400686912189/scratchpad/a.zip); echo "$n $size $(ls $D/$n | tr '\n' ' ')"; done; fi
