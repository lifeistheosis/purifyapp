# Hand-over: Posts, 2026-12-25

Everything that is said on 2.1's day, January 1, 2027. **Nothing was sent, posted or put live, and no video was made.** The board and the poster (purify-ads) were not touched: their hand-over is `autoposter-shop.md`.

## Done

- **The words** (`1cab76e2`): every piece of the drop, in `docs/plans/v2.1/drop.json`. To read them: `docs/plans/v2.1/drop.md`. The six points and seven of the eleven smaller lines were seen on the 2.1 export, as a reader without Plus. The other four need a connection or a stopwatch, and stand on their records: how fast pages open (`docs/plans/v2.1/smooth.md`), what reaches the phone, the one-bar player and the store (`docs/plans/v2.1/since-2.0.md`). `node scripts/drop.mjs check` passes.
- **The release email** (`dafea4d8`): `lib/whatsNew/releaseEmail.ts`, the drop's six points word for word, each with its screen.
- **Seven story cards** (`34df7878`): stills in the approved look, made from one file of words. `docs/brand/kit/cards/2.1/README.md`.
- **Three asks on his page:** `words-2-1`, `email-2-1`, `cards-2-1`. A yes there approves the words and the look. It sends nothing.

## Open, in order

| By | What | Whose |
|---|---|---|
| Dec 28 | His three answers. A changed line goes into `drop.json`, then `node scripts/drop.mjs kit`; one of the six points changes in `releaseEmail.ts` too | The Overseer reads them, Posts changes the words |
| Dec 28 | The two prayers are in (`4f016252`), and the App Store text says so. 2.1's note and the red outlines do not yet name them, and `herald.mjs` does not notice: a new prayer adds too few words for it to find. Once the note has its line, the same line goes into `also` | Updates the note, then Posts |
| Dec 28 | When the two chants land: their line in the note, then in `also` and the App Store text, and "new chant" comes out of `never` | Posts |
| Dec 29 | From the final build's export: the pictures again, then the cards, each looked at. The two commands: `docs/plans/v2.1/email-pictures/README.md` | Posts, or Updates |
| Dec 29 | The stores. Google Play alone: skip `discord-appstore`. Both: it stays | His answer |
| After the build | `node scripts/drop.mjs cards <folder>`: small copies in the admin. It writes app code, so not before | Posts |
| Jan 1 | He posts, in the order `node scripts/drop.mjs status` gives. The email goes at his yes, typed in the chat. The invitation's card by January 2: it carries Sunday, January 3 | Him |

## Told to the Overseer, for Updates

- **"2.1 is here" would reach the 1.9 apps three days early,** when the website takes 2.1 on December 29: `lib/whatsNew/boardLive.ts` does not ask whether the day has come. The message is dated December 18 in `data/changelog/board.json`.
- **St. Theophilus of Antioch** shows "Feast" with no day in the list of saints: `components/saints/SaintRow.tsx` prints the word though he has no feast day on record.
- **The invitation in Spanish and German** speaks formally beside the app's informal lines (`invite.body`).

## What misleads

- **The prayer rope does not keep its count** once a reader leaves the page. Never write that it keeps your place.
- **"Every prayer in modern English"** stands on a yes still to come: the modern words of the two new prayers are a draft he answers in Theology's chat. After a no, the line changes in the points, the email, a card, both stores, Community and the letter.
- **The drafts of `lib/drop/compose.ts`** say a point's name twice when its short line is its name. Read each draft. To be fixed after the build.
- **St. James is in no picture:** who holds his icon is not on record, and it may be Greece.
- **The store pictures** (`docs/plans/v1.9/store/`) still show the old Calendar and Discover. New ones are a job of their own, at his word.
