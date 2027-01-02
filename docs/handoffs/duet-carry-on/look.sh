#!/usr/bin/env bash
# What the stand-in (docs/handoffs/duet-carry-on/README.md) has GitHub's machine look at, since its own starts no browser.
# The workflow beside it runs this file at each push to its branch that changes it. Pictures go to $SHOTS.
set -u
git show origin/ccr-07896cf2-bo0afd:docs/plans/underseers/visualizer.html > "$RUNNER_TEMP/before.html"
BEFORE="$RUNNER_TEMP/before.html" node docs/plans/underseers/checks/middle.mjs; a=$?
for t in every keys news sizes still short phone; do echo "== panel $t"; BEFORE="$RUNNER_TEMP/before.html" node docs/plans/underseers/checks/panel.mjs $t 2>&1 | grep -v "^ok" | cut -c1-400; done
exit $a
