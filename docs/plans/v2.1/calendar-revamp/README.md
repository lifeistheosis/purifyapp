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
