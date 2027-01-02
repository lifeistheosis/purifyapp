# Gate 2.1-5: the pre-build gate for test build 116, the last of 2.1

His word, 2026-12-24, typed in the overseer's chat: "Finalize version 2.1, but before we launch version 2.1 on the
website, not the app, I want you to ensure that the prayer rope section for the actual animation is optimized, because on
the build I have right now, the very first version 2.1 build, I'm able to scroll down on the prayer rope section ... this
is the last version 2.1 we're sending out, just so we could test, right? We're not putting this on the App Store."

The tree walked: `4ddaaeeee` (`actions/TREE`), the branch's head. 137 screens in 8 chunks (`screens-*.txt`). The chain is
`chain.sh` here: Gate 2.1-4's, with the prayer rope's page on seven phones in five languages (still, with the mini
player, up close, under two themes) and its movement, and the whole of the unit tests in four parts.

What build 116 carries that build 115 did not: the prayer rope's page holds still and moves on every frame; the search
that finds a saint however his title is typed; Listen on the day's own verses from their first word; whatever opens on a
page is seen; a priest's welcome; "Come with me on Sunday" on Find a parish; January's verses of the day; the 2.1 note as
2.1 now stands.

## On GitHub Actions

Run 51661379551 (`gate/build-116`, the tree `4ddaaeeee`): one export and 80 jobs, 20 at a time, from 20:26 UTC on
2026-12-24.

- **The tap walk**: English, 137 screens and 2,939 controls, none failed; Arabic, the same screens, none failed.
- **The guard walk and the light pass**: 137 screens in each language and each light, nothing failed.
- **The export walk**: 2,125 checks passed, 8 failed (C to F).
- **The motion walk, motion on**: 1,501 controls; 6 notes (B and G). **Motion reduced**: 578 controls; the changes his
  ruling of 2026-11-13 has a reduced page make at once, as Gates 2.1-3 and 2.1-4 read them, and nothing new.
- **A sound or a track playing**: one or two of twenty tab switches cut at the foot, another pair each time (Gate
  2.1-4's I, the machine's timing).
- **The rope's page** (new here): still on seven phones in five languages, alone, with the player and up close; 21
  failed under each of two themes (A).
- **The unit tests, whole** (new here): 18,341 passed; three failed (H).

### Found

- **A. With a theme on, the rope's page still slid** (every theme that draws a picture at the foot, 13 of the 15): the
  room they keep for that picture, 256px and more, lay under the page although the picture stands down there. **Mended**
  (`b5dea510e`): the page's own rule outweighs it. Held by `lib/prayers/__tests__/ropeBack.test.ts`, and by the walk under
  two themes.
- **B. The rope jumped into place as its page came in** (`/prayers/`, "Prayer rope"): its line was measured a frame after
  the first drawing, so the band of the hand's light stood at the middle and then rose 126px to the count. Measuring it
  before the paint (`bd32bfa64`) was not enough: in the apps a page switch takes its picture of the new page before a
  state set there is drawn, and the proof run showed the same jump. **Mended**: the line is written onto the page itself
  (`--rope-hand`), proved first in the proof run's own export (the same walk: failed before, passed after).
- **C. Pentecost not sharp at its prayer page's head** (360 and 390px): as in Gate 2.1-4, E. Named to him again.
  Commons has the same icon 800 pixels wide against our 595; it refused more questions that evening. Before the stores.
- **D. A reading of the day opened from the search, "0 in the walk"**: the check read the day's walk under its old name
  (`purify:readings.flow`); 556ceac6f keeps it under `purify:readings.walk`. The app was right (2 in the walk, at the
  first). The check is corrected.
- **E. The Fall of Constantinople's sixth depth map** asked for late on the runner: walked again here, all six.
- **F. Run on the runner alone**: sections 21, 32, 33 and 57, as in Gate 2.1-4.
- **G. The walk's timing, passing alone on the gate's own export**: What's new's "Expand all", the Acts plan's "Every day
  of the plan", Prayers' "The Hours", and the pricing page's two buttons.
- **H. Three tests, not the app**: a shop test read a line that now asks the page's own answer first (corrected); one
  read our git history, which a fresh copy lacks, and one a file Capacitor makes at build time (both stand on any machine
  now).

## The proof on the build's own code

Run 51675669697 (`gate/build-116d`, the tree `c56864996`, which is build 116's): the rope's seven walks all pass; coming to
it from Prayers moves nothing; its 18 screens measured with nothing failed; 6,004 tests passed in the quarter that holds
its own. Left of the motion notes, both on GitHub's machines each time and never here: Prayers' "The Hours", and the Acts
plan's "Every day of the plan", whose long list opens at once on a slow processor (69% of it in one frame). The second is
worth a look with 2.2's work: a very slow phone may see it.

## Discover in its own pictures, after build 116

Run 51684064638 (`gate/discover-117`, the tree `37d28019c`; `docs/plans/v2.1/discover-pictures.md`):

- **Tests**: 18,347 passed, none failed.
- **The walk**: sections 1 to 60 as on build 116's code, the same six known lines and no other. Discover's own: every
  tile's name and line whole at 360 and 390px in the 21 languages, as drawn here and as Android draws them; all 22 lines
  in Greek; and the lines for everyone but a reader who said Practicing, for whom they are gone from the first paint.
- **Measured**: 18 screens of 18 clean in English and in Arabic, on the dark palettes and on Light.
- **Motion**: nothing new. On Discover, the Plus window's one note with less motion, as before this change.
- **Taps**: the third list, Discover's among them: 328 controls in English and 328 in Arabic, none failed.

**The website, rehearsed** (`b12b4044f`, built in a copy with the shop on): Discover on a phone and a computer, for a
stranger and for an Orthodox reader, right from its first frame with nothing moving and no error; its twelve pictures
145 KB together; Googlebot is given the lines. The calendar, the shop and the invitation walked again: all well.

## A page arrives whole: gates 2.1-6 and 2.1-6b, on the code of build 117

Run 51699452209 (`gate/2.1-6`, the tree `e4eafec76`), stopped after 64 steps, and run 51704293024 (`gate/2.1-6b`, the tree
`86506109a`, build 117's), whole; `docs/plans/v2.1/smooth.md`:

- **Taps**: 2,937 controls in English and 2,937 in Arabic, none failed. **Measured**: every screen clean in both, on the
  dark palettes and on Light.
- **Found and mended before 117**: the welcome's question over Today cut in; St Antony's name read as Arabic.
- **Found on 117, which was not sent for it**: with a chant playing, a page missing from a frame and the player at the foot
  see-through for one. Mended for 118 (`smooth.md`, "The page missing from a frame").
- **Checks brought up to the app**: the start's (section 18 counted what is made ready in idle moments, which begins sooner
  now) and the foot's (it counted the page's fade beside the bar). A comment had run one test's own reading past its words.
- **Motion**: two notes left in the whole app, both 116's: the Acts plan's "Every day of the plan" and What's new's
  "Expand all", long lists that open at once on a slow processor. The email change's page, once on GitHub's machine, passes
  here each time.
- **The walk's known lines**, word for word 116's: Pentecost at its head, Genesis 1's first verse, the fragment's highlight,
  the Bible's name in Arabic at 360px, and the step that reads a folder GitHub does not have.

## Build 118: gate 2.1-7, whole

Run 51719833623 (`gate/2.1-7`, the tree `16071a6ed`, build 118's):

- **Taps**: 5,873 controls in English and Arabic, none failed. **Tests**: 18,361 passed, none failed. **Measured**: every screen
  clean in both languages, on the dark palettes and on Light.
- **With a chant playing**: 20 of 20, where 117 had 16. With an ambience sound alone, 19: leaving the Bible, the reader's pill
  turned into the bar a frame late on GitHub's machine; 20 of 20 here.
- **Motion**: the two long lists of 116 ("Every day of the plan", "Expand all"). Once each on GitHub's machine, and passing here:
  the switch into the shop's policies (two of two), and Today's Christmas reading, Galatians 4 (three of three, as 116's code), a
  Bible chapter being the heaviest page there is until 2.3 draws it lighter.
- **With less motion**: 116's lines and no other kind; what grows does so at once there, by design.
- **The walk's known lines**, word for word: Pentecost at its head, Genesis 1's first verse, the fragment's highlight, the Bible's
  name in Arabic at 360px, the step that reads a folder GitHub does not have. The sixth depth map is asked for here, every time.
- **The motion walk's own self-test** misses the same two planted cases on GitHub's machine in each gate that ran it since 2.1-5; here all 80
  are measured as they should be.

## The final build: gate 2.1-8, three times

Runs 52107165394 (`8c84d4a1c`, whole), 52127165378 (`cb1075f42`, stopped at 73 of 84 for the last commit, all 73 green) and
52132440526 (`b52827f4b`, whole). The word and every line: `docs/plans/v2.1/gate-final.md`.

- **Taps**: 2,986 controls in English and 2,986 in Arabic, none failed. **Tests**: 18,983 passed and the scripts' 991, none
  failed. **Measured**: every screen clean in both languages, on the dark palettes and on Light. The first run named one line,
  the small words under the day's saint over his picture; it is mended, and gone from the two runs after it.
- **With a chant or a sound playing**: 80 of 80.
- **Motion**: the two long lists of 116, and the shop's thank-you page, which opens on its ring alone. New in this gate's walks:
  - The plan page's opening counts 220 to 300 ms as empty since the new picture over "Join Plus": it is lighter, so its first
    faint frames count as nothing drawn. The page's own fading has the same pace (`gate-final/checks/n11-fade.mjs`).
  - The Hours: in the afternoon the row of the present hour opens just after the page, and what is under it steps down 43
    points. At noon it is 4 points, and the walk names nothing: so it hangs on the hour of the run.
  - Reading plans: the names step up 31 points as the page opens.
- **Once each on GitHub's machine, and passing here**: the councils' reading page, the councils' years, and the arrivals at Books,
  Doctrine and "Who said it". "About the Saints" is named here too, in one opening of two: it is the rising sheet's own words,
  passing by.
- **With less motion**: 118's lines, and the shop's and Community's bar, where the search makes room for the "i" at once.
- **The sixth depth map** was late again in one run of three. Section 70 walked alone asks for all six.
- **A job can hang at GitHub's own checkout**: the third part of the unit tests stood there for 48 minutes, then ran and passed.
  No other job can be started again while it stands.

## The walk's known lines: why each failed on GitHub alone (January 2, 2027)

They were read as the machine's in every gate since 2.1-4. Each has a cause, and the walk asks as strictly as it did:

- **The Bible's name in Arabic at 360px (32), and Discover's names "parted by the letter" (93):** the browser. Playwright's own
  one there fits each letter to whole pixels, so words stand up to 6% wider than any phone draws them. `scripts/export-walk.mjs`
  starts it with `--font-render-hinting=none`, and then it measures as a phone does. Since 10:40 UTC that day the workflow gives
  every walk such a browser ("The browser as the chat's machine starts it"). In a run from before, a word called cut by a few
  pixels, on GitHub alone, is this.
- **The fragment's highlight (57):** likely the two taps of a double tap, sent one after the other and each waited for, came too
  slowly to be one; they go together now (`doubleTap`). Likely, not proved: the old question passed here even 14 times slower.
- **The step that reads a folder GitHub does not have (21):** the build's own copy of the router's files is packed with the export
  now (`.github/workflows/gate-walks.yml`).
- **The sixth depth map (70):** on a slow machine the board was still travelling to one step when the walk scrolled on to the
  next, so the shortest picture was passed before it had ever been the one in sight. Walked six times slower here, the same one
  was missing. The walk waits for the board to stand still now, and all six are asked for at any pace.
- **A prayer's page with "0 Begin" (92):** the hour. The walk prays the hour's prayer first; in the morning that is the very prayer
  whose page it then opens, so its button says "Pray again".

To see such a thing before GitHub does: `WALK_SLOW=4` walks with every page's processor four times slower, and `TZ=Asia/Tokyo` at
another hour.

**The reader hid 22 walks.** Of Android 130's 41 walks that ended with a no, `actions/read_run.py` printed a line for 19: it did
not know the words of the looks' walk, the Arabic walk, the page switches nor the tests. It knows them now, and names any walk that
ends with a no in words it does not know.

**The looks' own self-test** (`scripts/mock-check.mjs --self-test`) said no from January 1: its two planted cases, words on a
gradient and words scrolled out of their row, stood on trays that the one design made flat. They have a shaded ground of their own
now. In a walk of a tree from before (131's among them) it says no again; the screens' own findings are not touched by it.

**Walked here on January 2, in the gate's kind of browser:**

| What | Yes | No |
|---|---|---|
| A test build of the morning, all sections | 2,732 | 5: the saints' list at four widths (76), a costly selector (88). Both mended that morning |
| The same, every page's processor three times slower | 2,688 | 5: the same list, and the walk's own way of reading a flicked card (50), mended |
| A store build, all sections | 2,587 | 4: the same list |
