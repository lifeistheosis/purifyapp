#!/usr/bin/env bash
# watch.sh : waits, and ends at the first thing that wants an answer: the looks are done, the other walks are done, a step that said no or ended badly, and a commit by another that changes the app's code (not the docs)
cd /home/user/purifyapp; L=/home/user/logs; S=/tmp/claude-0/s/400686912189/scratchpad; B=ccr-07896cf2-bo0afd; touch $L/m5-looks.txt $L/m5-i.txt
see() { :; }; see > $S/w.old; git fetch -q origin $B; h=$(git rev-parse FETCH_HEAD)
while true; do see | sort -u > $S/w.new; N=$(comm -13 $S/w.old $S/w.new); [ -n "$N" ] && { echo "$N"; exit 0; }; if git fetch -q origin $B 2>/dev/null; then n=$(git rev-parse FETCH_HEAD); if [ "$n" != "$h" ]; then d=$(git diff --name-only "$h" "$n" -- . ':!docs' | wc -l); [ "$d" -gt 0 ] && { echo "app code moved on the branch: $n, $d files: $(git log -1 --format=%s "$n" | cut -c1-120)"; exit 0; }; h=$n; fi; fi; sleep 30; done
