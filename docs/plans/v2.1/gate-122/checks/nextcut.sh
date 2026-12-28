#!/usr/bin/env bash
# nextcut.sh <pid to wait for> <commit> <name> [1 = the prayer's screen on] : waits for the cut that runs, then cuts the next one
while kill -0 "$1" 2>/dev/null; do sleep 2; done
if [ "$4" = 1 ]; then NEXT_PUBLIC_PRAYER_SCREEN=1 bash /home/user/122/cut122.sh "$2" "$3"; else bash /home/user/122/cut122.sh "$2" "$3"; fi
