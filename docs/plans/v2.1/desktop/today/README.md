# Today's first screen, look A, "The hour"

Edgar's pick of December 27, 2026 (07:24 UTC): "A, the hour". Built on his go-ahead typed in the builder's chat: "Go on building Today". The drawing: `../../suggestions/notes/21-looks/`. Built, beside the drawing: `sheet-computer.jpg` (the website) and `sheet-phone.jpg` (the apps' Today).

**State, December 27, 2026: built and walked by its builder. It waits for a fresh checker. Nothing of it is live or on the branch as code.**

| File | What it is |
|---|---|
| `today.patch` | the change, over round 2 as it stands |
| `round.json` | its place: a round of its own, over `../round-2.json` |
| `pictures.mjs` | cuts Today's pictures from the repository's own files |

## Where the build differs from the drawing

- **A morning's monk on a phone in Arabic is not turned**, as in the drawing. On a computer he is.
- **The light behind the verse** shows under the readings. The drawing hid it for its stills; it leaves with another job (`../old-pages.md`).
- **A saint's face in the apps** is the picture the apps carry, by the house's own rule (`saintPicture`), so St John Chrysostom has another icon there than on the website.
- **A name day** adds "Name day today" to the day's line, as it stood on the page before.

## How it works

- **The hour.** Morning begins at four, since the prayers' own list ends its night there (`timeOfDayAt`, `lib/prayers/suggest.ts`). `lib/prayers/ruleForHour.ts` is the one place and `useHour` the one clock: the greeting, the picture, the prayer behind Begin and "Now" turn together, also while the page stands open. The phones' own widgets keep 17:00 alone until a native version.
- **The first paint, on the website.** A small script beside the screen's markup reads the device's clock, calendar, Church, fast, own rule, marks and session, and fills the marked places before anything is painted (`lib/today/firstPaint.ts`). React then writes the same words. The page carries only the days it can be on earth while it is opened (`daysAround`).
- **The first paint, in the apps.** No script: they draw Today on the device alone, under the launch slate (`NativeOnly`). The first frame is right already.
- **The site's bar** stands aside on a phone's Today from the first byte (`AppNav.tsx`): painted before the page's own bar, it moved the page by 73 points.
- **"The Church today"** (`said`) keeps only what the first screen has not said: the saint's own words, the reason of the fast and what it keeps from, "Read all", "Listen", the readings for the day's saints. The fast is named once.
- **The apps have two pages.** The new screen is on their Today tab. Their own `/prayers/today`, opened from Prayers, keeps what it has.

## What left the first screen, and where it is now

| It was | Now |
|---|---|
| "Read all", "Listen", the readings for the day's saints, the reason of the fast | "The Church today", further down; on the website's phone page too, which never had it |
| The Nativity star's card ("Day 30 of 40") | its path is a row in "The Church today" |
| The saint's title, on a day without words of his own | his page, one tap on his name |
| "Hymns of the feast", a link of its own | the feast's page, one tap on its name, then its Hymns |
| Fourteen days of prayer under Begin, on the website's phone page | the streak's card on the same page has the week; the days before it are no longer on Today |
| The new reader's psalm, and the learning reader's line | gone with the dark box |

The files taken out last stood at round 2: `GreetingHeader.tsx`, `TodayGreeting.tsx`, `NativityFastCard.tsx`, `NativityStarCard.tsx`, `lib/reading/nativityStar.ts`, `lib/today/hourVerse.server.ts`, and the computer's band in `TodayHourRule.tsx`. The branch holds them as they are until 2.1's final commit is named.

## Measured

| | Before | Built |
|---|---|---|
| Today moves as it opens, on a phone | 51 points, every time | none, on a slow line too |
| A first visit on a phone, all it loads | 2,056 KB | 2,092 KB |
| of it Today's own picture | none | 21 KB in the morning, 17 KB in the evening |

"Before" is the live website and not round 2, which adds things of its own. The feasts' icons are 170 to 317 KB, on their days alone; the apps carry them, about 750 KB in all.

- **When it comes, on a slow phone line (4G at 1.6 Mbit/s):** the words with the page's first paint, the picture 0.7 to 0.8 seconds after it. On a fast line both at once.
- **Walked on the website's own build:** 49 pages, at 360, 390, 768, 1024, 1440 and 1920, in English, Arabic, German and Urdu, in the seven palettes: morning, evening, the night, a fast day, Pascha, the Nativity on the Old Calendar, a feast without its icon, a saint without one, "Prayed today", a name day, a new reader's week, signed in and out, less motion. Each was read before the page woke and after: the same words, prayer and picture. After the last two small mends (a range of verses kept whole, the readings level) 29 of them were walked again on the final build; the palettes, less motion and the weights above are from the build before it.
- **Walked in the apps' export:** 15 pages, the first frame against the settled page: the same, nothing moves. Larger letters at 1.3 and 1.5, in five languages at 360 and 390: nothing over another, cut or off the page.
- **Pressed:** every control of the first screen on four days, on a phone and a computer.
- **A screen reader** hears the day, its fast, the greeting, then Begin.
- **`checkMock` with its pixels:** 26 pages, the morning, Lent, the Nativity and Pascha: nothing found.
- **Tests:** `lib/today/__tests__/firstPaint.test.ts` runs the script against the screen's own words: every hour, and 380 days for one Church of each order and calendar.

- **On this very patch** (the copy's tree `2cf41a41`): types, lint, the whole unit suite (19,562 passed), the website's build and the Android export.

## Mended after its checker's first look, December 27, 2026

1. **Whose name day.** The answer kept for the day is held by the account's id, and the script, the page and the name day card each say it to that reader alone: not to a guest after a sign-out, nor to the next reader. It was held by the name before, which two readers can share.
2. **The hour or the day turning while the page wakes.** The script writes the moment it spoke for on the screen (`data-at`). If it is another when React wakes, the screen is drawn anew before the paint. Otherwise nothing is drawn twice.

3. **A page kept for a reader without a signal**, opened on a day its table does not hold: the script says `none` as its moment, so the screen is drawn anew. It said the great feast's name and the greeting together before.

The new tests are red on the old code. `checks/turn.mjs` holds the page's code back, turns the clock (17:00 and midnight, at 390 and 1440) and compares the page with one opened after the turn: the same, and never blank between. It also opens a page kept from January 4 on January 6 and 12. All of it was run on round 3 with this patch as it stands (tree `8d71efc5`): types, lint, the whole unit suite (19,669 passed), the website's build and the browser's proof. The Android export, and the app's Today on 12 pages, were run one mend earlier (tree `6f429bfd`); the third mend is in the website's script, which the apps do not carry. The patch is cut over round 3 and also goes on round 2 plainly.

## `greeting.patch`, laid after `today.patch`

The greeting alone, named by two checkers and asked for by the Overseer. It is in `../round-3.json`.

- **The lines.** Only a feast's name has its lines evened. In a greeting it left "Good" alone before a short name.
- **The name.** A first word that ends in a full stop takes the next one with it ("Fr. John", "о. Иоанн"), and the last loses its full stop, so the greeting never ends in two. One rule, `lib/today/firstName.ts`, for the page and the script; its test is red on the old rule. The name goes to the next line whole, and is parted only where it has no room there.
- **A great feast's day** has no name, and its empty place is not drawn: it kept a blank line under the feast's name (its checker's finding).
- **Run** on tree `518fd744` with it (tree `d687d531`): types, lint, the whole unit suite (19,678 passed), the website's build, `checks/turn.mjs`, and `checks/greet.mjs` (six names, English and Arabic, at 320, 390, 1280 and 1440; the height of a feast's title at five widths, guest and reader; before the page wakes and after). Not the apps' export.
- **For the version after:** the apps' "Today's prayer" keeps its own old rule for the name (`components/prayers/TodayHourRule.tsx`), so a priest is "Fr.." there still.

## Known, and not mended here

**To mend with the version after 2.1, before Pascha, May 2, 2027** (its checker's finding, only on a great feast that has an icon; not yet looked at by the builder):

- The Dormition's icon loses Christ's face at the top edge from 768 wide, and on a turned phone; Pascha loses it on a turned phone. The checker's thought: `FEAST_PICTURES`, `dormition`, a focus near `50% 4%`. A guard to add: the chief figure's head stays inside the box at 768, 1024 and 1440 for each of the four.
- Between 640 and 1023, and on a turned phone, the bar's white words have too little ground on a bright icon (the Dormition 1.2 to 1, Pentecost 1.7 to 1). The soft shade that stands from 1024 would do it.
- A unit test for React's half of the turning hour (`onTurned` in `components/today/FirstScreen.tsx`): only `checks/turn.mjs` holds it now.


- **On the first opening of a reader's own name day** the page moves once, by a line (22 points): the website is asked for their patron then. The day's later openings stand still.
- **A reader whose Church and calendar match no Church's** (Finland's order with the Old Calendar set by hand) sees the saint and the readings as the page wakes, in a held place.
- **A screen reader's name for a reading** runs the book into its chapter ("Hebrews7:26"), as wherever the house's `Reference` stands.
- The verse of the day, below the first screen, still changes its words as the page wakes on a tablet and a computer; the account's corner of the bar grows by its bell. Both are older.
- `scripts/export-walk.mjs`, section 39, wants a sharper Pentecost on the Third Hour's page: the file is 595 wide. Not of this job.
- **Theophany says "Fast day" when it falls on a Wednesday or a Friday**, as on January 6, 2027. The calendar has no rule for the day itself (`lib/calendar/orthodox.ts`), and the live website says it too. Doctrine: for Edgar and the clergy check.

## How it lies beside the others

Over round 2 it goes on clean. Over the front page's patch and Orthodox History's it goes on by three ways without a clash; run `node scripts/overseer/round.mjs <round file> --recut` once the order is settled. Shared files: `app/globals.css`, `lib/i18n/__tests__/serverLocale.test.ts`, `serverWords.test.ts`, and with the theology job `scripts/export-walk.mjs`.

## The two pictures, larger

They are 1024 wide, and on a sharp screen they are drawn over about twice that. Nothing here enlarges them. Wanted, of the very same pictures:

| Now | Wanted |
|---|---|
| `docs/brand/art/mist/picked/onboarding-quiet.jpg`, 1024 by 765 | 2048 by 1530 |
| `docs/brand/art/mist/picked/empty-offline.jpg`, 1024 by 1024 | 2048 by 2048 |

For Edgar's Gemini, with the old picture: "Give me this exact picture again at twice the size, WIDTH by HEIGHT pixels, sharper, with nothing added, moved or changed."

When they come: `node docs/plans/v2.1/desktop/today/pictures.mjs <the copy>/public/today <morning> <evening>`, then raise each file's version (v2) there and in `lib/today/firstScreen.ts`.

## To run it again

`node scripts/overseer/round.mjs docs/plans/v2.1/desktop/today/round.json --at <folder>`. In a fresh copy first `git fetch --deepen=600 origin ccr-07896cf2-bo0afd`: the clone does not hold the round's base. The website: build with `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199` beside `node docs/plans/v2.1/suggestions/notes/reader.mjs 3199`. The export wants a shop: `node docs/plans/v2.1/desktop/shop-front/stand-in.mjs 3198`.

`checks/` holds the scripts and pages of these walks, as they were run: they name the copy's own folder (`/home/user/today-round`) and the builder's scratch folder, so set both first. `walk.mjs` reads the website asleep and awake, `app.mjs` the apps' first frame, `large.mjs` larger letters, `shift.mjs` what moves, `press.mjs` every control, `mock.mjs` the house check. The server's clock follows a file (`clock.cjs`): give it the day the browser is told.
