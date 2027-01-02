#!/usr/bin/env bash
# go.sh <name> <tree> <db port>   lays a lab of its own and tells it the made-up members' words; what it held goes to $WORK/out/<name>.json
#   STORIES=1..5    which set of lives (1 if not said); ONLY=<regex> some of them; SEED=<n> other random lives (set 4)
#   BEFORE=<tree>   the hour of a push: that tree answers until SWITCH=<time>, and <tree> from then on, over one database. SHIFT=<days> moves the lives
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); NAME=$1; TREE=$2; PORT=$3; export WORK=${WORK:-/home/user/checker/money}
mkdir -p "$WORK/out"; [ -e "$WORK/node_modules" ] || ln -s "$TREE/node_modules" "$WORK/node_modules"
for f in "$HERE"/*.ts.txt; do cp "$f" "$WORK/$(basename "${f%.txt}")"; done; cp "$HERE"/*.config.mjs "$WORK/"
bash "$HERE/lab.sh" "$NAME" "$TREE" "$PORT" || exit 1
CONFIG=vitest.config.mjs; [ -n "${BEFORE:-}" ] && { CONFIG=switch.config.mjs; export BEFORE SWITCH=${SWITCH:?the hour of the push, as 2027-01-02T13:30:00Z}; }
cd "$WORK" && SIDE=$NAME DBPORT=$PORT TREE=$TREE OUT=$NAME npx vitest run --config $CONFIG run.test.ts 2>&1 | tail -40
