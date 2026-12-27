#!/bin/bash
# Writes the work in the website's tree beside the record: code in one patch, pictures in the other.
#   bash docs/plans/v2.1/desktop/history/save.sh ../history-round [history|history.unfinished]
set -e
to=$(cd "$(dirname "$0")" && pwd); name=${2:-history}
cd "$1"
git add -A -N .
git diff --binary --full-index history-base -- . ':!public/history' > "$to/$name.patch"
git diff --binary --full-index history-base -- public/history > "$to/history-pictures.patch"
git reset -q
ls -la "$to"/*.patch
