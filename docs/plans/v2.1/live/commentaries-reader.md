# The Commentaries chat's reader pieces, for the website (2026-12-18)

His word through the overseer: "put it all live". Taken alone onto `origin/main` (`e5a4e443`), as four commits in `commentaries-reader-for-main.patch` beside this file: the summary label (round 6 item 4), paragraphs by default (round 6 item 2), and Greek first in the Old Testament (two commits).

One change from the branch: main has no `lib/bible/firstTime.ts` (2.1's first-time words), so on main the paragraphs' pre-paint line runs as a script of its own (`READING_FLOW_PREPAINT` in `lib/reader/flowDefault.ts`, in `app/layout.tsx`). When main comes back into the branch, keep the branch's (the line inside `BIBLE_PREPAINT`) and drop that script.

Checked on the copy: typecheck clean but for the missing generated card pictures (on main as it is); 4,216 tests pass, the one failure (`androidOptimization`) fails on main as it is; the website build green; walked at 390 px on the built site.

The push to main was stopped by the session's auto mode, so it waits for his direct yes. To apply: `git checkout -b live origin/main && git am docs/plans/v2.1/live/commentaries-reader-for-main.patch`, then push to main by his word.
