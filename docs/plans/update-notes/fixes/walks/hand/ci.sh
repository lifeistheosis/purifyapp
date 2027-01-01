#!/usr/bin/env bash
# ci.sh "<title>" "<body>": commits what is staged, with the trailer
{ printf '%s\n\n%s\n\n' "$1" "$2"; cat /tmp/claude-0/s/583582902759/scratchpad/tail.txt; } | git -C /home/user/purifyapp commit -q -F - && git -C /home/user/purifyapp log --oneline -1
