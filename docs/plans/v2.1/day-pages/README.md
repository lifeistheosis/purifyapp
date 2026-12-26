# 44. A page for each day of the year

**His yes: 04:43 UTC on December 26, on his page.** Drawn the same night. The change is `held.patch`, cut on `fc5dd29e6`; none of it is on the branch as app code. Built after 2.1's final build is cut on December 29.

The idea is of 2026-12-24 (`docs/plans/his-notes.md`, 44): "January 7", with its saints, feast, fast and readings, from what we have already. His word on all his notes: "draw the rest now, and build after December 29."

![Four screens of the page](strip.jpg)

| Picture | What it shows |
|---|---|
| `january-7.png` | January 7 as it opens for someone who comes from a search: Christmas, by the Old Calendar |
| `january-7-new.png` | The same page, "New calendar" tapped |
| `january-7-below.png` | The rest of that day |
| `march-4.png` | A day with little |

## What it is

One address for each day of the year, for good: `purifyapp.net/calendar/january-7`. It is on the website alone.

Today Google can open no day of ours. A day there is the calendar itself at a longer address, the same page again and again, and it was closed to Google on December 24 for that reason.

The page is made of the calendar's own parts: its top bar, its date line, its two calendars, its fast and its rows. Two things are new: the day's first name, larger, with its icon and who it is; and a row that opens on its words, for the Gospel and, where nothing else is told, for a saint.

## Each choice, and why

- **The date first, its year in grey.** The fast, the readings and the feasts counted from Pascha change each year, so the page says which year it tells. It shows the year nearest to today and moves on by itself.
- **"Thursday in the Orthodox Church".** One quiet line, so someone who knows nothing sees at once what this is.
- **The two calendars in one switch, each with its own date.** January 7 is December 25 by the Old Calendar. That is the answer to what most people ask about Orthodox Christmas, and it stands on the first screen.
- **It opens on the calendar that keeps a great feast that day,** for someone who has chosen none. It matters on nine days: January 7 and 19, February 15, April 7, August 19 and 28, September 21 and 27, December 4. A reader who chose a calendar always meets their own.
- **"Christmas" beside "Major feast".** The word everyone knows stands by the Church's own name, which stays whole. Only two feasts carry one: Christmas and Easter.
- **The icon, the name, and who it is,** then the life one tap away. A stranger learns who St. John is before meeting a list of names.
- **Each person once.** On his Synaxis St. John is not listed again under his own icon.
- **Fasting, with the calendar's own mark and words.** A heading of its own, so "No fast" never reads as a line about the saint above it.
- **The Gospel opens on its first full sentence,** about thirty words. On a feast of the Lord it says what the day is, in Scripture's words and none of ours. The rest is one tap away, so the page stays short on a phone.
- **"Before and after".** The two days beside it, by name. A visitor reads on, and Google walks from day to day the same way.
- **One scale:** 28, 22, 17, 14 and 13, all DM Sans, and one space between the parts.

## What it does for the search engines

- **366 pages, each with its own address and title.** January 7 would read in Google: "January 7, 2027: Orthodox Christmas, by the Old Calendar". A plain day: "March 9, 2027 in the Orthodox calendar". Both calendars' words are in each page, so either finds it.
- **No thin page is offered.** 314 of the 366 tell a feast or a saint's life themselves, on one calendar or the other. Those go into the sitemap. The other 52 hold names, the fast and the readings: open to a reader who walks from day to day, closed to Google until a saint of theirs is added. The number moves by one or two each year with Pascha.
- **The saints lead to them.** At the build, the feast day on each saint's page becomes a link to that day.

The 52 days, so that a saint can be chosen for them: March 4, 14 to 17, 19, 20, 22, 23 and 27 to 30; April 2, 5, 9 to 11, 13, 15, 16, 18, 20, 22, 24, 26 and 28; May 3, 5, 19, 26 and 30; June 5, 12, 16, 18, 23, 25 and 26; July 1, 4, 6, 9, 10 and 23; September 30; October 2, 10, 13, 15, 20 and 29. One saint opens two days, his own and the one thirteen days on.

## What stands on a day that has little

March 4. St. Gerasimus of the Jordan has no page of ours. The day still says who he was ("tamer of the lion, † 475"), that there is no fast, what is read, and how the Gospel begins. No day is empty: every day has a name and a Gospel on both calendars.

Where the day's first name has no page and another saint of that day has one, that saint's row tells his short life. So on February 17, under St. Theodore the Recruit, the page tells St. Marcian.

## The risk

- **Google may keep only some of the 314.** Many weak pages at once would make it trust the whole site less, which is why the 52 stay out. Four weeks after, Search Console says which it keeps. A day it refuses gets more of its own, or leaves the list.
- **Our fasts stand before strangers.** So his priest's answers to the nine come first (`docs/plans/v2.1/theophany-fast/`).
- **The apps are not touched.** They catch no link to a day and carry none of these pages.

## For the build, after his yes

Middle in size, not hard, low in risk.

1. **Eight great feasts need an icon of their own, with its rights.** Five show none today: Theophany, the Meeting, Palm Sunday, the Ascension, the Exaltation of the Cross. Three show her own icon in its place: the Annunciation, the Nativity and the Entrance of the Theotokos. The other five have theirs in the patch. The Nativity's is the Royal Collection's panel (RCIN 403381, public domain, `docs/licensing/SHOP_MEDIA.md`), its photograph lightened. The shop's old Theophany picture is the mosaic of the Arian Baptistery at Ravenna: it stays out. Their folder, `public/icons/feasts/`, goes on the list of what the apps leave out (`scripts/native-build.mjs`); today the one new icon, 92 KB, travels in them unused.
2. **Thirty other feasts lead a day with no icon and no life,** Peter and Paul, Elijah and Demetrius among them. They stand on their name, their Gospel and the day's other saints. Where the saint of a feast has a page under another name, the list `WHOSE` in the patch joins the two.
3. **Six new lines in the other twenty languages:** "{weekday} in the Orthodox Church", "Christmas", "Easter", "Also on this day", "Before and after", "The saints return every year. The fast and the readings are those of {year}."
4. The link from each saint's feast day. Then the sitemap, sent in Search Console.

To see it: `git apply docs/plans/v2.1/day-pages/held.patch` in a separate copy of the branch, then `/calendar/january-7`. `pictures.mjs` takes the four stills.

## By eye (checkMock's list, answered)

- **From the app's own parts:** yes. The bar, the two calendars, the fast, the rows, the writers' pictures and the foot note are the calendar's own components. New: the day's title, its first name, and a row that opens on its words.
- **Icons:** back, search, about, menu, the arrow and the cross, all the app's own. Plus is named nowhere.
- **Sample words:** none. The names, the notes and the short lives are the app's own; Scripture is the app's King James, by its reference.
- **Existing words first:** six new lines, named above. Every other word is one the app has.

## Checked, 2026-12-26

On the finished website, built with the patch in: all 366 pages answer, each with its own title, its year and its own address; 314 are offered, and the same 314 tell a feast or a life; a made-up day (`/calendar/february-30`) answers "not found". The page was used: the other calendar tapped and kept, the next day opened, and back. `checkMock` with pixels passes on the seven palettes for January 7, February 17 and March 4 on a phone and January 7 on a computer. Every tap target is at least 44 tall, the rows and the two calendars 60 and more. The Android app's pages, built with the patch in, hold none of the 366. Types and lint clean; the tests of the calendar, the addresses and the outlines pass. By eye: the four pictures, ten other days, 360, 390, 412, 768 and 1280 wide, and January 7 in Light and in Arabic (the new words are still English there).

**Not checked:** a real phone; the iOS pages, which leave out the same folders by the same list; what Google makes of it, which only time shows. **One test fails until the build,** as it should: `lib/i18n/__tests__/catalogs.test.ts` waits for the six lines in the other languages.

