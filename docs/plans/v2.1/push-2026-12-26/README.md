# The small website push of December 26

**Where it stands: LIVE since 05:06 UTC on December 26,** at Ven's typed "put it live" (04:55 UTC, in the Overseer's chat). Three parts, one commit, `7d9bcae92`, over `c7999b53c`, pushed at 04:57 UTC. What was seen on purifyapp.net itself: "Seen live", below. The way back is `c7999b53c`. Checked before the push, on that very commit: the build, typecheck, lint, 18,195 unit tests (the one that fails, `androidOptimization.test.ts`, fails on `main` too), the push guard and `apps-compat.mjs`. It is the checked `f966a58a3` with one Urdu line put right ("One word more", below). The reload in place of "We hit a wall" was the fourth and is **left out**: both checkers say no to it (below). The website alone: nothing of it reaches the phone apps of today, which carry their own list of the days.

**Why now:** this Sunday, December 27, has its saints. In Sydney Sunday begins at 13:00 UTC on December 26, in New York at 05:00 UTC on December 27.

## What is in it, on `main` at `c7999b53c`, in this order

| # | What a reader or he sees | The patch | Built by |
|---|---|---|---|
| 1 | The seven names at the top of the admin's Traffic no longer run into each other on a phone | `../traffic-phone/tab-names.patch` | Admin |
| 2 | David the King, Joseph the Betrothed and James the Brother of the Lord, on the Sunday after the Nativity. With it: the January heading's year for an Old calendar reader, the fast-free days' wrong date, and the Saints page's week, a day late east of Greenwich | `../../his-notes/30-for-main.patch` | Theology |
| 3 | The Bible's English stands in the right order when Purify is in Arabic or Urdu | `../arabic-bible/for-main.patch`. How to look at it: that folder's README | Commentaries |

**Left out, December 26, 03:00 UTC:** a reader whose page asks for a part of the site that is gone gets the page again, not "We hit a wall" (`../reader-errors/wall-for-main.patch`, Updates). Its four files are its own, so the other three stand without it. It is mended for 2.1.

## What the checker proves

Written for the four together; what is said of the reload no longer counts here.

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

## The mend, and why the reload is left out

`c61cebdff` held the four, with the reload mended for both points above. The first checker walked it again: both hold (no signal, in Chromium, Firefox and Safari's engine; storage refused or full, 56 of 56 runs). Then the second checker found what the mend still misses, and it is worse:

1. **The page is lost when the phone shows a signal and the website does not answer:** Wi-Fi with no internet behind it, a weak signal, or the site down for a moment. The reload swaps the chapter for the browser's own error page. Today's site shows the wall, and "Try again" gives the chapter back. The mend asks only `navigator.onLine`, which is true on any network.
2. **In Community, half-written words can go without a word said:** a reply, a post begun and closed, the profile's own fields, when "Share as a picture" is tapped and its part does not come. After an update of the website, and on a weak signal from the first day. Today they go too, but the wall tells them so.

**What 2.1 needs, with Updates:** ask the website first, and load the page again only if it answers; and words a reader wrote are kept, or the page stays. The 2.1 branch has both faults on the website. To see them, stop the server under an open page: the browser's own offline switch does not show it.

**The cost of leaving it out:** a window that is open when 2.1's website goes up meets the wall once more, as at every push today, and "Try again" brings the page back.

## The second check: the built website, by touch

By another fresh checker, 2026-12-26, on `7acf542e4` beside `c7999b53c`, both built. The three parts are the same in `f966a58a3`.

| Part | Verdict | What it rests on |
|---|---|---|
| The calendar | Yes | The three stand on December 27 alone; the Epistle, the Gospel, the fast and the other saints as on today's site in 480 views; the long heading whole in all 21 languages; Sydney, Athens, New York and Honolulu right in 180 openings |
| The Saints page's coming week | Yes | Right in nine time zones. Today's site is a day late everywhere east of Greenwich |
| The Bible in Arabic and Urdu | Yes | Measured from the words' own boxes in 540 views: none at fault, 132 on today's site. In English eight chapters are the same to the pixel |
| "We hit a wall", with a signal | **No, on two points** | Above. Left out |
| The admin's Traffic | Yes, but for one point | Every name whole and answering a tap at 360, 390, 412 and 768. On a computer all 43 views of the admin are the same |
| What was not touched | Yes | The same to the pixel on an ordinary day, in English and Arabic, on a phone and a computer. No page error |

**What goes live with it, small, and mended in 2.1 (Updates):**

1. **On a phone, Traffic opens with its lit name out of sight** when he comes to Screens or In use by the search, a link or a reload. Only he meets it.
2. In Arabic and Urdu a chapter is 3 px wider than a phone's screen. The page clips it, so nobody sees it.

**For him to know:** in the day's own list St. Stephen stands second on the 27th, under the three; on Today and in the month he leads.

**Not checked by it:** Safari, Firefox, a real phone, the apps, purifyapp.net itself, the shop's front (its switch is not in a build made here), and anything that needs a real account.

**There before, found on the way:** the line on the last days of the Nativity Fast says "Dec 20 to 24" to an Old calendar reader too (Theology); on a computer a dotted word opened from a verse's window opens its card behind the window, and a hold on a verse's last word, beside a red number, opens the next verse (Commentaries, with the reader). After one failed tap the same tap meets the wall each time, even with the signal back, until the reader loads the page by hand; and with cookies refused and a part gone for good, every tap loads the page again (both end with 2.1's reload, once it is right).

## The last look, on `f966a58a3`

By the same checker, 2026-12-26, 03:03 to 03:20 UTC, on the built website beside today's. **May it go live: yes.**

| Line | Answer | What it rests on |
|---|---|---|
| Only the reload is out | Yes | Against the first checked commit four files differ, and those four are `main`'s own |
| "We hit a wall" is as on today's site | Yes | The website not answering, a weak signal, and five doors whose part was gone: the wall, the same to the pixel on both, and "Try again" gives the page back |
| The day it goes up | Yes | 27 pages open on today's code, then this build in its place: links, a chapter and the front page load once and whole. Five taps show the wall once, as after any update today |
| The three parts | Yes | The calendar on December 26, 27 and 28 and on January 10 (Old), the Saints page's week in Sydney and New York (24 of 24), John 1 and Psalm 22 in 36 views, Traffic's seven names |
| What was not touched | Yes | The same to the pixel as today's site, but for John 1 in Arabic, which is the mend |

**Not checked:** Safari, Firefox, a real phone, the shop's front, a real account, and purifyapp.net itself.

## One word more, on `7d9bcae92`

2026-12-26, 04:12 UTC. Theology found that the Twelve Days' line in Urdu said "تجلی", the word this app uses for the Transfiguration. It says so on today's site, and `f966a58a3` rewrote the line and kept the word. It now says "ظہورِ خداوندی", Theophany, as the app's other six lines about the feast do, in `30-for-main.patch` and on the 2.1 branch. Nothing else differs between the two commits.

**By a checker, 04:31 UTC, on the one line: fit to replace the checked commit, yes.** One word in one file; the line's marks and spelling are sound; every other Urdu and Arabic line of the update is right. In Urdu at large "تجلی" can mean either feast, so the old word was unclear more than false. **For a native reader:** "شام تک" is "until the evening", which some may take for the evening of January 6 and not its eve. No Orthodox source in Urdu was found.

On the built website: the line reads right on December 27 (New) and January 7 (Old), and the four pictures of the calendar and of John 1 are the same, byte for byte, as those of the checked build.

**If the machine that holds the commit is gone:** put the three patches on `c7999b53c` in the order of the table. Done again from nothing, they make the same tree, `5b4e2ba8a46d622c14d1dd1463e66e5ddd37e36c` (`git write-tree`), and then every check here stands. Taken back into the 2.1 branch, it merges cleanly and adds only the seven names of Traffic and their test.

## Seen live, on purifyapp.net, 05:07 UTC

- The site names `7d9bcae92` as its version, nine minutes after the push.
- **December 27, New calendar:** David the King, Joseph the Betrothed and James the Brother of the Lord stand first, then St. Stephen. **January 10, Old:** the three first, and "January 10, 2027 / December 28, 2026". December 26 is as it was.
- **John 1 in Arabic and in Urdu:** the English stands left to right. The Twelve Days' line in Urdu, Arabic and English names Theophany.
- The five pictures are the checked build's own, pixel for pixel, but for the ring round today, which moved on a day, and a mark one pixel wide at the very top of John 1.
- 17 addresses answer, the front page, the shop and three that the apps call among them. No page error.

**Not looked at live:** Traffic's seven names (his sign-in), Safari, a real phone.

The way back is the commit before it, `c7999b53c`. On the 2.1 branch the update is merged (`df7f84fb5`); it added only Traffic's names there.
