#!/bin/bash
# The apps' export of one commit, in the measuring tree, kept under a name of its own.  export-at.sh <commit> <name>
set -e
cd /home/user/walkapp
git status --short | grep -v '^?? out-' && { echo "the tree is not clean"; exit 1; }
git checkout -q --detach "$1"
[ -d out ] && { [ -L out ] && rm out || mv out "out-was-$(date +%s)"; }
t=$(date +%s)
node scripts/gate/export.mjs --platform android > "/home/user/house/logs/export-$2.txt" 2>&1 || { echo "export $2 failed"; tail -20 "/home/user/house/logs/export-$2.txt"; exit 1; }
rm -rf "out-$2"; mv out "out-$2"
echo "export $2 of $(git rev-parse --short HEAD): $(( $(date +%s) - t )) s, $(find out-$2 -type f | wc -l) files"
