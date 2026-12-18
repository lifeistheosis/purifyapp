# Gate 2.1-2: what it found, to be mended in the next test build

The gate runs after test build 113, by his word ("Build now, checks after"), on one export cut on 2026-12-18 from
`e9f23d366` (the code of build 113, `6db6f39e3`, and records). Each finding is mended in the next test build with a
test that fails on build 113's code, and named to him.

## So far

- **The four tools' self-tests**: each passed (06:24 to 06:26 UTC).
- **The export's own walk**: 2,089 checks passed and 1 did not, section 72 at 390 by 844, "reaching the end completes
  the rule, and the end answers with the lampada and the closing line": the closing line stood, but the walk saw no
  moment on the end when it looked. Walked again alone on the same export at about 07:22 UTC, every check of section 72
  passed at both sizes, with the moment's three animations seen. So it is counted as the walk's timing, not the
  app's; should it fail again it becomes a finding. The walk's log: `export-walk.log.gz`.
- **Part 3, the gate's unit tests**: 67 files, 988 tests, every one passed.
- **Part 1, the tap walk in English**: chunk 1, 307 controls tapped, none failed. Chunk 2, 234 tapped, 3 failed:
  "Try again" with no connection changes nothing on `/campaigns/mine/`, `/campaigns/new/` and `/community/moderate/`.
  That is Gate 2.1-1's finding 1 (`docs/handoffs/gate-2.1-1-walks/FINDINGS.md`), still open: not yet mended.
  Chunk 3, 329 tapped, none failed. Chunk 4, 404, none failed. Chunk 5, 547, none failed.
  Chunk 6, 649 tapped, 1 failed: "Try again" with no connection on `/shop/ambassador/`, the same finding 1.
  Chunk 7, 224 tapped, 1 failed: "Try again" with no connection on `/shop/stores/`, the same finding 1. Chunk 8,
  321, none failed. Part 1 in English: 3,215 controls on 133 screens, 6 failed, all of them finding 1.
- **Part 2, the guard walk in English at 390 by 844**: all 8 chunks, 133 screens measured, nothing failed (each
  allowed exception named by its rule: a play mark that points right in every language, a slow light that drifts,
  the constellation's pairs round the middle saint). In Arabic: all 8 chunks, 133 screens, nothing failed.
- **Part 2, the motion walk with motion on**: chunk 1 passed: the blank flash of Gate 2.1-1's finding 5 (a topic of
  Apologetics opening through 7 blank frames) is not seen on this export. Chunk 2 failed once: on `/chants/`,
  tapping "Agni Parthene" moves a line of its words ("τε") 31px in one frame, 206ms after the tap. That is Gate
  2.1-1's finding 6, still open: not yet mended.
  Chunk 3: `/dictionary/` to the Akathists opens through 23 blank frames (433ms), Gate 2.1-1's finding 5, still
  open; and, new on this export, `/dictionary/` to The calendar is an instant cut (64% of the change in one frame,
  462ms after the tap, with motion on), against his word that every page switch is a transition. Chunk 4: the
  switch into `/prayers/akathists/` is 22 blank frames (400ms), finding 5 again. Chunk 5 passed.
