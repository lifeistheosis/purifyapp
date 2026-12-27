# The leaderboard, drawn

**His yes to the drawing: 04:43 UTC on December 26, 2026, on his page.** The SQL of its two tables still waits for his typed yes in the Overseer's chat. His word, 2026-12-24: "create an actual live leaderboard of every listing, both Android and on iOS, and a more global, that ranks the apps in my niche ... incorporated with our admin panel ... This ranking system will be able to help us grasp if we're moving efficiently and if we're moving at all, actually, and also track our competitors." Note 36 of `../../his-notes.md`.

**Nothing is built.** The drawing is a patch in this folder, and the SQL of its two tables stands beside it. Both land at his yes, after 2.1's final build is cut on December 29.

**What it answers, in a line:** where Purify stands among the Orthodox apps, whether it moved, and who moved round it.

[`strip.jpg`](strip.jpg) is what he sees on his page: four screens, and the SQL. [`board.jpg`](board.jpg) is the phone as it opens, [`whole.jpg`](whole.jpg) the page from top to foot, [`computer.jpg`](computer.jpg) a computer with an app open. Every app and figure in them is made up, and each says so. No real app but ours is named in this folder: the repository is public.

## The choices

| What | Why | What it does for him |
|---|---|---|
| **A page of Strategy,** on his own side of the panel | "incorporated with our admin panel". It stands in the frame he said yes to with Traffic | For him alone, not for staff. On a phone: More, Owner, Strategy, Leaderboard. A saved link opens it at once (`/admin#tab=owner-leaderboard`) |
| **It opens on four apps:** the one that leads, ours, and the one on each side of ours | Eighty-four rows would be eight screens of a phone. The others are one tap away, on two lines | The whole answer fits one screen of a phone |
| **Ours stands open, with its month** | "if we're moving at all" | It is answered before he touches anything |
| **One measure: the average place** | The first plan gave points from 0 to 100. They make the same order, and nobody can check a point. 8.9 says ninth, more or less, in every search | Any move can be explained, down to the search it came from |
| **iPhone, Android, Together** | "both Android and on iOS, and a more global" | Together is the mean of the two stores, with each app counted once |
| **Google's web search has no board** | Google shows us our own place there and nobody else's | Ours stands under each word, once a Monday was done |
| **The move over a week first,** a day or a month by choice | A place shakes from one day to the next. Android has no day: it is read on Mondays | A bad morning does not look like a fall |
| **An app opens to its line beside ours,** then the two side by side, then the three searches where it is furthest ahead | "track our competitors" | It names the word and the country to work on, by where our readers are |
| **This week, in five lines at most** | What moved for us, who updated, who is new, in plain words: "Up 4 for orthodox" | The news without reading the board |
| **Our places by word or by country,** the best five, the rest folded | Each thing once, and the newest few first (the calm rules) | "not found yet" is counted on the fold, so it is never hidden |
| **No icons of the apps** | The feed's terms let Apple's pictures be used only to promote what is in its store | Nothing for Apple to object to |
| **Up and down are words,** ours in full ink | No colours, medals or arrows in the panel's black and white | Read at once, and by anyone |
| **Taking an app off** is last, quiet, asks once and can be undone | It changes the board for good | A slip costs nothing |
| **No halo** | "No spotlight, no glow" (`.claude/rules/design.md`) | The lit icon of the bar at the foot loses its own too, on every admin page on a phone |
| **One scale of sizes and spaces** | "ensure the ui is optimized in terms in sizing and spacing" (2026-12-26, on the shop) | Below |

**The scale.** A row is 14.5 px over 12.5, a heading 14 over 12, a row inside an opened one 13.5 over 12. The page's spaces are 2, 8, 12, 24 and 44 px, and no other.

The bar at the foot holds More alone, as it does today on all of his own pages. Not changed here.

## How a place is worked out

- Each search is read to its fiftieth app. An app that is not there counts as fifty-first.
- A country's place is the mean of its searches. The whole is the mean of the countries, each counting by how many of our readers live there. Those shares are worked out once and kept, so the board never moves because our readers did.
- On the board: ours; any app that stands in the first fifty for two of the words and says in its name or its text that it is Orthodox; and any he adds. Not those he takes off.
- Every move is counted back from the last day that was read, never from an empty one.
- Ratings stand beside a place and are never mixed into it.

## Where each number comes from

| Source | What it gives | How often | Who | Allowed |
|---|---|---|---|---|
| Apple's search feed | Places, ratings, stars, version, update day, by country | Each search once a day | By itself | Yes, free, about 20 questions a minute, "subject to change" (performance-partners.apple.com/search-api) |
| An app's own page on Google Play | Stars, reviews, the band of downloads | Once a day | By itself | play.google.com/robots.txt does not refuse it |
| Google Play's search | Places | Mondays | Him | Refused to bots (`/store/search`) |
| Google's web search | Our own average place | Mondays | Him, one picture of Search Console | It is our own report |

**Tried on December 25:**

- Asked for a hundred apps or for fifty, Apple gives a slightly different order: half the places the same, ten apart at most. Both stand as near to the store's own page: under two places apart on average in the first twelve, four at most. So it is always asked for a hundred, and the first fifty are kept.
- The order stood still for two hours, so once a day is enough.
- One question every 3.6 seconds was refused after a while (403). So one search is asked at each of the site's heartbeats, two when it is behind. At a beat every ten minutes all 64 are in before eleven in the morning, in New York.
- The App Store's own web search page is refused to bots (`Disallow: */search?*` in its robots.txt). It was opened once, in the same command that read that file, to compare the two orders. It is not to be opened by a program again, and nothing here rests on it.

## The words, the countries, the apps

- **Words, in English:** orthodox, orthodox christian, orthodox bible, orthodox prayer, orthodox calendar, orthodox saints, orthodox fasting, orthodox chant, jesus prayer, church fathers. In the United States, the United Kingdom, Canada and Australia.
- **Elsewhere:** "orthodox" and three words of the country's own language. The best three found for each, tried once on December 25:

| Country | The three words | Of the apps found, how many say they are Orthodox |
|---|---|---|
| Romania | calendar ortodox · acatiste · rugaciuni ortodoxe | 42 of 46 · 35 of 42 · 30 of 43 |
| Serbia | pravoslavni kalendar · molitvenik · crkveni kalendar | 23 of 28 · 19 of 37 · 16 of 46 |
| Bulgaria | православие · православен календар · молитви | 39 of 44 · 34 of 36 · 20 of 36 |
| Greece, Cyprus | ορθοδοξία · ορθόδοξη προσευχή · ορθόδοξο ημερολόγιο | 16 of 24 · 10 of 22 · 7 of 42 |
| Georgia | საეკლესიო კალენდარი · ლოცვები · ბიბლია | 11 of 28 · 8 of 32 · 3 of 50 |

**Purify is not in the first fifty for any of these fifteen.** The app speaks all five languages, and the store listing we keep is in English alone (`docs/launch/STORE-LISTINGS.md`). Worth a look by whoever next writes the listing.

- **Apps:** the rule takes about a hundred, some of them general Bibles that only mention the word, and it misses a few that never say it. He takes off or adds. Their names live in the database, never here.

All three lists are changed in the admin, not in the code.

## Monday, about five minutes

His yes, 2026-12-24: "That's fine", and "We'll do it signed out". From Monday to Thursday, until it is done, the round stands at the head of the page. Any other day it waits at the foot.

1. Ten links, one for each word. He opens each himself, in a Chrome signed out of the account that publishes the app, and takes a picture of it.
2. One picture of Search Console's searches of the last seven days.
3. He sends them to the chat. It reads them and answers with one line, which he pastes. The page says what it read before it saves.

The chat's line, for the chat that reads the pictures: `{"day":"2026-12-28","play":{"orthodox":["First app","Second app",null]},"google":{"orthodox":24.3}}`. The names in the store's order, `null` for one that cannot be read. The day is that Monday.

## The SQL, in plain words

[`recording.sql`](recording.sql), the whole of it. **His yes to it is typed in the Overseer's chat, and it runs only with a website push, at his "put it live".**

- It makes two new tables. It reads, changes and removes nothing that exists.
- `niche_apps`: a row for each app in each store: its name, whether it says it is Orthodox, its version, stars, update day and band of downloads, and his word on it (added, taken off).
- `niche_looks`: a row for each search, each day: the first fifty apps in the store's order, and how many ratings each had.
- What is kept is public facts from the stores. No reader, no account, no device.
- The server alone can read or write them.
- It can run twice. A year of it is 14 MB.
- The way back takes both tables out and leaves nothing: `drop table if exists public.niche_looks, public.niche_apps;`

The words, the countries and the shares are one row of `site_settings`, key `niche`, which exists. No SQL for them.

**Changed from the first plan's draft:** each list holds short numbers in place of the stores' long ids; the ratings are kept by the day; Google's place has its own column; and the server is let in by name. That last one matters to every new table: since October 30, 2026 Supabase can give a new table to nobody, our own server included, unless its SQL says so (supabase.com/changelog/45329). On our project it still gave the rights by itself on December 16.

## For whoever builds it

In this order, once the final build is cut:

1. **The recording,** first, since a day not recorded cannot be had later. `recording.sql` becomes a migration under that day's stamp. One search at each heartbeat (`lib/ops/maintenance.ts`, called by `app/api/cron/hourly-goals`), from midnight in New York, each written once a day. No answer writes nothing, so it can never read as "not found".
2. **The page:** Traffic's `chart-days.patch` and `draft.patch`, then this `draft.patch`. Its route: `GET /api/admin/leaderboard` answers `Leaderboard`, `POST` takes a `LeaderboardAct` and answers a refusal as `{error}` in plain words. For the owner alone (`getOwnerUser`). It needs 45 days of looks. Working it out takes about half a second and 158 KB, so the server keeps it until a new look arrives.
3. **Monday's round:** the names he pastes are matched to the apps of Google Play by name. One that is new gets a row without an id, so its own page is read only once he adds its link.

**Ours is found by its id** (`lib/appUpdate/release.ts`), never by its name.

**Left out of the drawing,** each for a day he asks:

- Our installs, readers and Plus beside the places, to see what a move brings.
- A word to his phone (`notifyOwner`, `lib/admin/ownerAlert.ts`), one a day at most: a move of three places in a week, or a Monday.
- A small extension that reads the order from the page he has open, and never opens, clicks or scrolls by itself. Some risk: a second Chrome that pairs with the posts board retires the first (purify-ads, `ssm/extension/README.md`).
- The two consoles' own keys, for visits to the listing and installs by search. They are his to give.

## Size and risk

Medium, for the website alone: 12 files, 5 of them new, then a route, a small job and two tables. **The risk:** Apple's feed is free and may change or stop. Then the page says from which day its places are, and keeps them. And the feed is near to what a phone shows, not the same: a few places apart.

## How it was checked

- `checkMock` with pixels, on all five palettes and in Arabic's direction: 40 looks at 360, 390, 412, 768, 1032 and 1440, every rule.
- Every control tapped with a finger in a browser, each judged by what it did (`walk.mjs`).
- The SQL on a Postgres of its own, twice, with 40 checks, a year of rows, and both kinds of Supabase rights (`prove.sh`).
- The arithmetic by 24 tests (`lib/admin/__tests__/leaderboard.test.ts` in the patch), among them a search that does not answer, a first day, and one app in both stores.
- Types and lint, with the drawing on. The admin's own tests.
- **Not checked:** his own phone, Safari on an iPhone, real apps on the page, the website's build, and the round of a real Monday.

`checkMock`'s list for the eye: the page is the real admin, with its own parts, letter (Inter) and icons, and only this page is new. The admin is on the website alone, so it is not in the app's export. The words are plain, English only as the admin is. No Scripture and no Father is quoted, and Plus is not promised.

## Our places so far, the App Store, ours alone

Taken by hand (`look.mjs`) until the recording is built: day zero is 24 December 2026.

| Search | 24 Dec | 25 Dec | 26 Dec | 27 Dec |
|---|---|---|---|---|
| orthodox, Canada | 3 of 97 | 3 of 97 | 3 of 97 | 3 of 97 |
| orthodox saints, United States | 6 of 94 | 6 of 97 | 6 of 97 | 5 of 97 |
| orthodox, United Kingdom | 7 of 96 | 7 of 96 | 7 of 96 | 7 of 97 |
| orthodox christian, United States | 11 of 96 | 10 of 97 | 11 of 97 | 11 of 96 |
| orthodox, Georgia | 14 of 98 | 15 of 98 | 15 of 98 | 16 of 98 |
| orthodox, United States | 16 of 99 | 12 of 98 | 12 of 98 | 11 of 99 |
| orthodox bible, United States | 18 of 94 | 18 of 95 | 18 of 95 | 16 of 94 |
| orthodox, Romania | 19 of 95 | 25 of 95 | 25 of 95 | 19 of 95 |
| orthodox, Australia | 22 of 96 | 22 of 96 | 21 of 97 | 19 of 97 |
| orthodox, Serbia | 22 of 99 | 22 of 99 | 22 of 99 | 25 of 99 |
| orthodox, Greece | 27 of 95 | 28 of 95 | 28 of 95 | 41 of 94 |
| orthodox, Cyprus | 28 of 93 | 30 of 94 | 30 of 94 | 42 of 95 |
| orthodox, Bulgaria | 32 of 97 | 32 of 97 | 32 of 97 | 34 of 97 |
| orthodox prayer, United States | 36 of 95 | 47 of 95 | 47 of 95 | 33 of 95 |
| orthodox calendar, United Kingdom | 37 of 98 | 17 of 98 | 17 of 98 | not in the 98 |
| orthodox calendar, United States | not in the 97 | not in the 97 | not in the 97 | 64 of 97 |

On 27 December (03:46 to 03:50 UTC) two moved the other way from each other: "orthodox calendar" finds us in the United
States for the first time, and no longer in the United Kingdom.

On 24 December, "orthodox" in all ten countries together: 15th. Google Play's page the same day:
5.0, 61 reviews, 1K+ downloads; its search waits for the first Monday.

**To try with the next App Store version, at his yes:** "calendar" in the
subtitle. It is among the listing's keywords already
(`docs/launch/STORE-LISTINGS.md`) and we are still not found for "orthodox
calendar" in the United States, though the app has a full one.

## The files

| File | What it is |
|---|---|
| `draft.patch` | The drawing. It goes on top of Traffic's two (`../traffic-phone/`) |
| `recording.sql`, `prove.sh` | The two tables, and what proves them |
| `sample.mjs` | The made-up searches the page is drawn on. Nothing in it was ever read from a store |
| `draw.mjs`, `walk.mjs` | The first takes the pictures and runs every check, the second taps every control. Their first lines say how |
| `look.mjs` | Our own places now, by one command |
