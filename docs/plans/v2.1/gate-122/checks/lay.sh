#!/usr/bin/env bash
# lay.sh <old commit> <new commit> <test files...> : the tests of the new commit laid on the code of the old one: what fails there
S=/tmp/claude-0/s/400686912189/scratchpad; O=$1; N=$2; shift 2; cd /home/user/purifyapp || exit 1; rm -rf $S/wt; git worktree prune; git worktree add -q --detach $S/wt $O || exit 1; ln -s /home/user/purifyapp/node_modules $S/wt/node_modules
for f in "$@"; do mkdir -p $S/wt/$(dirname $f); git show $N:$f > $S/wt/$f; done; (cd $S/wt && timeout 200 npx vitest run "$@" 2>&1 | grep -E "✗|×|FAIL|Tests |Test Files" | sort -u | cut -c1-200 | tail -${TAILN:-14}); cd /home/user/purifyapp; rm -f $S/wt/node_modules; git worktree remove --force $S/wt
