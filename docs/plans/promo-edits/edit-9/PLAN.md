# Promo edit 9, the 2.1 trailer: the brief

Written by the Overseer on December 27, 2026, for Posts' chat. Nothing is made yet.

## His words (December 27, UTC)

- 18:51, with a sound and two of our own films: "make a v2.1 trailer/edit video based off our 2 reference style from our previous trailer edits"
- 19:45: "and the trailer edit?"

## What it is

One film, tall (1080 by 1920, 60 frames a second), as long as his sound: **18.4 seconds**. Version 1.9's one unbroken shot, with version 1.7's big words. An unpaid post on Purify's own accounts, for January 1.

**One version.** Stills first, his yes, then one render with the sound in it.

## The two references, both ours and public

**1. "v1.9 | Dropping Soon"** (https://www.tiktok.com/t/ZPFpsCNHH/, 18.8 s, tall, black ground). One shot, never cut:
- A holy picture with a study's title draws back and becomes the head of the app's own screen. The screen's parts arrive one after another.
- A soft round finger mark scrolls, swipes and taps.
- The camera dives into a saint's face, which becomes the next saint's ring, then the middle of the web of saints.
- At the end the phone turns in depth. Its back carries the cross, Purify, and three words.
- The screen has round corners and a hair line. No phone's hardware is shown.

**2. "v1.7 is here"** (https://www.tiktok.com/t/ZPFpGe3H6/, 67.7 s, wide, black ground):
- The cross, PURIFY and the number. Words rise one by one out of a mask.
- For each part: a tiny spaced label, one very large word in DM Sans, one line under it, and a phone tilted in depth with corner brackets.
- It ends on the number and "update now".

## His sound

About 96 beats a minute, a beat every 0.624 s. Bars begin at **0.19, 2.69, 5.19, 7.68, 10.18, 12.67, 15.17, 17.67**. It is quiet for the first half second and fullest from 5.5 to 8.5. The file and where it lies are told in the chat, never here.

## An order to begin from

Better it where the picture asks for it. The words are the note's (`docs/plans/v2.1/drop.json`).

| Bar | On the screen | Word |
|---|---|---|
| 0.19 | Black. The cross, Purify and 2.1 together, then the camera goes through into Today's own picture | |
| 2.69 | Today, whole: the greeting, the saint, the new bar at the foot. The finger mark scrolls once | |
| 5.19 | Settings: a Church is chosen, and the day's readings change with it | **Your Church** |
| 7.68 | The Calendar, day to day by a swipe | **Every day** |
| 10.18 | A prayer, its old word giving way to the new | **Modern English** |
| 12.67 | A knot of the rope, then into a new saint's face, ring to ring | **Thirty saints** |
| 15.17 | The phone turns in depth. On its back: the cross, Purify 2.1 | |
| 17.67 | Held to the end | Update now |

## What binds it

- `.claude/rules/posts.md` and `.claude/rules/design.md`, both whole. Most easily forgotten here: no bounce, no ghost trail, no glow and no pool of light, DM Sans alone, the number never alone and never larger than the name it stands with.
- **Real screens only**, from the app's own export with 2.1's new look and its new bar. Until Updates' commit with the bar is on the branch, lay `docs/plans/v2.1/suggestions/notes/65-bottom-bar/held.patch` on your own copy, and never commit it.
- **No picture on the heritage list, in any screen**, and none of the 27 more in `docs/plans/saints/heritage-list/README.md`. Look at every screen before it is used.
- **It says only what the note says.** `drop.json` has a `never` list. The rope seen up close is Plus, so it is not shown. Come with me on Sunday stays out (he called it no major highlight).
- No date in the film. The day goes in the caption.
- No paid tool, no other maker's work, no variants.
- The sound, the references' files and their frames stay out of the public repository.
- `lib/marketing/__tests__/noBounce.test.ts` and `promoLooks.test.ts` read this folder: both pass before each push.

## How

1. The base that fits: `docs/plans/v1.9/video/ad/` (`take.mjs`, `cut.mjs`, `compose.mjs`): the app's real screens, built by their own pieces, on a slab moving in depth, frame by frame. The two October films have no maker in the repository.
2. **Stills: one sheet**, one frame for each bar above, drawn by the film's own code so that the render cannot differ, with a short reason for each. `checkMock` passes. To him through the Overseer.
3. At his yes: one render, looked at frame by frame at each bar, the sound laid in at the exact frame (the edit before this one stood a twentieth of a second early at first).
4. The film to him with its caption. The master and its files go to `purify-ads`, as `edit-8/RECORD.md` tells it. `RECORD.md` here says what was made.

Then the same chat takes December 29's list from the same export: `docs/handoffs/posts.md`, "Open, in order".
