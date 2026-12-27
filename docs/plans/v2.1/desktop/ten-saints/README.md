# The ten saints and the share button, for the website

Saint Additions, December 27, 2026. **In the making: do not land it from here yet.** The ten and why: `docs/plans/saints/README.md`. The share button: `docs/plans/saints/share-button/README.md`. Their place among the rounds: `../README.md`.

## How the ten sit beside 2.1 (settled)

The ten reach the website before January 1 and are not in 2.1: its apps are cut before them. 2.1's note says thirty new saints and eleven new books, and that stays true.

**What was chosen:** a short list of what is on the website and not in the version, `data/release/ahead.json`, with the ten addresses in it. The script that finds what is new, the note's check, the admin's counter and their tests leave out what is on it, and whatever stands under it (the eight new books). 2.1's own list (`data/library/new.json`) and its note do not change by a letter, so the website and the apps still open the same 2.1 on the same day.

**Why this and not another:**
- The script counts what the website has and the last store build has not. Left alone it would call the ten 2.1's: forty saints beside a note of thirty.
- Waiting until 2.1 is out would keep them off the website, and he asked for them now.
- Writing 2.1's list by hand would break the rule that it is found and never written.

**What a reader sees on each day:**

| When | On the website | In the apps |
|---|---|---|
| From the day it goes up until December 31 | The ten pages, their days on the calendar, their books in the reading room, and they are found by searching. Nothing marks them, and What's New still tells of 2.0 | Nothing changes |
| January 1 | What's New tells of 2.1: thirty new saints and eleven new books, each with its red outline. The ten are there with no mark, as every older saint is | The same 2.1. It does not have the ten |
| When a store serves 2.1 | The same | The same |
| The version after 2.1 | The ten and their eight books are found new by themselves, marked and told | They come with that version |

Every total on the website is counted from the saints themselves (the front page, `llms.txt`), so no page can say two.

**Tried:** the list with one of the ten missing (two tests refuse it), the day the stores serve 2.1 (the list of 2.1 stands as it was made; without this change the script would have emptied it, or called the ten 2.1's), and the version after it (it finds exactly the ten and their eight books). The code, until it is in the one patch: `marks.patch` beside this page, and `mends.patch` for the small older faults mended on the way. `walk.mjs` is the check on a built website.
