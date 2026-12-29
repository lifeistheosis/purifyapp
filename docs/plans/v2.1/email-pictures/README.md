# The pictures of 2.1's letter and cards

Five screens of the 2.1 app and the release's own picture, for the release email (`lib/whatsNew/releaseEmail.ts`) and the story cards (`docs/brand/kit/cards/2.1/`). Taken on December 29, 2026 from the Android export of the final pair's commit, `af89e2bbc`, and each looked at.

**The letter's file and its pictures are the website's, so they wait in `letter.patch`** (below). The cards' pictures are on the branch.

To take them again, about 20 seconds. It writes every file in its place, so while the branch takes no website file, in a tree of its own:

```
node docs/plans/v2.1/email-pictures/shots.mjs <export>
node docs/brand/kit/cards/release-set.mjs 2.1 <folder for the cards>
```

If a size changes, `releaseEmail.test.ts` says which line of `releaseEmail.ts` to correct.

| Picture | Screen | Why this one |
|---|---|---|
| `church` | Settings, The calendar, Your Church | The Churches by name, in the order of the alphabet, with none chosen: Purify takes no side |
| `rope` | Prayers, Prayer rope, twelve knots prayed | The knot in hand is lit. The cut stops above "Pray with", where Ambience wears a lock: the rope itself is free |
| `english` | Morning prayers with Modern chosen, on the prayer's own screen | O Heavenly King ("who are everywhere present"), where a reader sees the change at once. Begin opens that screen since December 28, and the page behind it shows no words. Not the Lord's Prayer, whose words people hold dearest. For the letter alone: the card shows a prayer's own words (`docs/brand/kit/cards/2.1/README.md`) |
| `saints` | Saints, New, from the Prophet Moses on | Icons held in Sinai, Russia and Istanbul. The Evangelists stand higher in the list, beside St James, whose icon's keeper is not on record: he stays out, since a work held in Greece or Italy may not be used (`lib/marketing/heritagePictures.ts`) |
| `calendar` | Calendar, on February 12 | February 2027 with its marks and what they mean. In January four days stand whose fast waits for his priest's word: 2, 3, 5 and 6 |
| `banner`, `cover` | The mist church | 2.1's own picture, his yes of 2026-12-18 (`../banner-2.1/`), from the original |

**Refused by the maker, and nothing written:** a cut that shows a picture on either heritage list, an empty one, or one of those four days.

`cuts.json` says which part of a screen goes where (no `card` there: no card shows that screen), `shots.json` records what was written. The reader in the pictures has no Plus and has taken the tour; the day is January 1, 2027, but for the Calendar.

**The invitation** ("Come with me on Sunday") left the letter on December 29, as its card had left the set. Named alone, `shots.mjs <export> <folder> invitation` still takes it whole into that folder, for the card that can go out before a Sunday.

## `letter.patch`

```
git apply --index docs/plans/v2.1/email-pictures/letter.patch && node scripts/drop.mjs check
```

It holds what must change together, or a test refuses it:

- **The letter:** the invitation is no longer one of its points. A last point without a picture, "Also new", says the note's two lines of December 29 and the invitation, a short sentence each.
- **Four pictures taken again**, their sizes and what they say. `email-invitation.jpg` leaves the website; the card's cut of it is kept in `docs/brand/kit/cards/2.1/kept/`.
- **The bell's message of January 1** (`data/changelog/board.json`), which had the invitation in its third line, and the drop's points and that piece (`../drop.json`, `../drop.md`).

It goes on **before** the one word of that message is changed (`../december-29.md`, step 5), which stands beside its lines. Over `main` it needs the drop's two papers from the branch first (`84dbcd17f`).

**Proved on December 29, on the branch with the patch on it:** 2,994 tests of the letter, the drop, the note, the release, the kit and the screens' words pass, 0 type errors, lint 0 errors. It lays clean over the branch and, with the two papers, over the live website's code. **Not checked:** the letter in a real mail program, and nothing was sent.

## For his yes

One picture each to pan along on a phone, drawn by `strips.mjs` from the thing itself, in a tree that has the patch: `letter.jpg` (the letter as a phone shows it) and `words.jpg` (the store texts, the posts and the notification, as they stand in `../drop.json`). His page's asks open them here at full size.
