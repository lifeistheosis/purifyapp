# The pictures of 2.1's letter and cards

Six screens of the 2.1 app and the release's own picture, for the release email (`lib/whatsNew/releaseEmail.ts`) and the story cards (`docs/brand/kit/cards/2.1/`). Taken on 2026-12-25 from an Android export of the branch at `db5f8db9`.

**Before January 1, take them again from the final build's export.** About 20 seconds, and it writes every file below in its place:

```
node docs/plans/v2.1/email-pictures/shots.mjs <export>
node docs/brand/kit/cards/release-set.mjs 2.1 <folder for the cards>
```

If a size changes, `releaseEmail.test.ts` says which line of `releaseEmail.ts` to correct.

| Picture | Screen | Why this one |
|---|---|---|
| `church` | Settings, The calendar, Your Church | The Churches by name, in the order of the alphabet, with none chosen: Purify takes no side |
| `invitation` | Find a parish, Come with me on Sunday, Share | The very file a friend receives. It carries Sunday, January 3. For the letter alone: its card left the set on 2026-12-26 |
| `rope` | Prayers, Prayer rope, twelve knots prayed | The knot in hand is lit. The cut stops above "Pray with", where Ambience wears a lock: the rope itself is free |
| `english` | Morning prayers, Modern chosen | O Heavenly King ("who are everywhere present"), where a reader sees the change at once. Not the Lord's Prayer, whose words people hold dearest. For the letter alone: the card shows a prayer's own words (`docs/brand/kit/cards/2.1/README.md`) |
| `saints` | Saints, New, from the Prophet Moses on | Icons held in Sinai, Russia and Istanbul. The Evangelists stand higher in the list, beside St James, whose icon's keeper is not on record: he stays out, since a work held in Greece or Italy may not be used (`lib/marketing/heritagePictures.ts`) |
| `calendar` | Calendar | January 2027 with its marks and what they mean |
| `banner`, `cover` | The mist church | 2.1's own picture, his yes of 2026-12-18 (`../banner-2.1/`), from the original |

`cuts.json` says which part of a screen goes where (no `card` there: no card shows that screen), `shots.json` records what was written. The reader in the pictures has no Plus and has taken the tour; the day is January 1, 2027.

**For his yes,** one picture each to pan along on a phone, drawn by `strips.mjs` from the thing itself: `letter.jpg` (the letter as a phone shows it) and `words.jpg` (the store texts, the posts and the notification, as they stand in `../drop.json`). His page's asks open them here at full size.
