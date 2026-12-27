#!/usr/bin/env bash
# warm.sh <path> ... : waits until the shop's pages carry the state now in the made-up database (they keep an answer 60 seconds).
at=$(stat -c %Y "$(dirname "$0")/../house/shop.at" 2>/dev/null || echo 0); now=$(date +%s); left=$((62 - (now - at))); [ "$left" -gt 0 ] && sleep "$left"
for p in "$@"; do for port in 3100 3101; do curl -s -o /dev/null -m 20 "http://localhost:$port$p"; done; done; sleep 2
for p in "$@"; do for port in 3100 3101; do curl -s -o /dev/null -m 20 "http://localhost:$port$p"; done; done; sleep 1
echo "warm"
