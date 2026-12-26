# Hand-over: Suggestions, 2026-12-26

His notes that belong to the whole app, drawn for his yes. Four of the seven are drawn and wait on his page; three wait for the next chat. No app code is on the branch: each drawing is a `held.patch` beside its pictures, in `docs/plans/v2.1/suggestions/notes/`.

## Done

| Note | Folder | On his page (`asks/`) | Commits |
|---|---|---|---|
| 15, the front page | `15-front-page/` | `front-phone`, `front-computer`, `front-year` | 75994a16 |
| 26, a new reader's first steps | `26-first-steps/` | `first-steps` | 75994a16 |
| 31, the profile on a computer and a phone | `31-profile-computer/` | `profile-computer`, `profile-phone` | b43e511e |
| 49, Pray Together | `49-pray-together/` | `pray-board`, `pray-one`, `pray-computer` | 8d649bbf |

Each folder's `README.md` says why each choice was made, what was checked, what was not, and what the build needs.

## Open, and whose

- **His yes on the nine asks.** The Overseer reads the answers and sends each yes to its section. Nothing is built before 2.1's final build is cut on December 29. Pray Together is 2.4's.
- **Faults found on the live site while drawing**, told to the Overseer: in Arabic and Urdu a handle reads "name@" and an English status has its full stop at the wrong end (`components/community/profile/ProfileCard.tsx`); on Security, "Try again" is 20 pixels high; "Back to chooser" on the computer's profile leads nowhere (the drawing of 31 takes it out).
- **The first week loses a reader's second pick**, found while drawing 26. Its mend and test wait as `26-first-steps/second-pick.patch` (3920e2e2), with Updates.
- **One of two gives way at the build:** note 26 sets its prayer in the serif, note 49 in DM Sans.

## Next, in this order

1. **54, the ten pieces of the profile.** Read and decided, nothing drawn yet. Begin at `54-profile-pieces/README.md`, "The next step, exactly". To settle with him first: the card's name and status are in Lora, his own pick, while designs are asked for in DM Sans.
2. **21, two or three looks each of the player and of Today's first screen**, in `21-looks/`. The player: Play at the exact middle, and the bar always names what plays (`docs/plans/v2.1/player-revamp/`). Today: "I don't like the black box square design" (`docs/plans/v2.1/fifty-13/`); it is one family with the new front page, so his answer on 15 comes first. Note 53's question goes to him with the player's looks: is English a choice of its own in the words switch, or only beside the words?
3. **32, "My saint is not here"**, in `32-saint-not-here/`: one phone screen. Today the chooser says only "No saint by that name." The reader writes the name, only the reader sees it, Purify claims nothing by it, and it never shows another saint's face.

**Community tags, by post:** b4a0520e-2887-475f-8162-64c2b98c209d and 7f4f1372-2c8e-4182-87e2-08ecb631f70b are both about a saint who is not here, so they go with 32 (and with Saint Additions, if the saint can be added). 339ca22f-c5e3-49e6-86b7-76e5ed6f2497 asks for a book, so it belongs to the library. None is recorded as done.

## What misleads

- **Calm and dark.** He called 2.1's news too bright, and on December 26 a highlight made with shadows "low quality" (his answer on `asks/news-marks`). Keep both out of the player's and Today's looks.
- **Look at every width yourself.** Pray Together passed `checkMock` on a phone while its board on a computer, which nobody had opened, had names lying on the icon.
- The Light palette is called `parchment` in the code. A wrong name shows the dark one and says nothing.
- `git stash` is one list for every worktree of the repository. Save a drawing as a patch.
- His page: an ask's two pictures are the same size, and `db_write` needs `ifVersion` for what exists. Other chats write in `board/log` too, so read it just before.

## Where things are

`notes/README.md` says how a drawing is made. The scripts beside it: `reader.mjs` (a made-up signed-in reader, and the account's stand-in server), `shoot.mjs` (pictures), `strip.mjs` (several phones side by side), `check.mjs` (`checkMock` on the seven palettes). The earlier rounds of suggestions, twelve of them, with his no and its reason in each round's file: `docs/plans/v2.1/suggestions/`.
