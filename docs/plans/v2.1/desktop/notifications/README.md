# The notifications on a computer, wide

**State: finished by its builder, December 27, 2026. Waiting for a fresh checker.** For round 2 of `../README.md`: note 67 (`../../suggestions/notes/67-notifications-computer/`), built as it was drawn. Built in a copy outside the repository; no app code of it is on the branch.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/notifications/notifications.patch`, over round 1. Tried over round 1, where it was built, and over `../round-2.json` as it stood on December 27 (the shop's front, the gift, the chapter's end, the first steps): it goes on whole both times. The checks below are over round 1; over round 2 it was only laid on.

| Picture | What it shows |
|---|---|
| `computer.jpg` | The panel, with a pointer on a line |
| `cases.jpg` | Arabic with very long names; Light with a new video; January 2, with 2.1's own picture; every line removed |

What stands there today, beside it: `before-after.jpg` of note 67. The reader is made up, and so is every notice.

## Where it differs from the note's own patch

1. **The bell closes what it opened.** It only ever opened, so a second press did nothing.
2. **The apps keep their sheet, on a tablet too.** The note had the panel there.
3. **The keyboard is never left nowhere.** Closed from inside, the bell has the focus back at once. A line removed hands it to the next line. Walking out of the panel closes it.
4. **Remove shows for a keyboard as for a pointer,** on the line it stands in, and the time gives way.
5. **It goes with its page:** the browser's Back closes it.
6. **One thing stands at a time.** The account's menu opens under a passing pointer, and opened over the panel. The panel gives way to it now.
7. **Very long words.** A name breaks where it must and has three lines, so "replied to your post" is still read after it. An English reply in an Arabic list is cut at its own end; it lost its first words.

No new word: every line is in the 21 catalogs already. No light, no blur, and nothing darkens behind it.

## Checked, on the built website

- **Types** 0 errors. **Lint** 0 errors. **Unit tests:** 18,843 pass, none fails; five are new. **The website builds.**
- **The walk** (`kept/panel.mjs`), at 1440 by 900 and 1024 by 700: opened by Enter, Space and a click; closed by Escape, the bell, a click beside it, Back, a line that leads on, another menu, and the keyboard walking out; Remove by pointer, by keyboard and by a finger's swipe; Undo, and its going; the page scrolled behind it; made narrow while open, it becomes the sheet; less motion, nothing slides.
- **Who opens it:** one line from readers, none, forty, twelve unread (the bell says 9+, and nothing once opened), every line removed ("You're all caught up").
- **Signed out:** the website draws no bell for a visitor. A session that ends while the page is up: the panel says "Sign in", or the bar takes its bell away and the panel with it, whichever comes first. That is today's own.
- **`checkMock` with pixels on the seven palettes:** English, and Arabic with very long names. All pass.
- **By eye:** 768, 1024, 1280 and 1440 wide, and 480 high; Greek at 1024, German at 768.
- **Nothing of 2.1 before its day:** on December 27 the picture and its words are 2.0's; on January 2 they are 2.1's.
- **A phone's width** still has today's sheet, and so has an app as wide as a computer, tried with a stand-in for the app's own bridge.

## Not checked

- Safari and Firefox: all of it is Chromium. A real tablet or a real app.
- A real account: no removal reached a real server.
- A download under way in the panel: on the website it was not seen by eye; a unit test holds its place in the list.
- The apps' export: it builds after December 29.
- The other 18 languages by eye. Their words are today's own.

## For the checker

`kept/panel.mjs` walks it (`walk`) and photographs it (`shots`); its head says how. It runs in a copy that holds the patch, beside `reader.mjs` (`../../suggestions/notes/`), with the website built.

**The risk:** small. It is the website's bell alone, on a screen 768 or wider. What the bell reads, counts and marks as seen is untouched. **The way back** is the patch in reverse; no data changes shape.

# After round 2's check: `after-check.patch`

**Checked, December 27, 2026: yes** (`../round-2.md`). The checker also tried the clergy's welcome and the gift's box in a browser: they wait. It goes on after `notifications.patch`, by `git apply --3way`. The numbers are the checker's own points in `../round-2.md`.

| | What is done |
|---|---|
| 1 | No line is cut any more: a removal's reason stands whole, and so does a very long name |
| 2 | The clergy's welcome, the gift's box and the saved streak wait until the panel is put away |
| 3 | The great picture, a line and Remove each show a ring, drawn inside so that nothing cuts it |
| 4 | A line reached by the keyboard stops above the soft edge at the foot |
| 5 | The keys that scroll, and the wheel over the picture, move the list and never the page |
| 6 | A tablet turned over 1024 keeps the panel, now held by the bell in sight. One Escape closes it |
| 7 | Undo is one Tab from the line you land on, and the line that comes back has the focus. If Undo's time runs out, the focus goes to the line. "Removed" is said aloud. The panel ends where the bar ends. A click beside the panel closes it and opens nothing; the bar's own links open at once |
| 8 | The tests draw the panel and try its hands (`bellPanelDrawn.test.ts`), beside the walk |
| | From the bell into What's new, the browser no longer says that two pictures bear one name |

## Checked, on the built website

- **Types** 0 errors. **Lint** 0 errors. **Unit tests:** 19,154 pass, none fails. **The website builds.**
- **`kept/panel.mjs mends`** tries each point above: every one passes. **`walk`**, the older one, passes again at 1440 by 900.
- Point 1 at 768, 820 and 1024 in English, French, Greek and Filipino. The bar's edge at seven widths from 768 to 1920. What's new at 1440 and 390.
- **`checkMock` with pixels on the seven palettes,** with removals and very long names: English and Arabic at 1440, English at 768. All 21 pass.

## Not checked

- The clergy's welcome and the gift's box in a browser: a unit test holds that they wait. The saved streak was tried in one.
- "Removed" with a real screen reader. A real tablet, Safari and Firefox. The apps' export.

**Laid together** with the profile's `after-check.patch` on round 2 as it stood at `ec7d2b8a`, Discover in it: 19,267 tests pass. That tree was not built or walked.

## Who mends this next should know

- `panelHands.ts` holds what the keys, the wheel and a click beside do. `BellPanel.tsx` only draws and hands over.
- There are two bells in the bar, one for each side of 1024, and the one out of sight is still mounted. `NotificationsButton.tsx` keeps the set of them, or both would answer.
- The picture lies over its link, so the link's own outline is covered: its ring is an `::after`.
- `routeMotion.ts`: a picture still on the page gives up the shared name before the next one takes it. One already gone keeps it, or the way back has nothing to carry.

## For after the push, from the checker

- **The tests catch 17 of 35 breaks made on purpose.** Not held yet: the wiring of the keys and the wheel, the hand-over between the two bells, the rings, the list's room at its foot (`scroll-pb-14`), the Tab to Undo, the focus in and back, and Remove really being called. `kept/panel.mjs` tries most of these in a browser, by hand.
- At 768 with a pointer, "Remove" stands 1 to 3 px from the words in Romanian and Italian.
- A finger that starts on the panel's heading moves the page behind.
