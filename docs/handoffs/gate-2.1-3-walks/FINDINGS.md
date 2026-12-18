# Gate 2.1-3: the pre-build gate for test build 114

His word, 2026-12-18 18:11 UTC, in the overseer's chat and read there in his own message: "yes make build 114".
Run before the build, as the standing rule has it. On one export of the branch's head, `fc21d35f1`, cut at 18:51 UTC
by `scripts/gate/export.mjs` in a worktree (213.7 MB on disk, 76.6 MB packed, inside its ceiling), 133 screens in 8
chunks. The chain is `chain.sh` here, Gate 2.1-2's with its tools' mends; started 18:52 UTC.

What build 114 carries that build 113 did not: the six mends of Gate 2.1-2 (`docs/handoffs/gate-2.1-2-walks/FINDINGS.md`,
"The gate in one place") and the new bell (`docs/plans/v2.1/notifications-revamp/`), first walked by a full gate here.

## So far

- Started; results land here as each walk ends.
- Tap walks 1 to 4: 17 screens each, 0 failed (tap-en-4: 411 controls, 56 sheets held to checkMock, 0 failed). The chain
  stopped twice in tap-en-5 (about 21:00, and a container restart about 22:11) and was started again each time; each
  finished step is kept.
- Its export was checked against a fault found the same evening in another checkout, where `next build` reused
  Turbopack's cached modules and an export carried a stylesheet hours older than its source (scripts/native-build.mjs
  now clears the cache, `lib/build/__tests__/freshCompile.test.ts`). This one is current: its stylesheet has the rules
  added at 17:40 and 17:47, and its JavaScript the last component change before the cut (17:47, the shop's bones).
