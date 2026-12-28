# The Herald, as a process

How an update tells readers what is new in it. The name is his (2026-12-24: "Call it the Herald system"), and so is the
rule this page keeps: "ensure the harold system is objective and systemized so it's not just random try and figure it
out process" (2026-12-25).

**One command says whether an update is ready:** `node scripts/herald.mjs`. Every line of it is a yes or a no.

## The four rules

1. **Found, not remembered.** What is new is what the last store build did not have, found by comparing the two: a page
   that was not there, a family of words that was not there or grew by three, and each saint, story, work, chant and
   prayer. Nobody lists it from memory. Each thing found is told, or is left out for one of five reasons, written down:
   `few` (only a few readers have it), `days` (it stands for some days alone), `off` (switched off in this version),
   `part` (part of how an update is told), `site` (only the website has it, and the note is the app's). "It is small" is
   not a reason.
2. **One list.** The version's note is the only thing written. The outlines, the numbers, the tour, the posts, the
   stores' texts and the letter's points are all made from it, so no two places can disagree.
3. **One form.** Four parts, told apart by a fact and not by taste:

   | Part | What stands there | At most |
   |---|---|---|
   | **New** | It did not exist in the last store build, and a tap opens it | 6 |
   | **In the library** | One more of what the library already holds; up to three of a section by name, more by their number | 9 |
   | **Better** | It existed, and changed for the reader. A page drawn again is here, and a page that gained something | 10 |
   | **Fixed** | It was wrong, and is right | 8 |

   The library's nine are what his minimum asks for by name (two chants, two stories, two prayers), beside the saints,
   the works and a study. The order is fixed too: the first new thing is the one the update is named for, the rest as the tabs stand (Bible,
   Discover, Prayers, You), and the library as Discover's sections stand. Past ten better things, the ones a reader
   meets without looking for them stay, and the rest go to the long note.
4. **One day, and it opens by itself.** At midnight in New York on the version's day, the notes, the marks, the bell, its
   picture, the front page's line and the tour open together, everywhere. Until then readers are told of the version
   before it. So the website may take the version any day before, in silence, a store may approve it early, and on the
   day nobody presses anything.

## Where each thing is told

| | Notes | Red outline, and the word New | Number on its door | Tour | Bell | Posts, stores, letter |
|---|---|---|---|---|---|---|
| **New** | a row that opens it | yes | when a door leads to it | a stop, five at most | the version's card, once | a point each |
| **In the library** | a row | yes | yes, a prayer's on its shut chapter | no | the same card | one point, counted |
| **Better** | a line | no | no | no | no | where there is room |
| **Fixed** | a line | no | no | no | no | no |

The outline is one thin red line round the whole row or card, and New stands quietly with it: first on the thing's small line,
or in the small fact's place where there is one line alone. Never a badge over the name. A new kind of list wears them by
`NewGlow`, and `NewFirst` or `NewUntilOpened` (`components/library/NewMarks.tsx`).

A mark goes for good once it is seen, on every device of the account ("one time, one done",
`docs/plans/v2.1/herald.md`). The next update starts afresh.

## The steps, for every update

| When | What | How |
|---|---|---|
| As soon as there is a day | Set it, once | `node scripts/herald.mjs day 2027-01-01` |
| As the work goes in | See what is new | `node scripts/herald.mjs find` writes each new thing into `data/changelog/checklists/<version>.json`, with a blank |
| | Write its line in the note, or its reason | `docs/plans/v<version>/patch-note-<version>.json`, then `node scripts/release.mjs note <version>` |
| | Mark what the tour outlines on each new page, or its door (`DOORS` in `lib/whatsNew/tour.ts`) | `data-tour="<the row's address>"`; a test names one that is missing |
| Any time | Ask what is left | `node scripts/herald.mjs` |
| **Four days before** | The note has his yes, and his minimum is met | 10 saints, 2 chants, 2 history stories, 2 prayers |
| | The posts, the stores' texts and the letter's points | `node scripts/drop.mjs draft`, then read and tuned |
| **Three days before** | The final build: the pre-build gate, his walk on a phone, both stores | `docs/RELEASE.md`, `docs/PHONE-WALK.md` |
| | The website, at his "put it live", if it has not gone | It stays silent until the day |
| **The day** | It opens by itself. The posts go out | Admin, Releases |
| The day a store serves it | The letter, and that store's post | Admin, Releases |
| Three days after, a week after | The follow-up, the first week's numbers | `docs/DROP.md` |

**Hand the build over early and hold it.** Google Play (Publishing overview, managed publishing) and the App Store (a
release date on the version) both keep an approved build until the day. A review can take a few hours or a week, and
longer around a holiday, so three days is the least and not the aim.

**On the website, and not in the version.** The website goes on after a version's last build is cut, so a saint can be on
it that no app of that version has. Its address goes into `data/release/ahead.json` in the same commit. The marks, the
note's numbers and the admin's counter leave it out, and the next version finds it new by itself. A test refuses it until
it is there.

## Walked on the app itself

`node scripts/herald-walk.mjs`, on the native export of every build that goes to him or to a store: one phone that had the
version before, the evening before the day (nothing), the day (the tour, each stop outlined, every number, the notes), and
the next open (told once); and the tour's bar whole on the screen at the phone's larger letters, in every language. What to
expect is read from the version's own list, so the walk is the same for every update.

## What refuses an update

`node scripts/herald.mjs` answers NO, and `node scripts/release.mjs check` with it, while anything is found and not
placed, a row stands under New with nothing new behind it, something that joined the library is not in the note, the note
breaks its form or its order, the outlines are not this version's, his minimum is short, the day is not one day, or his
yes is not recorded. The rules are
`lib/whatsNew/herald.ts` and the finding is `scripts/lib/herald-found.mjs`; `lib/whatsNew/__tests__/herald.test.ts` and
`tourRows.test.ts` hold both on every push, each refusal proved.

## What it cannot see

A thing that got better or was fixed without a new page or new words (a faster page, a sharper picture) is not found by
comparing. Those come from the version's record, `docs/plans/v<version>/since-<last>.md`, one line as each is finished.
