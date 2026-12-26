# The small website push of December 26

**Where it stands:** the first check is done (the code, the days, the apps), below. Two faults of the reload go back to Updates; then it is built and checked again. It goes live only at Ven's typed "put it live" in the Overseer's chat. The website alone: nothing of it reaches the phone apps of today, which carry their own list of the days.

**Why before 2.1:** this Sunday, December 27, has its saints; and the 2.1 push changes every part of the site, so the mend for "We hit a wall" has to be there before it. In Sydney Sunday begins at 13:00 UTC on December 26, in New York at 05:00 UTC on December 27.

## What is in it, on `main` at `c7999b53c`, in this order

| # | What a reader or he sees | The patch | Built by |
|---|---|---|---|
| 1 | The seven names at the top of the admin's Traffic no longer run into each other on a phone | `../traffic-phone/tab-names.patch` | Admin |
| 2 | David the King, Joseph the Betrothed and James the Brother of the Lord, on the Sunday after the Nativity. With it: the January heading's year for an Old calendar reader, the fast-free days' wrong date, and the Saints page's week, a day late east of Greenwich | `../../his-notes/30-for-main.patch` | Theology |
| 3 | A reader whose page asks for a part of the site that is gone gets the page again, not "We hit a wall" | `../reader-errors/wall-for-main.patch`. How to walk it: that folder's README | Updates |
| 4 | The Bible's English stands in the right order when Purify is in Arabic or Urdu | `../arabic-bible/for-main.patch`. How to look at it: that folder's README | Commentaries |

## What the checker proves, on the four together

Each line gets a yes, a no, or "not checked" with the reason. It mends nothing.

1. **They are what they say.** The four apply to `c7999b53c` in this order, and change nothing that the four records do not name.
2. **The code:** typecheck, the unit tests, lint, and the website's build. A test that fails is run on `c7999b53c` alone too, to know whose it is.
3. **The apps in readers' hands:** `node scripts/apps-compat.mjs`, and each changed route it lists is read against the builds' own code (`data/release/live-apps.json`).
4. **On the built website, by touch, at 360, 390 and 1280 wide:**
   - The calendar on December 25, 26, 27 and 28, 2026, New calendar: the three stand on the 27th alone, St. Stephen still leads it, and the Epistle and Gospel are as before. On January 10, 2027 by the Old calendar the three lead, and the heading has both years. December 26, 2033 (New) and January 8, 2029 (Old).
   - The names of the three against the Churches' own pages named in Theology's record.
   - The Saints page's week, with the machine's clock in Athens, New York and Sydney.
   - Bible chapters with Purify in Arabic, in Urdu and in English, with an English Bible and an Arabic one: the words of a verse stand in order across the end of a line, and the Arabic Bible still reads from the right. A psalm, a chapter with notes, and verses picked out and shared.
   - A tap on a part that is gone loads the page again; the same part gone again within a minute shows the wall, and nothing loads without end.
   - The admin's Traffic, its seven names, on made-up numbers. His sign-in is not used.
5. **What was not touched still works:** Today, the Bible, Prayers, Saints, a history page and the shop's front open, in English and in Arabic, with nothing red in the console that `c7999b53c` does not have.

## The first check: the code, the days, the apps

By a fresh checker, 2026-12-26, on the four together (`7acf542e4`, on the Overseer's machine), beside `c7999b53c`.

| Part | Verdict | What it rests on |
|---|---|---|
| The four are what they say | Yes | The tree they make is the commit's own, and all 63 changed files belong to a record. No old test was loosened |
| The days | Yes | 8,036 days from 2026 to 2036, both calendars and 8 church orders, on the two commits side by side: names change on the 22 promised days alone. Feasts, readings, the count to Pascha, the kind of fast and the quiz do not. The three, their wording and their day agree with oca.org and azbyka.ru. All 21 languages are right |
| The code | Yes | Typecheck, lint and both builds. 18,201 unit tests pass; the one that fails (`androidOptimization.test.ts`) fails on `c7999b53c` too |
| The apps in readers' hands | Yes, but for one day | Nothing they stream or call is lost or changed. No migration, no new email, notification or timed job, nothing private |
| The reload in place of "We hit a wall" | **No, on two points** | With a signal: once, then the wall, and never round and round, on 103 pages, with two tabs open, and after the server changed under an open page |

**The two that go back:**

1. **With no signal the page is lost.** A tap on a part not fetched yet loads the page again, and the browser's own "no internet" page takes its place. `reloadMends` in `lib/errors/staleReload.ts` never asks whether there is a signal. The 2.1 branch has it too.
2. **With storage refused or full, on a slow phone, "once" can be up to five,** one for each tap. The clock is read twice, and a millisecond between the two readings allows another load. Better than today, when it never ends.

**Accepted as it is:** on January 10, 2027, by the Old calendar, the Community's thread of the day names the three, while the calendar inside the 2.0 app still names the 20,000 Martyrs of Nicomedia. Nothing breaks, and 2.1's apps have the three.

**There before, and still there:** a page already open when this goes live still shows the wall, since its error screen is the old one: the mend works from the next push on. And if the code of the 2.0 tour is gone, a returning reader's front page on a computer becomes "This page couldn't load": 2.1 mends it.

**Not checked by it:** Safari, Firefox, a real phone, the two apps running, pages behind a sign-in, the shop, and purifyapp.net itself.

## After his yes

One commit on `main` with the four in it, pushed once with `PURIFY_ALLOW_MAIN=1` before that command alone. Then, on purifyapp.net itself: the calendar on December 27, a chapter in Arabic, and the site's version. The way back is the commit before it, `c7999b53c`.
