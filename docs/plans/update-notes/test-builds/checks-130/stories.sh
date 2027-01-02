#!/bin/bash
# stories.sh <tag> <days...> : each day's story by finger, card by card, four phones at once; logs in $S/st/<tag>-<day>.txt (env of n7/story.mjs)
tag=$1; shift; S=/tmp/claude-0/s/930300332502/scratchpad/st; printf "%s\n" "$@" | xargs -P 4 -I{} sh -c "timeout 110 node n7/story.mjs $tag-{} 2027-01-{} > $S/$tag-{}.txt 2>&1"; echo "done $tag"
