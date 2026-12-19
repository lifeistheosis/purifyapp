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
