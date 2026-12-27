# The archive: 2.0 beside 2.1

**Where it stands:** on his page since 05:15 UTC on 2026-12-26: "yes put the archive on my page". The page's code is `../visualizer.html`, the board's document is `archive/v21`, and the 40 pictures are the page's own assets.

## His words, 2026-12-26

"I want you to add a small archive where it shows the before and after for version 2.1 ensure the images are high quality asnd look good"

## The choices

| The choice | Why | What it does for him |
|---|---|---|
| **The door** (`door.jpg`): "Before and after" under "Live now", at the top right | That corner already says which version readers have and which comes next | No new button on a quiet page. The window behind "Live now" has a small half and half picture as a second way in |
| Names at the left, the picture alone at the right, as tall as his screen allows | A picture is judged at its size | He sees the app and little else |
| **Phones side by side** (`phones.jpg`) | A line down a narrow phone hides half of each | Both are whole at once |
| **A computer's picture with a line** (`computer.jpg`): it opens as 2.0, and the line sweeps to 2.1 | Two wide pictures side by side would each be half as big | He sees it change. He can draw the line, or press 2.0 and 2.1 under it |
| The version stands under the picture | A label on it would cover the app | Nothing hides what he is judging |
| One short line over each: what changed | A pair alone leaves him to guess | He knows where to look |
| The wheel, the arrows or a name goes to the next | The week's window works the same way | One habit for the whole page |
| **On a phone** (`phone.jpg`): one pair to a screen, the next one's name in sight | A thumb scrolls | One swipe, one pair |
| What has no "before" stands alone and says "New in 2.1" | An empty half would look like a fault | He sees at once what is new |
| Later versions go in the same window, under "Earlier" | The next one is one document, not a new design | The archive grows by itself |

## The pictures

- **13 screens, 40 pictures:** ten pairs and three things that are new. A phone's is 1236 by 2538, a computer's 2880 by 1800, at three and two times the size a screen shows.
- **The same day, the same size, the same steps** for both versions: January 1, 2027, 9:30 in New York.
- **A phone's** come from the apps' own files: 2.0 as the stores serve it (`39cdaf15c`), 2.1 at `5a45bf420`. **A computer's** come from the website's code of the same two versions, opened on this machine, since the apps' files leave the computer's layouts out.
- Nothing is drawn by hand. The bell shows a reader and names that are made up.
- `document.json` is what the page reads, with each picture's file name where its asset id will stand. `half` names the sizes at which the line rests in the middle.

**On December 29** the 2.1 pictures are taken again from the final build, at the commit that `../../v2.1/december-29.md` names on that day. Never from the branch's head: since December 27 it holds work that is not in 2.1. The steps: `shoot/run.mjs`, `shoot/shots.mjs`, `shoot/webp.py`, in that order. The head of each says how. The 2.0 ones never change. **A later version** needs its names in `shoot/rig.mjs`, its screens in `shoot/items.mjs`, and a document of its own.

## Changing it

1. Upload the new pictures as the page's assets. Match each to its id by its fingerprint: `list_assets` gives a `source_sha256`, and `sha256sum` gives the file's.
2. Write the document to the board with the ids where `document.json` has file names: `archive/v21` for 2.1, `archive/<version>` for a later one.
3. The page needs no new version: it shows the change by itself. Open every screen once in both sizes.

## Checked

- **`../checks/archive.mjs`, 84 checks:** both doors, the wheel and a trackpad's swipe, the keys, the names, the line, what is new, the two sizes, a report that comes in while he looks, an earlier version, less motion, and seven window sizes from 360 to 1920 wide.
- **All that was there before:** the week, the cards, the voice, the road of an answer, the panels, the phone.
- **The kit's check** on every palette: the front page with its door from 360 to 1032 wide, the archive from 360 to 1650.
- **Claude's own viewer,** at 1650 by 880 and 390 by 844, on a copy of that day's board with the real picture ids: all 23 views show the picture their name says.
- **The shooting tools,** run from this folder: seven pictures came out the same to the pixel.

**Not tried:** his own computer and his own phone.
