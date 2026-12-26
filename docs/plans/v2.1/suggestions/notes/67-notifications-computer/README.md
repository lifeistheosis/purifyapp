# 67. The notifications on a computer, wide

**State, December 26, 23:14 UTC. Drawn, and with him for his yes** (`before-after.jpg`). Nothing is built.

His words, with a picture of Discover on his computer and the sheet open: "Make the notifications on desktop horizontal with its own optimized design rather than vertical."

## What stands there today

The phone's own sheet: a tall, narrow box in the middle of the foot of the screen, with the page behind it darkened. Two lines are seen before scrolling.

## What it becomes

| Choice | What it does for the reader |
|---|---|
| It hangs from the bell, its edge in line with the bar's | The eye stays where the hand pressed |
| Two sides: the pinned update at the start, as one great picture, and what came at the end | A computer is wide, so each has its own side and neither waits under the other |
| One line for each thing, its time at the end of it. A second line only where someone wrote something | Six things at a glance in place of two |
| The list goes out softly at its foot | One sees that more follows |
| A pointer on a line turns its time into Remove | A mouse cannot swipe. Undo stands at the panel's own foot |
| The page behind stays as it is | Nothing darkens (`.claude/rules/design.md`) |
| Escape, the bell, or a click beside it closes it | |

A new video, on the day there is one, stands as a small row under the picture. From 768 wide on it is the panel; narrower, and in the apps on a phone, the sheet stays as it is.

It uses no new word: every string is in the 21 catalogs already.

## Checked

- `checkMock` with pixels on the seven palettes in English, and in Arabic (all seven before the Remove button was widened to 44, three after it): nothing fails. By eye: 768, 1024, 1280, 1440, 1680 and 1920 wide; Light; Arabic; one line only; with a video; a pointer on a line.
- From the keyboard (`focus.mjs`): Enter on the bell puts the focus in the panel, Tab walks the picture, the lines and Remove, Escape closes it and the bell has the focus again.
- The whole unit suite over notes 65, 66 and 67 together, 18,847 tests, 23:20 UTC: three were this note's (the order of the downloads in the file, the bell's own colour, the play mark's size). All three are mended in the patch and pass, with the 102 files of tests that read the bell, the bars and the notices. ESLint: no error in this note's files.

## For the build

- `git apply --3way docs/plans/v2.1/suggestions/notes/67-notifications-computer/held.patch`. With notes 65 and 66 beside it on `8ae0fdbc3`: no clash, no type error.
- The panel is `role="dialog"`, takes the focus and gives it back, and does not hold it, as the account's menu does not.
- In the apps on a tablet the bell opens the panel too (`desktop` and 768 wide). Look at it there, with the finger: Remove shows on a pointer alone, and the swipe still works.
- A signed-in reader alone has the bell on the website. Try the empty list, a first visit, a download under way (`DownloadsSection`), and a long word in German and Greek.
- `bell.mjs` beside this photographs it with a made-up reader and made-up notices; `wide.mjs` puts wide pictures one under another.

## Risk

Low. The rows, what they say and where they lead are the ones of today; only the frame round them is new.
