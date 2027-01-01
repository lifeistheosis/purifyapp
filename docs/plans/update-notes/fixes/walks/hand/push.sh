#!/usr/bin/env bash
# push.sh: pushes the repository's present commits from a worktree of its own, laid on top of whatever the branch holds now, so the guard reads exactly them while the work goes on; twice more if another chat pushed meanwhile
H=$(git -C /home/user/purifyapp rev-parse HEAD); cd /home/user/app-mend || exit 1
for i in 1 2 3 4 5 6 7 8; do git fetch -q origin ccr-07896cf2-bo0afd; git checkout -q --detach "$H" && git rebase -q FETCH_HEAD || { git rebase --abort; echo "does not lie on top"; exit 3; }
 rm -rf .next/types .next/dev/types; npx next typegen >/dev/null 2>&1; git push origin HEAD:refs/heads/ccr-07896cf2-bo0afd && { echo PUSHED "$(git rev-parse --short HEAD)"; exit 0; }; git fetch -q origin ccr-07896cf2-bo0afd; git merge-base --is-ancestor FETCH_HEAD HEAD && { echo "REFUSED, not a race"; exit 4; }; echo "== again"; done; exit 1
