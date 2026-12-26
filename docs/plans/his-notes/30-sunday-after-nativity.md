# Note 30: David, Joseph and James, on the Sunday after the Nativity

His note: "On the Sunday after the Nativity the calendar does not name David the King, Joseph the Betrothed and James the Brother of the Lord", "each calendar checked for its own day". His word of 2026-12-25: "2.1's fixes now". Built by Theology, checked by another chat.

## The rule

They are kept on **the Sunday from December 26 to 31**, by the reader's own calendar. In a year with no such Sunday, when the Nativity is itself a Sunday and the next is January 1, they are kept on **December 26**.

| | New calendar | Old calendar, on the civil date |
|---|---|---|
| This year | Sunday, December 27, 2026 | Sunday, January 10, 2027 |
| The next years the Nativity is a Sunday | December 26, 2033 | January 8, 2029 |

Read at the Churches' own calendars on 2026-12-25:

| Whose | Where | What it says |
|---|---|---|
| Orthodox Church in America, New | oca.org/saints/lives/2026/12/27, and 2022/12/26 | "are commemorated on the Sunday after the Nativity. If there is no Sunday between December 25 and January 1, their commemoration is moved to December 26." The three first, then St. Stephen; in 2022, first on the 26th |
| Russian Church, Old | azbyka.ru/days/2027-01-10, 2024-01-08 and 2029-01-08 | "Правв. Иосифа Обручника, Давида царя и Иакова, брата Господня по плоти", first of the day's saints on January 10, 2027, and on January 8 when the Nativity is a Sunday |
| Church of Cyprus, New | Its yearly books, impaphou.org: 2020, 2021 and 2023 | On the Sunday, "Τῶν Θεοπατόρων Ἰωσὴφ τοῦ Μνήστορος, Δαβὶδ τοῦ Βασιλέως καὶ Ἰακώβου τοῦ Ἀδελφοθέου". In 2020, whose days fall as this year's, before St. Stephen; in 2021, the 26th a Sunday, after the Synaxis of the Theotokos |
| Ecumenical Patriarchate, New | ec-patr.net/typikon, 2022-12-26 | The service of the Sunday after the Nativity is sung on December 26, since the one Sunday between the two feasts is January 1 |

Not read: the Serbian, Bulgarian, Romanian Patriarchate's, Ukrainian and Finnish calendars, whose pages were not found or did not name the day. The Greek Orthodox Archdiocese of America's refuses automated reading, and was left alone. A page in English of a Romanian site names the three on December 26, 2022.

## What a reader sees

"Righteous David the King, Joseph the Betrothed, and James the Brother of the Lord", and under it "on the Sunday after the Nativity" (on a December 26 that is not the Sunday, "kept today when the Nativity falls on a Sunday").

Three choices, each his to change:

1. **One line for the three,** as every calendar above prints them, and not three lines.
2. **First in the day's list,** as they print them; on December 26, after the Synaxis of the Theotokos. **St. Stephen stays at the head of December 27** on Today, the month, the widget and the community's thread: the calendar marks his day a feast, and the phones in readers' hands lead with him too. Where the day keeps no feast, as on January 10 by the Old calendar, the three lead it.
3. **No picture and no page.** St. James has both, but a line of three names that opened one of them would mislead. It also keeps the daily quiz as it was: the quiz draws from the day's pages, and the phones carry its days ahead (`lib/catechism/select.ts`).

## The two faults beside it, for the Old calendar

- **The heading.** From January 1 to 13 the two dates stand in two years. It read "Sunday · January 10 / December 28, 2027". Now "Sunday · January 10, 2027 / December 28, 2026", in every language.
- **The days without a fast.** They read "through Theophany Eve (Jan 4)". January 4 is January 17 on the civil calendar for an Old calendar reader, and the eve is the 5th, a fast. Now "until the eve of Theophany", with no date, in all 21 languages: twenty of them said that already, and lost only the date. The Church of Cyprus's 2023 book, December 25: no fast "μέχρι καὶ τῆς 4ης Ἰανουαρίου", and a full fast on the eve.

## Found while doing it, and mended

The Saints page's coming week stood **a day late for every reader east of Greenwich**: in Athens on December 26, St. Stephen was under Monday. It is on the website today; the phone apps of today have no such row. The line that asks the calendar had to change anyway (`lib/saints/week.ts`).

## How it is built

`commemorationsOn` in `lib/calendar/orthodox.ts` was handed the day already moved back 13 days, whose weekday is wrong for the Old calendar, so it could not know a Sunday. It now takes the reader's own day and calendar, as the fast has since 2026-10-29, and moves the fixed dates itself. The calendar is not optional, so nothing that forgets it compiles. Its twelve callers were each changed, and `oneReckoning.test.ts` holds them.

## Two copies

- On the branch, for 2.1.
- For the website this Sunday: `30-for-main.patch`, the same change on `main` at `c7999b53c`. It applies alone, and before or after `../v2.1/traffic-phone/tab-names.patch`. It goes up on December 26 only at his typed yes, in the Overseer's chat. The phone apps of today carry their own list and do not change.

## Checked by the one who built it

- **Every day of 2026 to 2029, both calendars, before and after:** the calendar, Today's headline, the journal, the widget, the month, the quiz, the letters and the community's thread. The names changed on eight days, each of them the Sunday above or its December 26, and no day's quiz did.
- **On `main` with the patch:** typecheck, lint, the apps' check (`scripts/apps-compat.mjs`) and the website's build pass. The whole unit suite passes but for one test that fails there without the patch too (`androidOptimization.test.ts`, on a fresh machine).
- **On the branch:** typecheck, lint, and the tests of every part that asks the calendar.
- **In a browser, both copies:** December 27 on the New calendar and January 10 on the Old, at 360, 390 and 1280 wide; the longer heading in German, Greek, Russian and Arabic too. Nothing runs off the screen.
- **In the app's own export** (2026-12-26), opened as the app: on December 27, New calendar, in New York and in Sydney, Today leads with St. Stephen and the calendar names the three; on January 10, Old calendar, in Belgrade, the three lead Today. December 26 and 28 do not name them.

On the website the three stand in the calendar; its Today page names no saint.

## Noticed, not changed

- The eve of Theophany, the Beheading of the Forerunner and the Exaltation of the Cross are not shown as fasts: `docs/editorial/fasting-rule-matrix.md`, A4, A6 and A7, still waiting on a priest.
- The two Sundays before the Nativity (the Forefathers, the Fathers) have no name in the calendar either; their readings are right.
- In Russian the calendar's page on the website is drawn twice as it opens: the month's name carries a space before "г." that the server and the browser write differently (`components/calendar/PhoneCalendar.tsx`, `cal-month`). It is so on `main` too.
- In New Zealand's summer the journal heads a past page with the day before's saints: it hands the calendar noon by the phone's clock, which there is still yesterday (`lib/journal/churchDay.ts`).
