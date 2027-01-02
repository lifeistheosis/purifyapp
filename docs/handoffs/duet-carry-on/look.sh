#!/usr/bin/env bash
# What the stand-in (docs/handoffs/duet-carry-on/README.md) has GitHub's machine look at, since its own starts no browser.
# The workflow beside it runs this file at each push to its branch that changes it or a walk beside it. Pictures go to $SHOTS.
# What it looked at before: the team page's middle step (docs/plans/underseers/checks/middle.mjs and panel.mjs).
set -u
node scripts/gate/export.mjs --platform android --test-build 2>&1 | tail -5 || exit 1
READER_OUT="$PWD/out" timeout 900 node docs/handoffs/duet-carry-on/reader.mjs
