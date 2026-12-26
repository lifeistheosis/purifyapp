# Hand-over: Suggestions, 2026-12-26, late

His notes that belong to the whole app, drawn for his yes. Four of the seven are drawn: three have his yes, and the front page waits for his letter. Three wait for the next chat. No app code is on the branch: each drawing is a `held.patch` beside its pictures, in `docs/plans/v2.1/suggestions/notes/`.

## Done

| Note | Folder | Where it stands |
|---|---|---|
| 15, the front page | `15-front-page/` | Four designs of the same day, A to D, on a computer and a phone. On his page: `front-computer`, `front-phone`, a letter each. My picks: B on a computer, C on a phone. `front-year` waits until he has chosen |
| 26, a new reader's first steps | `26-first-steps/` | Yes. Its light is out, patch and pictures made again |
| 31, the profile on a computer and a phone | `31-profile-computer/` | Yes to both |
| 49, Pray Together | `49-pray-together/` | Yes to all three. The pools behind the icons are out, patch and pictures made again on the branch's newest |

Each folder's `README.md` says why each choice was made, what was checked, what was not, and what the build needs. 26 is applied after 15.

## Open, and whose

- **His two letters for the front page.** The Overseer reads them. Only the chosen design is built, after 2.1's final build is cut on December 29. Then the year is drawn for that design: note 15's README, "The year in each", has the days counted and what mends them.
- **Lights that still stand in the app itself**, for the Overseer to place, since his word is now a rule: behind the Verse of the Day (`.verse-light`, `.verse-cross-lit` in `app/globals.css`), behind the phone on today's front page (it goes with the new one), round the Plus button in the top bar, and the horizon in the first steps and the app's opening, which is his own pick of October 28.
- **The first week loses a reader's second pick.** Its mend and test wait as `26-first-steps/second-pick.patch` (3920e2e2), with Updates.
- **"Back to chooser" on the computer's profile leads nowhere.** The drawing of 31 takes it out.
- **One of two gives way at the build:** note 26 sets its prayer in the serif, note 49 in DM Sans.

## Next, in this order

1. **54, the ten pieces of the profile.** Read and decided, nothing drawn yet. Begin at `54-profile-pieces/README.md`, "The next step, exactly". To settle with him first: the card's name and status are in Lora, his own pick, while designs are asked for in DM Sans.
2. **21, two or three looks each of the player and of Today's first screen**, in `21-looks/`. The player: Play at the exact middle, and the bar always names what plays (`docs/plans/v2.1/player-revamp/`). Today: "I don't like the black box square design" (`docs/plans/v2.1/fifty-13/`); it is one family with the new front page, so his letters on 15 come first, and if he picks C the front page shows whatever Today becomes. Note 53's question goes to him with the player's looks: is English a choice of its own in the words switch, or only beside the words?
3. **32, "My saint is not here"**, in `32-saint-not-here/`: drawn, and **his yes on December 26**. Built after the 29th; its one new column wants his typed yes in the Overseer's chat first. What it was drawn for: Today the chooser says only "No saint by that name." The reader writes the name, only the reader sees it, Purify claims nothing by it, and it never shows another saint's face.

**Community tags, by post:** b4a0520e-2887-475f-8162-64c2b98c209d and 7f4f1372-2c8e-4182-87e2-08ecb631f70b are both about a saint who is not here, so they go with 32 (and with Saint Additions, if the saint can be added). 339ca22f-c5e3-49e6-86b7-76e5ed6f2497 asks for a book, so it belongs to the library. None is recorded as done.

## What misleads

- **Nothing glows, and nothing darkens to point.** He turned a glow down three times in one night. The app's own parts still bring theirs along: look at each picture for it, large.
- **It speaks to someone who is not Orthodox too**, and is no less Orthodox for it. A saint's name and "No fast" alone say nothing to a stranger.
- **Look at every width, and at other days.** A design right on one day was wrong on another: with no icon of the saint, D said "The Church remembers Glory to Jesus Christ". Pray Together once passed `checkMock` while names lay on the icon on a computer.
- **The site's root is 17 px**, so Tailwind's spaces are not multiples of 4. `15-front-page/ruler.mjs` measures them.
- **A patch grows old.** Pray Together's stopped applying within a day. Try `git apply --check` on the branch's newest before saving and before building.
- **A check run through `| tail` reports tail's own success.** Read the check's own last line.
- The Light palette is called `parchment` in the code. A wrong name shows the dark one and says nothing.
- `git stash` is one list for every worktree of the repository. Save a drawing as a patch.
- His page: `db_write` needs `ifVersion` for what exists, and other chats write in `board/log` too, so read it just before. An ask can carry five buttons: A, B, C, D and Maybe were tried at 360, 390 and 1280.

## Where things are

`notes/README.md` says how a drawing is made. The scripts beside it: `reader.mjs` (a made-up signed-in reader, and the account's stand-in server), `shoot.mjs` (pictures), `strip.mjs` (several phones side by side), `check.mjs` (`checkMock` on the seven palettes). In `15-front-page/`: `sheet.mjs` (several designs in one picture, each with its letter), `ruler.mjs` (every space against one scale), `whole.mjs` (a whole page), `phone-screen.mjs` (the app's own Today for a drawn phone). The earlier rounds of suggestions, twelve of them, with his no and its reason in each round's file: `docs/plans/v2.1/suggestions/`.
