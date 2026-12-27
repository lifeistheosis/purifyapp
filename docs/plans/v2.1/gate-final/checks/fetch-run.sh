#!/usr/bin/env bash
# fetch-run.sh <run> <folder> : every finished job's artifact but the export, each once, into <folder>/<job>/
RUN=$1; TO=$2; mkdir -p "$TO"; : > "$TO/.list"
for p in 1 2; do gh api "repos/lifeistheosis/purifyapp/actions/runs/$RUN/artifacts?per_page=100&page=$p" --jq '.artifacts[] | "\(.id) \(.name)"' >> "$TO/.list"; done
while read -r id name; do
  [ "$name" = export ] && continue; job=${name#walk-}; [ -d "$TO/$job" ] && continue
  gh api "repos/lifeistheosis/purifyapp/actions/artifacts/$id/zip" > "$TO/.$job.zip" 2>/dev/null && mkdir -p "$TO/$job" && unzip -qo "$TO/.$job.zip" -d "$TO/$job" && echo "got $job: $(ls "$TO/$job" | tr '\n' ' ')" || echo "NOT got $job"; rm -f "$TO/.$job.zip"
done < "$TO/.list"
