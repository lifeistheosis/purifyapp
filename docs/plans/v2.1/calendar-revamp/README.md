# The Calendar redrawn in the new design (drawn for his yes)

His word, 2026-12-12, with three pictures of the computer's calendar (its feast card, The Word for December 11,
and its foot): "calendar section revamp and match our new design". Before it, 2026-12-11 (the design batch,
item 7): "the actual fonts, I want these fonts revamped. And I want the overall design revamped"; on the readings,
"I want it to also include the image"; and on the foot, "there's really no point adding Greek if the user is not
in Greek, and also the font. I don't like the font".

**Shipped** at his yes, 2026-12-12: "yes to both, push it to the web" (the second yes: Mark, Luke and James as saints,
below). `held.patch` is the change as it was applied, with the whole unit suite and the native export run on it; the
push to main is recorded in `docs/NOW.md`.

## What the page showed, and where (each thing once, his rule of 2026-11-22)

On a computer, with today chosen (how every reader first sees it):

| Thing | Where it stood |
| --- | --- |
| Today's saint | the feast card (icon, name, place), and again in the day panel beside the month |
| The fast | the feast card, and again in the day panel |
| The readings | The Word for December 11 (three cards), and again in the day panel |
| The date | the feast card, and again in the day panel |
| Glory to God for all things | the calendar's foot, and again in the website's footer under it |

After: each once. The chosen day (beside the month on a computer, under it on a phone) holds the date, the fast,
the saints and the readings; the website's footer keeps Glory to God.

## What changes, and why

1. **One calendar at every width.** The computer had a page of its own that told the day twice; now it is the
   phone's calendar widened (`PhoneCalendar.tsx`): the month on the left with each day's saint under its number,
   the chosen day on the right, the notes and the prayer under both. A day chosen on the computer's month moves
   in place, as a phone's does. The page is 3477px tall on a computer before and 2106px after.
2. **All in the app's sans.** No DM Serif Display, Lora or italic anywhere on the page: the month 28px and the day
   22px on a computer (22 and 19 on a phone), the month's numbers and names, the saints, the count to Pascha.
   Every design is in the sans (his word, 2026-11-20).
3. **No ornaments.** The diamond rules, the gold drop capital and the gold cross between the foot's lines are gone:
   the sections stand on their headings (the text design standard, 2026-12-08).
4. **The day's first saint larger on a computer** (72 by 96): the feast card's icon was the page's picture, and it
   stays, in the one place that tells the day.
5. **The foot:** the prayer of the fathers in one upright line of the sans; its Greek only for a reader in Greek;
   the month's Greek name (ΔΕΚΕΜΒΡΙΟΣ) gone with it. Glory to God for all things is the website's own last line,
   in its footer; in the app, the calendar ends on the prayer alone.
6. **Cappadocian's feast red a hair lighter** (219 83 66 to 226 96 78, its hue kept): the computer's month now
   stands on the page's own ground, where a feast day's number read 4.41:1, under the 4.5 the app holds.

Not changed: the reckoning (New, Old), the marks and their colours, the order of the day, the words (existing
keys), the phone's top bar ("Calendar" in the bar every inner page shares, which moves with the fonts question).

## The readings' icons: his yes, 2026-12-12 ("yes to both"); the saints built the same day

Built: St. Mark, St. Luke and St. James the Brother of the Lord (`lib/saints/saints.ts`, their Lives from `scripts/menologion/evangelists-lives.mjs`, their icons in `lib/saints/iconRights.ts`), and each New Testament reading on the Calendar wears its writer's icon (`lib/calendar/readingWriters.ts`, held by its test). What follows is the question as it was put to him.

Each reading with the icon of its writer (his wish of 2026-12-11) needs three saints the app does not have yet:
the Evangelists Mark and Luke, and James the Brother of the Lord (the Epistle of James). Paul, Peter, John, Matthew
and Jude have pages and icons. Added as saints (each an icon with its rights recorded), they would count toward
2.1's minimum of 10 saints, and every Gospel and Epistle could then wear its writer's icon. Until then the
readings are rows, as on the phone.

## The Old Testament's writers: his word, 2026-12-12 ("add moses isaiah and solomon too")

Asked when the gap was named to him with the three saints' pictures: on a day with Old Testament readings some
rows wore a picture and some did not, because Moses, Isaiah and Solomon had no pages. The Calendar shows the Old
Testament's lessons in Great Lent, where a weekday has no Liturgy's pair (`officialAnswerOn` in
`lib/calendar/orthodox.ts`); on a feast it shows the Liturgy's pair alone, though the dated table
(`data/calendar/official-readings.json`) lists the Hours' and Vespers' lessons too. In Lent 2027 that is about 38
days: Isaiah about 33 times, Proverbs 32, Genesis 31 (the Sixth Hour's and Vespers' lessons of nearly every
weekday), and Ezekiel, Wisdom, Jeremiah, Zechariah, Joel, Exodus and Amos a few times. Clean Monday 2027 shows it:
Isaiah, Genesis and Proverbs, then St. Luke's Gospel for the day's saints.

Built, on the branch, for his yes to the pictures:

- **The Prophet Moses** (`prophet-moses`, September 4) and **the Prophet Isaiah** (`prophet-isaiah`, May 9): pages
  as Mark's, Luke's and James's, the facts and a Life in Scripture's own words (`scripts/menologion/moses-isaiah-lives.mjs`,
  Brenton's Septuagint and the King James Version). Their icons are cut from their read-aloud covers, as the five
  prophets' of push 2b were (`lib/saints/iconRights.ts`): the 13th-century Sinai Moses, the Kirillo-Belozersky Isaiah.
  The calendar's rows for them on their days now open their pages.
- **King Solomon's icon on his books** (Proverbs, Ecclesiastes, the Song, Wisdom), with no page
  (`ICON_ONLY_WRITER` in `lib/calendar/readingWriters.ts`): the calendar keeps no day of his own, and every saint's
  page carries one (`lib/saints/__tests__/saints.integrity.test.ts`). Giving him a day is the Church's word, not
  ours: a question for the clergy, below.
- The prophets who had pages already wear their own books: Daniel, Obadiah, Micah, Nahum, Habakkuk, Zephaniah,
  Haggai, Malachi.
- Still without a picture, because their writers have no page: in Lent, Ezekiel, Jeremiah, Zechariah, Joel and Amos
  (about a dozen lessons in 2027); in the table's other books, Baruch, Job, Joshua, Judges and Jonah. The read-aloud
  covers have Jeremiah, Ezekiel, Job, Joel, Zechariah and Jonah already, so each could be added the same way. (Lent's
  five were added the same day: below.)

Left out, and why:

- St. Justin Martyr's witness to Isaiah's death (Dialogue with Trypho 120, ANF 1: "Isaiah, whom you sawed asunder
  with a wooden saw"), the one early witness in the volumes the app reads from: it is said against Trypho's people
  and goes on to call the death "a mysterious type of Christ being about to cut your nation in two". Isaiah's Life
  is Scripture alone.

## Lent's other prophets: his word, 2026-12-12 ("add ezekiel jeremiah zechariah joel and amos too")

Built, on the branch, for his yes to the pictures: **the Prophets Jeremiah** (May 1), **Ezekiel** (July 21),
**Zechariah** (February 8), **Joel** (October 19) and **Amos** (June 15), as Moses and Isaiah were: the facts and a
Life in Scripture's own words (`scripts/menologion/five-prophets-lives.mjs`), and the icon of each one's read-aloud
cover (four from the Kirillo-Belozersky prophets' row of 1497, Zechariah from the mosaic in the Pammakaristos,
CC0). With them every Old Testament lesson the Calendar shows in Lent wears its writer's icon.

- **Zechariah's day.** The app's calendar had no row for him (its only Zechariah, September 5, is the Forerunner's
  father). He is kept on February 8, "the Prophet Zachariah the Sickle-Seer, the eleventh of the twelve Minor
  Prophets", as the Orthodox Church in America's calendar has it (oca.org, read 2026-12-12), so his row is added
  there after St. Theodore Stratelates. The other four days were in the calendar already and now open the pages.
- **Jeremiah's numbering.** The app's Bible numbers Jeremiah as the Septuagint does, so his Life cites the
  dungeon as chapter 45 and the going down into Egypt as chapter 50 (the King James Version's 38 and 43).
  Lamentations, whose Septuagint opening names him ("Jeremias sat weeping"), and the Epistle of Jeremiah wear his
  icon, as the read-aloud covers give them; Baruch does not, as the read-aloud gives it no figure.
- **The epithets** of these five and of Moses and Isaiah are the first part only ("One of the Twelve Minor
  Prophets", as Habakkuk's): the saints' brief (`data/calendar/profiled-saints.json`, loaded on every open) must
  stay under a tenth of the registry (`lib/saints/__tests__/brief.test.ts`), and a saint's page shows only that
  part beside the feast. After them the brief is 59 bytes under its ceiling, so the next saint needs room made
  first.

For the clergy, if he wants Solomon to have a page:

- Which day the Church keeps his memory, if any; he is among the forefathers named in the Gospel of the Sunday
  before the Nativity (St. Matthew 1:6-7), and the calendar's movable days today are only the four Sundays of
  `MOVABLE_FEAST_KEYS` (`lib/saints/feastDay.ts`).
- His title: his icon names him King Solomon, and so does his read-aloud cover.
- His Life is ready to be cut the same way: 1 Kings 3, 4, 8, 10 and 11 (Brenton), St. Matthew 6:28-29 and 12:42, and
  St. Irenaeus, Against Heresies IV.27.1-2 (ANF 1), which tells his wisdom and, in Scripture's words, his fall
  ("The Scripture has thus sufficiently reproved him, as the presbyter remarked, in order that no flesh may glory in
  the sight of the Lord"), and then the Lord's descent to "the righteous men, the prophets, and the patriarchs, to
  whom He remitted sins in the same way as He did to us".

## The record (2026-12-12)

- checkMock on the export's /calendar/ (`main`), at 390 and 1366, on every palette: every rule passes. At 1366 the
  first run failed contrast on Cappadocian (feast numbers and names 4.41:1); the patch's lighter red passes, set in
  the stills by the same rule (the export was built before it).
- The tests that read the calendar (lib/calendar, lib/ui, lib/onboarding, lib/credits, lib/nav, lib/search, the
  reference check): 2,219 of 2,219, with seven brought to the new page: the wide calendar's checks
  (storePicturesRun), the day's end (dayFrame), the references (referenceWraps), the saint's frame (arrivingImage),
  the faint accents (faintText: the calendar's ornaments were the last), the retired badge's allowance
  (lookSurfaces), and the feast red measured on the page's own ground (calendarRubricEarned). Typecheck and lint
  clean.
- Retired with the computer's page: `FeastPanel`, `DropCap`, `DayScroll`, `SectionLabel`, `CommemorationRow`,
  `FastBadge`, `OrnamentRule`, `Colophon`.

## Pictures

- `calendar-computer-before-after.jpg`: the whole page on a computer, live beside the drawing.
- `calendar-phone-before-after.jpg`: the whole page on a phone.
