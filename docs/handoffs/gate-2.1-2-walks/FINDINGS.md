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
  Chunk 6 (12:08 to 12:20 UTC), 215 controls and 2 gestures, and chunk 7 (to 12:28), 164 controls: nothing failed.
  Chunk 8 (to 12:38), 218 controls, 1 failed: on `/theology/baptism-and-chrismation/`, "Repentance and Confession
  5 min" opens through 1 blank frame held for 217ms, 229ms after the tap: finding 5's kind (a page switch through
  blank), here on Theology. To be walked again alone after the chain, as finding 5 was. Part 2 with motion on: 133
  screens, 8 chunks, 5 findings, all of them on page switches or Agni Parthene (findings 5 and 6, and the new cut).
- **Part 2, the light looks (16 runs, 12:38 UTC)**: none ran. The guard walk refused to start: "the registry has 8
  light looks ... not seven". The season's look, 2026 Christmas, joined the light looks in 2.0, and the walk asked
  for exactly seven. The walk's fault, not the app's: mended in `scripts/guardrail-walk.mjs` (the seven of the
  families are still asked for, any other count is said, and the season's look is walked with them, named). The
  light pass is walked again when the chain ends, all eight looks.
- **Part 2, the motion walk with motion reduced (12:38 to 13:17 UTC)**: 133 screens, 585 controls and 4 gestures,
  19 failed, none of them a fault by his ruling, each read control by control against the walk with motion on,
  where all 19 passed.
  16 are changes made at once, as his ruling of 2026-11-13 has a reduced page make them (Gate 2.0's second gate,
  `docs/plans/v2.0/gate-2.md`, "The motion walk, reduced", ruled the same 13): Today's and Sign out's Dismiss
  (178px), the calendar's Old (26px), the canons of Ancyra's Next (270px), two days of the fast (67px), Privacy's
  Contents (561px), three of Settings' reading choices (26 to 45px), Sign up's field (28px), the first liturgy's two
  answers (77px) and What's new's month (255px); and, new since 2.0 because the control is new, the chants' language
  choice, English (289px) and Arabic (145px), which glides with motion on.
  3 are "something drawn for 2 frames and gone" on the shop's Explore (`/shop/ambassador/`,
  `/shop/orders/detail/`, `/shop/sell/application/`), the kind Gate 2.0 found to be the walk reading the frames out
  of time order (passed alone three times). To be walked again alone after the chain.
- **The loaded walks (13:17 to 13:22 UTC)**: a track loaded, 20 tab switches with motion on and 20 reduced: 40
  passed. Now Playing at CPU 4x: opens in 80 frames and closes in 79 to 81, no blurred layer moving; one frame of
  67ms in each (Gate 2.0: none over 50ms), the open's before its slide begins. Listed for the eye, not failed.
  A sound playing alone, both lanes: not walked, "after loading, the foot shows nothing". The walk's fault, not
  the app's: since the ambience's revamp (2.0) the sleep timer's four choices stand in the sheet before the sound
  tiles, folded and inert until a sound plays, and the walk tapped the first button not pressed, "15 min", out of
  reach. With the walk aiming at a sound's own tile (`scripts/motion-walk.mjs`), Rain plays and Today's foot shows
  its bar, Rain · Ambience, with its Stop (probe on this export, 14:30 UTC). Both lanes are walked again when the
  chain ends.
- **Part 1, the tap walk in Arabic**: chunk 1, 307 controls, none failed. Chunk 2, 234, 1 failed: "حاول مرة أخرى"
  (Try again) with no connection on `/campaigns/mine/`, finding 1 again. Chunk 3, 329, none failed. Chunk 4, 411, none
  failed.
- **Read again from the records, the switches into each screen** (the logs print a tap's failure, and a switch's
  only in its screen's line, so three were missed above): with motion on, the switch from Today into
  `/chants/agni-parthene/` jumps as the tap from the library does (the same "τε", 31px; and with motion reduced too);
  the switch from Today into `/fasting/` is a cut (74% of the change in one frame, 181ms after it began); and the
  switch into `/prayers/akathists/` is 22 blank frames (400ms), finding 5's kind.

## Mended on the branch so far (for the next test build, each with a test that fails on build 113's code)

- **Finding 1, Try again with no connection** (`c6fe57548`; `lib/ui/__tests__/retryAnswersOffline.test.ts`,
  7 of its 10 cases fail on build 113's code): the campaigns' pages, the moderation queue and the ambassador's page
  say "No signal. Check your connection and try again." under Try again at each tap, only for a read that had no
  answer, in a place held from the first frame (`components/ui/NoSignalLine.tsx`, Community's own way since the 1.9
  gate); on the shop and its stores the line itself becomes those words.
- **Finding 6, Agni Parthene's words jump** (`f349c06f1`, `8a9025e82`; `lib/chants/__tests__/wordFaces.test.ts`, fails on
  build 113's code):
  measured on this export, the chant's page fetched Noto Serif's Greek parts 400 to 700ms after the tap and laid
  every line out again. The parts the chants' words need are now asked for at the chants' door (in the apps), the
  library and each chant's page, each face for its own characters; and a chant's words reached by a page switch
  before their faces are here wait, unseen, for 450ms at the most, then are drawn once. With the parts loaded first
  on this export, no line moved (two probes).
- **The Akathists' blank** (`8a9025e82`; `lib/prayers/__tests__/akathists.test.ts`): the dictionary's Akathist linked to
  `/prayers/akathists/`, the address that only sends a reader on, whose redirect draws nothing in the apps. The link
  goes to the akathist itself; in the apps the old address stands in a page's outline while it sends the reader on
  (`components/layout/SendOn.tsx`), the website keeps the server's redirect.

### Proved on the next export (2026-12-18, about 15:00 UTC)

An export of the branch's head with the mends, `8a9025e82`, cut by `scripts/gate/export.mjs` from a worktree (the
chain's own export stays as it is, under its walks):

- The tap walk, offline, on the five screens of finding 1 (`/campaigns/mine/`, `/campaigns/new/`,
  `/community/moderate/`, `/shop/ambassador/`, `/shop/stores/`): 45 controls tapped, none failed
  (`verify-next-tap-retry.json.gz`).
- The motion walk at CPU 4x, motion on, on every switch above: Agni Parthene from the library and from Today, the
  Dictionary's Akathists (now straight to `/prayers/akathists/theotokos/`) and its nine links to The calendar, the
  switches into `/prayers/akathists/` (the outline that sends on) and into `/fasting/`, and Theology's Repentance and
  Confession: 6 screens, 12 controls, every one passed (`verify-next-motion.json.gz`). The cuts into `/calendar/` and
  `/fasting/` and the Theology blank did not come again; they are walked again in the chain's own rechecks.

## Read, not yet mended

- **The cuts into `/calendar/` (from the Dictionary) and `/fasting/` (from Today), and the Theology blank.** Probed on
  this export at CPU 4x: no transition is skipped; each runs the house's page switch (the page leaving in 140ms, the
  new arriving over 260 to 300ms). The new pages are tall (1,669 to 2,080px) and their first frame is costly, and
  the measure sees the change land in one frame, or the ground bare for one held frame. To be walked again alone on
  the next export, and mended by lightening those pages' first frame if they repeat.
