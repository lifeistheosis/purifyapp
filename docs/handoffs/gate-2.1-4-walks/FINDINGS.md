# Gate 2.1-4: the pre-build gate for test build 115

His word, 2026-12-20 16:44 UTC, typed in the overseer's chat and read there in his own message: "build v2.1 on mobile
builds (android only) and send it to me". Run before the build, as the standing rule has it, on GitHub Actions (his
"A" of 2026-12-19): `.github/workflows/gate-walks.yml` on branch `gate/build-115`, every step its own job.

The tree walked: `4ac21fa64` (`actions/TREE`), the branch's head. 137 screens in 8 chunks of 18 (`screens-*.txt`,
cut from its export). The chain is `chain.sh` here, Gate 2.1-3's with the export walk in four jobs by its sections.

What build 115 carries that build 114 did not: the work on the branch since `fc21d35f1` (build 114's tree), among it
round 12 (Discover on one screen, Pray again, the bars that step aside, Settings redrawn and the rest), the Saints page
in three layers, How you feel redrawn, the Hebrew word's meaning and the shop's Christmas note; and, for his yes or no
when he tries it, Discover's Arrange list with each section's name alone (A).

## On GitHub Actions

Run 50653521013 (`.github/workflows/gate-walks.yml`, branch `gate/build-115` at `5133812b5`): the tree `4ac21fa64`,
exported once on a standard runner and walked in 75 jobs, 20 at a time, from 16:58 to 18:29 UTC on 2026-12-20. Every
step ran to its end and wrote its record; the records were downloaded and read in this chat.

- **The tap walk** (8 chunks, both languages): 2,943 controls a language; 14 failed in each, two kinds (A and B).
- **The guard walk at phone size** and **the light pass** (8 chunks each, both languages): 137 screens a language,
  nothing failed (the mirror lines are the allowed-by-name notes).
- **The export walk** (four jobs by its sections): 2,107 checks passed, 26 failed (C to F, and three the runner alone
  fails).
- **The motion walk, motion on** (8 chunks): 1,502 controls; 15 failed (G).
- **The motion walk, motion reduced** (8 chunks): 578 controls; 29 failed (H).
- **The loaded walks**: a sound playing alone, motion on, 16 of 20 (I); reduced, 20 of 20; a track loaded, motion on,
  19 of 20 (I); reduced, 20 of 20. Now Playing at CPU 4x: open 79 frames and close 158, none over 50ms.
- **Unit tests** (the gate's part): 989 passed. The tools' self-tests: the tap walk's, the guard walk's and checkMock's
  passed; the motion walk's missed one case on the runner (a thread let down), its timing there.

### Found

- **A. Back on Today returned the reading's link 86px lower** (`/` and `/signout/`, both languages): "St. John
  Cassian, The Conferences" was tapped at 581px and stood at 667px after Back. The page's height and scroll were the
  same; only what the saying's band holds stood lower. The band was cut with overflow hidden, which makes a box that
  scrolls: a scroll into view of its source line at its foot had moved all it holds 86px up inside a frame that did not
  move, and the fresh page drew it at rest. Proved before the mend by clipping the band in the walk alone: `/` and
  `/signout/`, 58 taps, 0 failed.
- **B. What FAQ's answers and Privacy's Contents open, "under the bar"** (11 in each language): the walk counted the
  tab bar while it had stepped aside (2.1, round 12, 20: on a long page the bars step aside on scroll; opacity 0 and
  hidden). The answer ended at 832px, in sight. The walk's measure, not the app: `scripts/tap-walk.mjs` counts a bar
  only while it stands, the app's own rule (`lib/ui/readingPlace.ts`, standing).
- **C. A hold on a verse opened its window and the lift shut it** (820 by 1180, a tablet's browser; the walk's 1280
  click and its phone hold): John is told as one block since 2.1 (Reader round 6, 2: paragraphs by default), so a
  verse starts mid-line. Walked alone with the press on the verse's own first words, the window opened away from the
  finger, and the click of the lift landed on its backdrop, which closed it: the window's buttons ignored the lift
  (`lib/ui/liftGuard.ts`), its backdrop did not. The walk's own point had landed on the verse before (its box's
  corner), which hid this; it now presses a verse's own words (`ownWords`).
- **D. John's text "not filling its column" on tablets and a computer** (section 43, 16 checks at eight sizes): the
  check measured each verse's box, and in a book told as one block a verse is a run inside a paragraph. The block
  fills the column (70 to 750 at 820px) at 60 characters a line. The walk's measure: it reads the block's lines when
  verses run inline.
- **E. Pentecost not sharp at its prayer page's head** (section 39, 360 and 390px): the head draws its icon across
  the phone (360 by 450, 390 by 488 points) from a copy 595 pixels wide, 1.65 and 1.53 times short at the density
  measured. The same holds for the Crucifixion (599), the Entombment (529), the Vladimir icon (456) and the
  Resurrection's head (542): `lib/prayers/serviceArt.ts` says so in its own note ("two to three times short").
  Named to him for build 115; larger copies are needed before the stores.
- **F. Run on the runner alone**: section 21 read a file that lives only in a chat's checkout
  (`.release-logs/router-files`), and sections 32 (an Arabic name at 360px), 33 (Genesis 1's first verse) and 57 (a
  highlight on the Fathers' fragments) failed there and pass here on the same tree.
- **G. Motion on, 15**: walked alone on the gate's export, three real and three the walk's timing.
  - Ancyra's Contents, its four parts: the bare anchor jumped there in one frame (cuts of 99 to 100%).
  - Save on six prayer pages (After meals, the Akathists, the Theotokos Akathist, Evening, Compline, Morning): the
    mark and its word, centred in their share of the row, jumped 24px sideways as "Save" became "Bookmarked", 48px
    wider in English.
  - Today's and Sign out's Listen, with no connection: the line that says so came at once under the readings' buttons,
    and the saying under the card jumped 31px.
  - The walk's timing, passing alone: Prayers' "The Hours" (a line 43px), FAQ's King James answer (a frame's flash at
    the corner), Acts' "Every day of the plan" (a cut; Gate 2.1-3 counted the same).
- **H. Motion reduced, 29**: the changes made at once that his ruling of 2026-11-13 has a reduced page make, as Gate
  2.1-3 read them: Today's and Sign out's Dismiss (179px), the calendar's Old (26px), the chants' language choice
  (289 and 145px), Ancyra's Next (270px), two days of the fast (114px), Privacy's Contents (561px), the shop policies'
  Contents (374px, the same kind), Sign up's field (28px), the first liturgy's two answers (77px), What's new's month
  and Collapse all (144px), "Pray with"'s mark to Chant (170px). Besides them: the six Saves (G), the Plus sheet's
  Greek word drawn first beside its place on `/prayers/`, `/discover/` and `/signout/` (Gate 2.1-3's finding C, mended
  then), two flashes in the shop's category on Theotokos and Christ, one on Community's moderation page's "Back to
  Community", and Theology's flash on the Filioque (Gate 2.1-3 counted it as the walk's timing); each walked alone.
- **I. A cut at the foot on a tab switch, motion on**: with a sound playing alone, Today to Prayers, Discover to Bible,
  Prayers to Today and Prayers to Discover (50 to 56% of the foot's change in one frame, 200 to 344ms after the tap);
  with a track loaded, Prayers to Today. Walked alone.

### Mended, each with a test that fails on `4ac21fa64`

- **A** (`d79b2f64c`): the band is cut with overflow clip, hidden kept for iOS 15's WebView: a clipped box cannot be
  scrolled. `lib/ui/__tests__/pictureCorners.test.ts`.
- **C** (`d79b2f64c`): the backdrop ignores the lift of the finger that opened the window, as its buttons do.
  `lib/bible/__tests__/verseFocus.test.ts`.
- **G, Ancyra** (`ab9681aa0`): a council's Contents glides to its part on the house's motion, and cross-fades into
  one more than two screens down (beyondGlide; Chalcedon runs to eleven screens), as a history event's parts do.
  `lib/councils/__tests__/contents.test.ts`.
- **G, Save** (`ab9681aa0`): the head says Save and Saved, the Bible's own pair (ChapterBookmarkButton), near enough
  in width in all 21 languages that nothing moves. A word changed: named to him with the build, for his yes or no.
  `lib/prayers/__tests__/designsTwo.test.ts`.
- **G, Listen** (`ab9681aa0`): the line comes and goes as a change inside the page moves (`movePage`, the line's room
  the part that grows), so the saying glides. `lib/today/__tests__/offlineAnswers.test.ts`.
- **B, D and the walk's point** (`a4f7e81c3`): the walks' measures, as above.

### Proved, and build 115's tree

On the export of the branch's head with the mends, `ab9681aa0` (`scripts/gate/export.mjs`, cut from 21:58 to
22:02 UTC on 2026-12-21, 242 MB on disk), each finding walked where it failed:

- **A and B**: the tap walk on `/`, `/signout/`, `/faq/` and `/privacy/`, English and Arabic: 110 controls each, none
  failed (Back comes home on Today and Sign out; FAQ's answers and Privacy's Contents in sight).
- **C and D, and the runner's own (F)**: the export walk's sections 21, 32, 33, 39, 43, 54, 57 and 64: 442 checks
  passed, 2 failed, Pentecost at 360 and 390px (E, named). A hold on John 1:3 opens the verse's window at 820, a click
  at 1280 and a hold on a phone's browser; John's text fills its column at all eight sizes, at 60 characters a line.
- **G**: the motion walk with motion on, alone on the nine screens: 17 controls, none failed (Listen on Today and Sign
  out, Save on the six prayer pages, Ancyra's four parts).
- **H**: the motion walk with motion reduced on the screens of its new kinds: 16 controls, one failed, the shop
  policies' Contents (374px), the change at once his ruling has a reduced page make, as Privacy's Contents is. The
  Plus sheet, the shop's two flashes, Community's moderation page, Theology's flash and the Saves passed: the walk's
  timing on the runner.
- **I**: the loaded walks here: a sound playing alone, motion on, 20 of 20. A track loaded, motion on, 19 of 20 three
  times, and the same switch each time, Prayers to You (54% of a change of 4.1 in one frame, 192 to 202ms after the
  tap; 19 of 20 with the CPU not slowed too). Read frame by frame (`--shots`): the players at the foot stood still in
  every frame (the mini player's own pixels changed at most 1.2 of 255 between frames; the tab bar's mark crossed from
  Prayers to You over some eight frames). What the walk counted is the page's own switch in the 4px it adds above the
  mini player, where Prayers' bright pictures stand: the house's dip, the page left at 125ms and the page come at
  192ms, just over the walk's line (half of a change of 4). Nothing at the foot moved, so nothing was mended; the line
  is not loosened, and the finding is named here. On the runner the same measure fell on other switches (four with a
  sound, one with a track), each between two pages with bright pictures over the foot.

Build 115 is cut from the branch's head after this record: the walked tree `4ac21fa64` with the mends (`d79b2f64c`,
`ab9681aa0`), the walks' own mends (`a4f7e81c3`) and records, and nothing else: no other chat's work came to the
branch after the walked tree.

## The gate in one place

On build 115's tree (`4ac21fa64`), 137 screens in English and Arabic: the tap walk (every control), the guard walk at
phone size, the motion walk with motion on and reduced, the light pass on the eight light looks, the loaded walks and
their sound lanes, Now Playing's timings, the export's own walk and the unit tests. What it found, each mended with a
test that fails on `4ac21fa64` and proved on the export build 115 is cut from:

1. Back on Today came home 86px lower than where the reader tapped (A).
2. A hold on a verse opened its window and the lift of the finger shut it, where verses run as one block (C).
3. A council's Contents jumped to its part in one frame (G).
4. A prayer page's Save jumped 24px sideways as it became "Bookmarked"; it now says Save and Saved, as the Bible does
   (G; a word changed, for his yes or no).
5. On Today with no connection, the line under Listen came at once and the saying under it jumped 31px (G).

Named, not mended in build 115: the prayer pages' head icons soft on a phone (E; larger copies before the stores).
The walks' own measures put right: bars that stepped aside (B), verses told as one block (C, D). As his ruling has
it: the reduced page's changes made at once (H). Read and not a fault: the foot's walk counting the page's own switch
above the mini player (I).
