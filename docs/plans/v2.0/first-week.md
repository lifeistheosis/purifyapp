# 2.0's first week, beside 1.9's

His word (2026-12-08): "now that the drop's done, we could track the first week's numbers compared to the last release, right? Version 1.8, 1.9."

Read with `node scripts/owner-report.mjs --json` (the owner digest's `daily`: readers, new accounts and page views a day, UTC days). Page views are not compared: they fell from about 14,000 a day to about 5,000 between 21 and 22 November without a fall in readers, which is a change in how they are counted, not in reading.

## The days counted from

- **2.0:** Google Play served build 111 from 7 December; the App Store served 2.0 from 8 December (07:51 UTC); the announcements went out on 8 December (the release email, Discord, the trailer on TikTok; `docs/plans/v2.0/drop.json`).
- **1.9:** Android build 101 was cut on 17 November and the App Store served 1.9 from 21 November (`data/release/live-apps.json`). Its announcement day is not recorded, so its week is counted from 17 November.
- **1.8:** the note went up on 27 October. That is older than the 28 days the owner digest keeps, so 1.8 needs the digest to keep 90 days (a small website change) or the week's SQL run once in Supabase (`lib/drop/numbers.ts`).

## Day by day (read 2026-12-08, 21:51 UTC)

| Day | 1.9 (from 17 Nov) readers | 2.0 (from 7 Dec) readers |
|---|---|---|
| 1 | 792 | 753 |
| 2 | 709 | (8 Dec, still running) |
| 3 | 667 |  |
| 4 | 704 |  |
| 5 | 681 |  |
| 6 | 772 |  |
| 7 | 703 |  |
| **Week** | **5,028** |  |

New accounts a day went to him in the chat. They came out of this file on 2026-12-26: the repository is public.

Day 1 of 2.0 was the day before the announcements, so the week's test is the days from 8 December. The day-7 SQL in the kit (`numbers`, Releases, step 6) reads the same week from the database on or after 15 December, with each figure beside the week before.
