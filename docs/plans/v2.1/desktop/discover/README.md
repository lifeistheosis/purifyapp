# Discover, in wide boxes

**State: checked, December 27, 2026: yes, as it stands (`check.md`).** For round 2 of `../README.md`: note 66 (`../../suggestions/notes/66-discover-boxes/`), way B. Built in a copy outside the repository; no app code of it is on the branch.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/discover/discover.patch`, over round 1. It goes on whole over `../round-1.json`, where it was built, and over `../round-2.json`.

| Picture | What it shows |
|---|---|
| `phone.jpg` | The website in a phone's browser: everyone; an Orthodox reader, no line; Light; Arabic |
| `computer.jpg` | A computer at 1440: English and Arabic |

The new words, language by language, for a native reader: `words.md`.

## What it is

- **A phone:** one box across, 11 to 5, the name and its line inside. **A tablet upright:** two across. **A computer:** three across, 16 to 9.
- **An Orthodox reader sees no line, everyone else does,** a visitor who has said nothing too. Decided before the page is first drawn, so nothing moves.
- **The twelve lines** are new in 21 languages, two to four words in English.
- A reader's own order, hidden doors, a hold to move one, and "Arrange sections" work as today.

## Where it differs from the note's own patch

1. **B alone.** The switch and the other two ways are out.
2. **A cross is never cut.** The wide box took the top off the church's three-bar cross in "Find a parish", and the moon in "Orthodox History". Three pictures sit lower now (`lib/art/art.ts`), in the bands of Arrange sections too.
3. **A name of two lines never leaves one word alone.**
4. **Theology keeps its sentence.** Its history band used Discover's old line; it has a key of its own now, with the same words.
5. **The grey shapes before the page** have the new form.
6. The two shades under the words were measured again, for a name and its line inside the picture.

**The lint question** (`react-hooks/set-state-in-effect` in `DoorTiles.tsx`): it came with the drawing's switch, not from the app. It is gone with it.

## Checked

- **Types** 0 errors. **Lint** 0 errors. **Unit tests** 18,840 pass, none fails. **The website builds. The apps' export** builds with the stores' own switches, by `scripts/gate/export.mjs`.
- **The export walked as the app** (`scripts/export-walk.mjs`, sections 20, 25, 45): every check passes. **The hold and the drag with real touch** (`scripts/door-order-walk.mjs`), at 390, 800 and 1032, in Arabic, with less motion: all 63 pass.
- **`checkMock` with pixels:** the seven palettes on a phone and on a computer in English; Georgian at 360 and 1024, Arabic on both, Greek on a tablet and an Orthodox reader on the app's own palette. All 20 pass.
- **Every line in every language is whole** at 320, 360, 390, 768, 820, 1024 and 1440 wide, with this machine's letters and with Android's.
- **What nobody had looked at,** by eye: B on Light; the website in a phone's browser; Arabic on a computer; Georgian in the narrowest box (320); a last row with one door and with two (they stand at the row's start).
- **The red number and Community's red dot** beside a name, in English, by a stand-in put into the page.
- **First screen:** four boxes whole on a phone at 390 by 844, six on a computer at 1440 by 900.

## Not checked

- Safari, Firefox, a real phone. All of it is Chromium.
- **The words by a native speaker.** Most in need of one: Georgian, Nepali, Urdu, Filipino. The checker adds three words: Greek "Μεγάλα", Spanish "De Cristo hasta hoy", Indonesian "agung".
- A build over round 2: it was only laid on.
- iOS's own export: the code is the same, but it was not built.

## Said, not touched

- In ten languages the page's own sentence still says "tap a tile to begin": ar, bg, el, es, it, pt, ro, ru, sr, uk. English no longer does. Older than this.
- **Two comments to put right when the code is next touched,** found by the checker. In `app/globals.css` the note over `.history-part:last-of-type` says 78px by my slip, and it is 74px. The head of `lib/onboarding/readerType.ts` still says that Discover is one design for everyone. The patch is left as it was checked.
- In Spanish "¿Nuevo aquí? Empiece aquí" is formal, and the new lines are not. All of Start here is formal today.
- The names keep the serif they have today, as he saw them.

## For the checker, and for whoever mends it

`kept/boxes.mjs` photographs it (`shot`), reads every language (`words`) and watches the first paint (`first`); its head says how. It runs in a copy that holds the patch, beside a built website.

Three numbers hang together: the paddings in `DoorTiles.tsx`, the 78px in `.tile-foot::before`, and the sum in `lib/discover/__tests__/doorGrid.test.ts`. Change one and the test says so.

**The risk:** small. One screen's look and its words. No address, no order kept by a reader and no data changes. **The way back** is the patch in reverse.
