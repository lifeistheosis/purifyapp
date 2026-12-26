# The leaderboard: the apps of our niche, in the admin

His word, 2026-12-24: "create an actual live leaderboard of every listing, both
Android and on iOS, and a more global, that ranks the apps in my niche ...
incorporated with our admin panel ... This ranking system will be able to help
us grasp if we're moving efficiently and if we're moving at all, actually, and
also track our competitors." And: "get that system ready in the notes. So when
we do start making that, it makes it along the way."

**Planned, not built.** What exists is `look.mjs` beside this file: our place on
the App Store now, by one command. Notes 36 and 37 of `../../his-notes.md`.

## What the page shows

One page, Admin, Strategy, "Leaderboard", drawn for his yes before it is built:

1. **The board.** One row for each app: its place, and an arrow since yesterday,
   last week and last month. A switch: iPhone, Android, Google, all together.
2. **Our place** for each of ten words in each of ten countries.
3. **Each app:** its ratings, how fast they grow, the day it last updated.
4. **This week in plain words:** "Up 4 for orthodox in the US."

## Where each number comes from

| Source | What it gives | How often | Who | Allowed |
|---|---|---|---|---|
| Apple's search feed | Place, ratings, version, update day | Through the day, each search once a day | By itself | Yes, free, about 20 questions a minute (performance-partners.apple.com/search-api) |
| An app's public page on Google Play | Rating, reviews, the band of downloads | Once a day | By itself | play.google.com/robots.txt does not refuse it |
| Google Play's search | Place | Mondays | Him | Refused to bots (`/store/search`) |
| Google's web search | Our average place for each search | Mondays | Him, one picture of Search Console | It is our own report |
| Ours: installs, readers, Plus | Beside the places, to see what a move brings | Live | By itself | Ours |
| The two store consoles' own keys | Visits to the listing, installs by search | Later | By itself | Ours; keys are his to give |

## Monday, about five minutes (his yes: "That's fine", "We'll do it signed out")

1. The admin's card shows ten links, one for each word.
2. He opens each one himself, in a Chrome profile signed out of the account that
   publishes the app: nothing there can be held against that account, and the
   order is not shaped by his own use.
3. He sends a picture of each, and one of Search Console's searches. The chat
   reads them and gives him one line to paste into the card. No new key, no cost.

Later, the board's Chrome extension reads the order from the page he has open.
It never opens, clicks or scrolls there: Instagram suspected its automation in
December. And a trap: a second Chrome that pairs with the board retires the
first (purify-ads `ssm/extension/README.md`), so the reader is its own small
extension, or a way of working that never pairs.

## The words, the countries, the apps

- **Words:** orthodox, orthodox christian, orthodox bible, orthodox prayer,
  orthodox calendar, orthodox saints, orthodox fasting, orthodox chant, jesus
  prayer, church fathers. Where English is not spoken: "orthodox" and three
  words of the country's own language.
- **Countries:** the United States, the United Kingdom, Canada, Australia,
  Greece, Romania, Serbia, Bulgaria, Georgia, Cyprus.
- **Apps:** any app in the first fifty for two of the words whose name or text
  says it is Orthodox Christian. He can hide one or add one. Their names live in
  the database, never in this public repository.

All three lists are changed in the admin, not in the code.

## The score

First place is 100 points and the fifty-first is none, evenly between. An app's
score is the mean over the words and the countries, and a country counts by how
many of our readers live there. Ratings stand beside the score and are not mixed
into it, so a move can always be explained. "All together" is the mean of the
platforms that have numbers that week.

## What is kept (a migration: his yes to its SQL first)

One small row for each search a day, holding the apps in order: about 64 a day,
23,000 a year, because the database's disk is watched. The draft:

```sql
create table if not exists public.niche_looks (
  day date not null,
  source text not null check (source in ('apple', 'play', 'google')),
  country text not null,
  term text not null,
  apps text[] not null, -- the apps' ids in the store's own order, the first fifty
  primary key (day, source, country, term)
);
create table if not exists public.niche_apps (
  source text not null,
  app_id text not null,
  name text not null,
  ours boolean not null default false,
  hidden boolean not null default false,
  facts jsonb not null default '{}'::jsonb, -- ratings, average, version, by the day they changed
  primary key (source, app_id)
);
alter table public.niche_looks enable row level security;
alter table public.niche_apps enable row level security;
-- No policy: the service role alone reads and writes them.
```

## The order of building

1. **The recording** (small, safe): the tables, and three searches an hour from
   a job like `app/api/cron/hourly-goals`. History starts that day, and a day not
   recorded cannot be had later, so this goes first, along the way.
2. **The page**, from the drawing he said yes to.
3. **Monday's card** with its links and its line to paste.
4. **A word to his phone** (`notifyOwner`, `lib/admin/ownerAlert.ts`), one a day
   at most: a move of three places or more in a week, an app of the first ten
   updated, Monday's round.
5. **The extension's reader** (some risk: above).
6. **The consoles' keys.**

## What must hold

- No answer is never "not found": on the first day Apple dropped two of six quick
  questions. The last known place stays, and the page says from which day it is.
- The same day asked twice is one row.
- Ours is found by its id (`lib/appUpdate/release.ts`), never by its name.
- The drawing passes `checkMock`, and each thing stands once on the page.

## Our places so far, the App Store, ours alone

Taken by hand (`look.mjs`) until the recording is built: day zero is 24 December 2026.

| Search | 24 Dec | 25 Dec | 26 Dec |
|---|---|---|---|
| orthodox, Canada | 3 of 97 | 3 of 97 | 3 of 97 |
| orthodox saints, United States | 6 of 94 | 6 of 97 | 6 of 97 |
| orthodox, United Kingdom | 7 of 96 | 7 of 96 | 7 of 96 |
| orthodox christian, United States | 11 of 96 | 10 of 97 | 11 of 97 |
| orthodox, Georgia | 14 of 98 | 15 of 98 | 15 of 98 |
| orthodox, United States | 16 of 99 | 12 of 98 | 12 of 98 |
| orthodox bible, United States | 18 of 94 | 18 of 95 | 18 of 95 |
| orthodox, Romania | 19 of 95 | 25 of 95 | 25 of 95 |
| orthodox, Australia | 22 of 96 | 22 of 96 | 21 of 97 |
| orthodox, Serbia | 22 of 99 | 22 of 99 | 22 of 99 |
| orthodox, Greece | 27 of 95 | 28 of 95 | 28 of 95 |
| orthodox, Cyprus | 28 of 93 | 30 of 94 | 30 of 94 |
| orthodox, Bulgaria | 32 of 97 | 32 of 97 | 32 of 97 |
| orthodox prayer, United States | 36 of 95 | 47 of 95 | 47 of 95 |
| orthodox calendar, United Kingdom | 37 of 98 | 17 of 98 | 17 of 98 |
| orthodox calendar, United States | not in the 97 | not in the 97 | not in the 97 |

On 24 December, "orthodox" in all ten countries together: 15th. Google Play's page the same day:
5.0, 61 reviews, 1K+ downloads; its search waits for the first Monday.

**To try with the next App Store version, at his yes:** "calendar" in the
subtitle. It is among the listing's keywords already
(`docs/launch/STORE-LISTINGS.md`) and we are still not found for "orthodox
calendar" in the United States, though the app has a full one.
