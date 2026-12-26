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

## The rest, on GitHub Actions (his "A", 2026-12-19 03:54 UTC)

Run 50441344347 (`.github/workflows/gate-walks.yml`, branch `gate/build-114`): the same tree, `fc21d35f1`, exported once
on a standard runner (Ubuntu 24.04) and walked in 62 jobs, 20 at a time, from 04:11 to 05:09 UTC. Every step ran to its
end and wrote its record; the logs and records are here, the chain's lines in `actions/chain-run-50441344347.txt`.

- **Tap walks** (Arabic 1 to 8, English 8): 3,024 controls in Arabic and 321 in English's eighth chunk; 2 failed, one
  fault in both languages (finding A below). With English 1 to 7 from the chain: every screen tapped in both languages.
- **The guard walk at phone size** (8 chunks, both languages): 133 screens a language; 1 failed (finding B).
- **The light pass** (the eight light looks, both languages): nothing failed.
- **The motion walk, motion on** (8 chunks): 5 failed: the Dictionary's "Prayers before Communion" (a cut, 457ms after
  the tap), Acts' "Every day of the plan" (a cut), and three flashes on the anger collection's "James 1:19-20", 30px
  apart one above the next (one thing moving, read as three). To be walked alone, as Gate 2.1-2 did with its cuts.
- **The motion walk, motion reduced** (8 chunks): 33 failed. 18 are the changes made at once that his ruling of
  2026-11-13 has a reduced page make, the same list Gate 2.1-2 read control by control: Today's and Sign out's Dismiss
  (179px), the calendar's Old (26px), the chants' language choice (289px, 145px), Ancyra's Next (270px), two days of
  the fast (67px), Privacy's Contents (561px), Settings' three reading choices (26 to 45px), Sign up's field (28px),
  the first liturgy's two answers (77px), What's new's month (256px). New since build 113, three kinds:
  the "Pray with" choice's mark moving at once to Chant on three prayers (170px; the same kind as the chants' language
  choice, which glides with motion on), the Plus sheet's first frame (finding C), and a flash on Theology's
  "The Annihilation of the Filioque" (1 frame; Gate 2.1-2 counted Theology's blank as the walk's timing; walked alone).
- **The loaded walks**: a sound playing alone, both lanes, 40 of 40; a track loaded, reduced, 20 of 20; motion on, 19
  of 20 (finding D). Now Playing at CPU 4x opens in 80 frames and closes in 156, none over 50ms.

### Found, to read and mend

- **A. A teacher's name cut in the share sheet.** On `/theology/baptism-and-chrismation/read/`, Share opens "St. John
  of Damascus", whose button "John of Damascus" is cut at two lines (both languages). A control's name is read whole.
- **B. "Learn to pray" under 3:1 on its picture.** On `/prayers/`, English, 2.24:1 at its least on the pixels under it,
  on Candlelight, Monastery, Councils and Cappadocian (needs 3:1 for its size). Arabic passed.
- **C. The Plus sheet's first frame, motion reduced.** Plus on six screens (`/`, `/account/`, `/bible/`, `/discover/`,
  `/prayers/`, `/signout/`): its "Λόγος." is drawn first at 281,505 and then at 21,537 with nothing moving it, and the
  word study under it moves 33px; Support's "Purify Plus" shows the same kind (a flash, and its specimen moving 32px).
  With motion on, the sheet's slide hides it. New since build 113.
- **D. A cut at the foot, Bible to Discover, a track loaded, motion on**: 51% of the foot's change in one frame, 236ms
  after the tap (the mini player); Discover to Bible passed with the dock at the foot. Walked alone before it is named.

### Read, walked alone, mended (05:10 to 06:00 UTC, on the gate's own export, downloaded from the run)

- **A, mended** (`components/share/PictureSheet.tsx`): a look's name under its tile is written whole, on as many lines
  as it takes. Held by `lib/share/__tests__/pictureSheet.test.ts`, which fails on `fc21d35f1`.
- **B, mended** (`lib/prayers/iconCrops.ts` deepShade, `.tile-shade-deep` in `app/globals.css`). Walked alone here,
  /prayers/ passed at 390px (the name on one line, 4.0:1) and failed at 360 and 375 (two lines, 2.19 and 2.28:1 on
  Candlelight): the gate's runner drew the name a hair wider, so at 390 it broke there too. With the deeper shade laid
  into the export's stylesheet: 4.08:1 at 360, 4.17 at 375, 6.26 at 390 on Candlelight, every palette over 3:1,
  Parchment's own wash kept (4.43). Held by `lib/prayers/__tests__/tileShade.test.ts`.
- **C, mended** (`components/billing/PlusParts.tsx`). Measured here: John 1:1 in Cardo takes three lines at 360 and
  375px (97.6px) and two at 390 and 412, and the specimen kept two. Here the face came before the sheet's first frame,
  so the walk alone passed; on the runner it came after. The verse keeps three lines' room on a phone, centred, and is
  drawn once its face is ready (at most 1.5s). Held by `lib/premium/__tests__/wordSpecimenRoom.test.ts`. Support's
  "Purify Plus" (a flash, and the reading modes' specimen 32px lower) is the same sheet's parts on a page: walked alone
  twice, passed; it rests on the same mend.
- **D, the walk's timing**: the loaded walk, a track loaded, motion on, run whole here twice: 20 of 20 both times,
  Bible to Discover passed (the dock to the mini player).
- **The motion walk's cuts and flashes, walked alone three times each**: the Dictionary's "Prayers before Communion",
  Acts' "Every day of the plan", the anger collection's "James 1:19-20" (motion on), Theology's "The Annihilation of
  the Filioque" (reduced): passed every time. Counted as the walk's timing, as Gate 2.1-2 counted its own.
- **"Pray with"'s mark moving at once to Chant** (reduced, three prayers, 170px): passed with motion on, where it
  glides; the change his ruling of 2026-11-13 has a reduced page make, as the chants' language choice is.

The mends are proved next on an export of the branch's head with them (`scripts/gate/export.mjs`), each walked alone
where it failed, before build 114 is cut from that head.

### Proved, and build 114's tree

C needed one more turn: proved with Cardo's files made 900ms late, the face's wait ended at once, because asking
for the whole family list ("Cardo", "Cardo Fallback") rejects with a network error where the stand-in, a local()
Times New Roman, is absent (Android, and this machine). Asked for Cardo alone, the wait holds (`9ff88e63b`).

Build 114 is cut from the walked tree with the mends and nothing else: `fc21d35f1` with `0962a2684` and `9ff88e63b`
laid on it, branch `build/114` at `63e24f107`. On that tree's own export (`scripts/gate/export.mjs`):

- **A**: the tap walk on `/theology/baptism-and-chrismation/read/`, English and Arabic: 20 controls each, none failed.
- **B**: the guard walk on `/prayers/` at 360, 375 and 390px: nothing failed ("Learn to pray" 4.08, 4.17 and 6.26:1 at
  its least on Candlelight).
- **C**: Cardo made 900ms late, at 360 and 390px: the verse first drawn at about 960ms, in its own face, three lines
  (98px) at 360 and two at 390, and the row under it at rest from the first frame (767px), never moved; the motion
  walk with motion reduced on the seven screens with Plus: none failed.

## The gate in one place

On build 114's export (`fc21d35f1`), 133 screens in English and Arabic: the tap walk (every control), the guard walk
at phone size, the motion walk with motion on and reduced, the light pass on the eight light looks, the loaded walks
and their sound lanes, the export's own walk and the unit tests. What it found, each mended with a test that fails on
`fc21d35f1` and proved on the export build 114 is cut from:

1. A Father's name cut at two lines under his portrait in the share sheet (A).
2. "Learn to pray" under 3:1 on its picture where its name breaks onto two lines, 360 to 390px (B).
3. The Plus sheet's Word study drawn twice, its Greek a line taller than its room, motion reduced (C).

Walked alone and counted as the walk's timing: the foot Bible to Discover with a track loaded, three cuts and
flashes with motion on, Theology's flash with motion reduced. As his ruling has it: the reduced page's changes made at
once. Test build 114: Android, `build/114` (`63e24f107`), run 50455038092.
