# Lent and the parish kit: the record (N76, N74)

Posts, January 1, 2027. What was found, how it was checked, and what it leaves for others. No app code is here, and nothing was posted, sent or printed.

| File | What it is |
|---|---|
| `great-lent.md` | N76: one plan for Great Lent, on one page |
| `forty-days.md`, `forty-days.mjs` | The chapters of each of the forty days, and the script that laid them out |
| `parish-kit.md` | N74: the parish kit, on one page |

## The dates, and how they were checked

Pascha 2027 was reckoned two ways (Meeus, and the Church's own Alexandrian table), each proved first on the years 2018 to 2026. The app's calendar was then run for every day from February 14 to May 9, on both calendars, and read against two lists: the [American Carpatho-Russian diocese's](https://www.acrod.org/prayercorner/movablefeasts/) and [OrthodoxWiki's](https://orthodoxwiki.org/Church_calendar). All agree with each other and with his note.

| The same on both calendars | 2027 |
|---|---|
| The Publican and the Pharisee; its week is free of fasting | February 21; 22 to 28 |
| The Prodigal Son | February 28 |
| Saturday of the Souls; the Last Judgment, the last day of meat | March 6; March 7 |
| Cheesefare week, no meat; Forgiveness Sunday | March 8 to 14 |
| **Clean Monday, day 1** | **March 15** |
| The Great Canon in four parts; whole | March 15 to 18; Thursday, April 15 |
| Sundays: Orthodoxy, Gregory Palamas, the Cross, John of the Ladder, Mary of Egypt | March 21, 28; April 4, 11, 18 |
| Saturdays of the departed; the Akathist Saturday | March 27, April 3, April 10; April 17 |
| **Friday, day 40** | **April 23** |
| Lazarus Saturday; Palm Sunday; Holy Week | April 24; April 25; April 26 to May 1 |
| **Pascha**; Ascension; Pentecost | **May 2**; June 10; June 20 |

| Different on each calendar | New | Old |
|---|---|---|
| The Annunciation | March 25, day 11 | April 7, day 24 |
| The Forty Martyrs | March 9, before Lent | March 22, day 8 |
| St. Patrick | March 17 | March 30 |
| St. John of the Ladder's own day | March 30 | April 12 |
| St. Mary of Egypt's own day | April 1 | April 14 |
| St. George | April 23, day 40 | May 6, in Bright Week |

**The Church of Finland** keeps the Western Pascha: its Lent runs from February 8, its Pascha is March 28, and its forty days have begun before ours open.

**Not checked:** whether the Greek use moves St. George to Bright Monday this year.

## The sound

All 89 Gospel chapters answer at Purify's own address for the recordings (asked one by one on January 1, about 14:20 UTC). Together 7.46 hours, 11.2 minutes a day. The text is the King James Version.

## That the Church reads all four Gospels in Holy Week

- The Orthodox Church in America, [Holy Week](https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-church-year/holy-week): they are appointed for the Hours of its first three days, up to the Passion in each; where a parish cannot, one whole Gospel is sometimes read before Holy Thursday, at home or together.
- A Russian parish's page by a protopresbyter, [Reading the Four Gospels in Holy Week or the end of Great Lent](https://orthodox.net/greatlent/gospels-reading-lectionay-holy-week-great-lent.html): parishes begin in the fifth or sixth week, and he invites the people to follow the same chapters. So a priest's own list of the Gospels for Lent exists already, in the order Matthew, Mark, Luke, John.

## Eleven fasting days for Theology and his priest

The app beside the Orthodox Church in America's own page, [Fasting and Fast-Free Seasons](https://www.oca.org/liturgics/outlines/fasting-fast-free-seasons-of-the-church), read on January 1. That page says itself that customs differ. Great Saturday is row A1 of `docs/editorial/fasting-rule-matrix.md`; the other ten are in no paper of ours.

| 2027 | For whom | What it is | The app says | That page says |
|---|---|---|---|---|
| Monday, March 22 | Old calendar | The Forty Martyrs | Strict | Wine and oil |
| Wednesday, March 24 | New | The eve of the Annunciation | Strict | Wine and oil |
| Friday, March 26 | New | The Archangel Gabriel | Strict | Wine and oil |
| Tuesday, April 6 | Old | The eve of the Annunciation | Strict | Wine and oil |
| Thursday, April 8 | Old | The Archangel Gabriel | Strict | Wine and oil |
| Wednesday, April 14 | Both | The eve of the Great Canon | Strict | Wine and oil |
| Thursday, April 15 | Both | The Great Canon | Strict | Wine and oil |
| Friday, April 16 | Both | The eve of the Akathist Saturday | Strict | Wine; some say oil too |
| Friday, April 23 | New | St. George | Strict | Wine and oil |
| Thursday, April 29 | Both | Holy Thursday | Strict | One meal, wine and oil |
| Saturday, May 1 | Both | Great Saturday | Wine and oil | Wine, no oil |

## For whoever builds it

- **A plan's day follows the reader today, not the date** (`nextDay`, `lib/plans/progress.ts`): whoever begins late is given day 1. The Holy Week plan does the same, so one change mends both.
- **Two season cards meet on April 10:** Holy Week's shows from two weeks before Lazarus Saturday (`holyWeekNow`, `lib/plans/season.ts`) and would push Lent's card out for its last two weeks.
- The badge of the four Gospels is given by the mark `plan:gospels`; finishing this plan should give it too (`lib/profile/earned.ts`).
- No pack carries a plan (`docs/PACKS.md`), so the apps get it only from the stores. An app that is not updated can still follow: every chapter has Listen, and the sheet is paper.
- Plans are Plus today: Begin opens the page of Plus. This plan alone needs a way past it.

## Found on the way, for others

- **Commentaries:** the chosen verses of the day end on January 31. On a weekday of Lent with none chosen, the card shows the first line of Isaiah's lesson; on Clean Monday that is Isaiah 1:1, a heading.
- **Theology:** none of Lent's five Sundays is named by its saint in the calendar's list of saints. Already on its list for March.
- **Saints, Posts:** the icons of St. John of the Ladder and St. Andrew of Crete are held on Mount Athos. Posts for April 11 and 15 stand on words or another picture.
- **Suggestions:** `docs/plans/v2.1/suggestions/round-1.md` puts St. John of the Ladder's Sunday on April 4, 2027. It is April 11.
