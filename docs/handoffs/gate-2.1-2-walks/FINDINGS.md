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
  321, none failed. Part 1 in English: 3,015 controls on 133 screens, 5 failed, all of them finding 1 (summed
  again from the eight logs at 16:20 UTC: this line had said 3,215 and 6).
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
  failed. Chunk 5, 547, none failed. Chunk 6 (15:05 to 15:45 UTC), 649, 2 failed: "حاول مجددًا" (Try again) with no
  connection on `/shop/ambassador/`, as in English, and on the shop's home, `/shop/`, which passed in English. On
  build 113 the home's Try again asks the shop again behind the same words (`lib/shop/useAsyncData.ts`, which keeps
  the card up on purpose), so offline nothing it draws changes; the English pass can only have been some other
  change on the page inside the walk's wait. So the home is finding 1 too, and is walked on the next export below.
  Chunk 7, 224, 1 failed: the same on `/shop/stores/`, as in English. Chunk 8, 321, none failed (to 16:13 UTC).
  Part 1 in Arabic: 3,022 controls on 133 screens, 4 failed, all of them finding 1. The same the other way in chunk
  2: `/campaigns/new/` and `/community/moderate/` failed in English and passed in Arabic. Each language's pass of a
  Try again that changes nothing is luck, which is why the mend is walked on all six screens.
- **Part 2, the light looks, with the season's (from 16:13 UTC)**: the first light pass on 2026 Christmas, which joined
  the light looks on 2026-12-06; the walk refused to start from that day until its mend above. Chunk 1, 17 screens,
  16 clean in each language: on Today (`/`), the readings band's "· 1 more" (the day's saints' readings, folded;
  "قراءة أخرى" in Arabic) read 4.29:1 (4.36 in Arabic) at its least over the Bible's picture on 2026 Christmas, and
  5.04 to 5.56 on the seven light looks of the families. Chunk 2 in English, 16 of 17 clean: on `/councils/`, the
  councils' numerals over their pictures read 4.48:1 to 4.69:1 on 2026 Christmas, "III" and "VII" under 4.5:1
  (the families 5.40 to 6.11); in Arabic, "I", "II" and "III" at 4.42:1 to 4.47:1. Both are `text-paper/65`, a
  share the season's look left to Light's 70 percent of its own lighter ink: one cause, mended below.
  Chunks 3, 4, 5 and 8 (to 17:29 UTC): every screen clean in both languages. Chunk 7, 16 of 17 clean in each: Sign
  out (`/signout/`) is Today's readings band again, "· 1 more" at 4.29:1 (4.36 in Arabic) on 2026 Christmas, the
  same cause. Chunk 6, 16 of 17 clean in each: on Settings (`/settings/`), the palette names under the small pages,
  "Candlelight" at 4.32:1 on 2026 Christmas (its Arabic name 4.38). Probed on the next export: on a phone 390 wide
  the row carries its fourth name under the panel's edge, and the pixels under its letters there are the panel's
  ring (its ink at 8 percent) under the tail of the small page's shadow; at 70 percent of the ink the families'
  looks read 4.58 to 4.69 there, the other names on Christmas 4.61. Mended below.
  The light pass: 133 screens in each language on all eight light looks, 4 findings in each, two causes.
- **The loaded walks' sound lanes, after the chain (17:29 to 17:32 UTC)**: a sound playing alone, 20 tab switches
  with motion on and 20 reduced: 40 passed.
- **The rechecks, walked alone after the chain (17:32 to 17:35 UTC)**: Theology's "Repentance and Confession 5 min",
  motion on, three times: passed each time, so its blank is counted as the walk's timing, not the app's; should it
  fail again it becomes a finding. The shop's Explore on its three screens, motion reduced, three times: 4 taps of 9
  failed, each "something drawn for 2 frames and gone" (120 by 180px at 30,360, 146 to 165ms after the tap). Not the
  walk's frames out of order this time: the stills run the page left, the shop's home with Shop by saint's held row
  and New in's bones, then "We couldn't reach the shop" in their place. A read with no signal fails at once, so the
  bones stood for 34ms; with motion on the switch's own fade covered them. A finding, mended below.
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

- **The season's quiet words** (`lib/ui/__tests__/faintText.test.ts`, whose new case fails on build 113's
  stylesheet): 2026 Christmas drew `text-paper/62`, `/65` and `/66` at Light's 70 percent of its green ink, and every
  other quiet share at its own 76. It draws all of them at 76 now (`app/globals.css`), as each light look of the
  families draws all of its own at one share (72 to 78). From the measured 4.29:1 at 70 percent, about 5.0:1 at the
  same pixels is expected at 76; to be measured on the next export. Today's band, Sign out's (the same band) and the
  councils' numerals are all this cause.
- **Settings' palette names on a light ground** (`ad11b840e`; `lib/settings/__tests__/litPanels.test.ts`, whose new
  case fails on build 113's stylesheet: Christmas 4.32, the families 4.42 to 4.47 on the panel's darkest stop): on a
  light ground the names under the small pages take 75 percent of the ink, as the shelves, the reader's shelf and
  the Plus sheet already draw the same names; the test holds every light ground to 4.5:1 where the row carries a
  name under the panel's edge (the ring over the panel's night, under the shadow's tail).
- **The shop's bones flash with no signal** (`95f850eed`; `lib/shop/__tests__/bonesBeat.test.ts`, fails on build 113's
  code): Shop by saint's held row and New in's bones are hidden in their place for their first 150ms
  (`.bones-beat`, `app/globals.css`), so an answer that comes at once, yes or no, is the first thing drawn there, and a
  longer read shows them as before. Not motion, so reduced motion keeps it. In the same commit,
  `lib/shop/__tests__/shopHomeUnreachable.test.ts`'s "says the same words" reads ShopError's line as finding 1's mend
  wrote it (it had failed since `c6fe57548`, which read the old line).

### Proved on the next export (2026-12-18, about 15:00 UTC)

An export of the branch's head with the mends, `8a9025e82`, cut by `scripts/gate/export.mjs` from a worktree (the
chain's own export stays as it is, under its walks):

- The tap walk, offline, on the five screens of finding 1 (`/campaigns/mine/`, `/campaigns/new/`,
  `/community/moderate/`, `/shop/ambassador/`, `/shop/stores/`): 45 controls tapped, none failed
  (`verify-next-tap-retry.json.gz`). And, after the Arabic walk added it, the shop's home (`/shop/`) offline in
  Arabic and in English (16:18 UTC): 16 controls each, none failed (`verify-next-tap-shop-ar.json.gz`,
  `verify-next-tap-shop-en.json.gz`).
- The motion walk at CPU 4x, motion on, on every switch above: Agni Parthene from the library and from Today, the
  Dictionary's Akathists (now straight to `/prayers/akathists/theotokos/`) and its nine links to The calendar, the
  switches into `/prayers/akathists/` (the outline that sends on) and into `/fasting/`, and Theology's Repentance and
  Confession: 6 screens, 12 controls, every one passed (`verify-next-motion.json.gz`). The cuts into `/calendar/` and
  `/fasting/` and the Theology blank did not come again; they are walked again in the chain's own rechecks.

## Read, not yet mended

- **The cuts into `/calendar/` (from the Dictionary) and `/fasting/` (from Today).** Probed on this export at CPU 4x:
  no transition is skipped; each runs the house's page switch (the page leaving in 140ms, the new arriving over 260
  to 300ms). The new pages are tall (1,669 to 2,080px) and their first frame is costly, and the measure sees the
  change land in one frame. They did not come again on the next export; to be walked again alone, and mended by
  lightening those pages' first frame if they repeat. (Theology's blank, read with them here, passed alone three
  times after the chain: above.)
