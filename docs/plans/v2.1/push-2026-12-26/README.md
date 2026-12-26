# The small website push of December 26

**Where it stands:** being put together. It goes live only at Ven's typed "put it live" in the Overseer's chat. The website alone: nothing of it reaches the phone apps of today, which carry their own list of the days.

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

## After his yes

One commit on `main` with the four in it, pushed once with `PURIFY_ALLOW_MAIN=1` before that command alone. Then, on purifyapp.net itself: the calendar on December 27, a chapter in Arabic, and the site's version. The way back is the commit before it, `c7999b53c`.
