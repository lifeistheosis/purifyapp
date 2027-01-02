# The hand that walked Android 123

What the checker of `../gate-123.md` used. They look; they mend nothing. Every reader in them is made up
(`../../../v2.1/desktop/made-up-house/`), and nothing in them can reach the live website: what the app asks of it is answered
by the live website's own code on the same machine.

**What is here:** `notes.md`, what was seen, row by row; `pics/`, one picture for each find that is still open (4, 6, 7, 8);
`results.tar.xz`, the numbers and the words the walks wrote; and the walks themselves, below. The screenshots, 1.5 GB, are not
kept: a walk takes them again.

**To set it up again**, about a quarter of an hour, one thing after the other:

1. `git worktree add --detach /home/user/w/<name> <commit>` for the new commit (`c2` in the scripts), for the build before it (`b122`) and for what is live (`live`); `cp -al node_modules` into each, and `npx next typegen` there.
2. In each app's folder `node scripts/gate/export.mjs --platform android`, and its `out/` to `/home/user/w/out/<name>`. In `live`: `npm run build`.
3. `/home/user/122` is a copy of `../../../v2.1/gate-122/checks/`, `/home/user/checks` of `../../../v2.1/gate-final/checks/`, `/home/user/house` of the made-up house (started by its `house/start.sh`, with PostgREST), and this folder is `/home/user/chk`.
4. `./live.sh sleep 7000 &` holds the live code on 3101. `./up.sh` opens two hands that wait for code on stdin (`h.sh`): the new build on 4100, the old one on 4101.

Another build: `APP_TREE=/home/user/w/b122 APP_OUT=/home/user/w/out/b122` before the command. Four pages at once at the most.

| | |
|---|---|
| `lib.mjs` | `open(b, path, { reader, look, lang, w, h, letters, contrast, reduce, offline, day, slow })`: the app as his phone opens it, with a thumb (`a.tap`, `a.t.draw`, `a.back`). Letters grow as Android grows them: every computed size, the boxes stay |
| `r1/five.mjs <tag> <look> <lang> [ABCD]` | The first five minutes of a new reader, some sixty pictures. Four pages by itself |
| `r1/small.mjs` | The first steps and the bars at small sizes |
| `r2/` | One page and one button of the gate's own motion walk again, and every switch with a track loaded |
| `r3/walk.mjs`, `measure.mjs`, `sheets.mjs` | Every page in any look: its ground, its cards, its weak words, what hangs over; laid on sheets |
| `r4/heads.mjs`, `headsheets.mjs` | The top of every page that opens on a picture |
| `r4/days.mjs`, `week.mjs`, `places.mjs`, `sayings.mjs` | Today's last card by day; the first week's card by day, language and size, on Today and at the foot of a day's own page |
| `r0/` | Small looks at what the seven last mends changed |
| `r5/clock.mjs`, `turn2.mjs` | The hour on every screen, and Today turning by itself |
| `r6/` | The Bible and the rope, film by film: a chapter's states, a tapped word, the Fathers' sheet, a mended Bible that comes, each bead |
| `r7/` | The bars by a slow, a quick, a rolling and a held thumb; what is held; short pages |
| `r9/`, `r11/` | Addresses with a `#`, Export; what the app does with no network |
| `r12/glass.mjs`, `cast.mjs` | Frames lost on the glass, beside `scripts/slow-phone.mjs`, and the app filmed from outside |
| `r13/looks.mjs` | Every look's name in its tile, in all 21 languages |
| `r14/words.mjs`, `tour.mjs` | Every word of 52 pages for a reader, and the update's tour by thumb |
| `r15.sh`, `r15-read.py`, `r15.list` | His notes' tests, laid on the old code |
| The `.js` files in `r6`, `r7` and `r11` | Code for a hand: `./h.sh < s.js` once, which lays out what they share, then `./h.sh < r6/words.js` |
| `sheet.mjs <to.png> <cols> <width> files...` | Pictures on one sheet |

After `page.reload()` the app stands on Today again: go to the page once more. The cross of the opening lies over Today for two to
three seconds: wait 3.2 before a picture.
