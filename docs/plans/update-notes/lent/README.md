# Lent and the parish kit: the record (N76, N74)

Posts, January 1, 2027. What was found, how it was checked, and what it leaves for others. No app code is here, and nothing was posted, sent or printed.

| File | What it is |
|---|---|
| `great-lent.md` | N76: one plan for Great Lent, on one page |
| `forty-days.md`, `forty-days.mjs` | The chapters of each of the forty days, and the script that laid them out |
| `parish-kit.md` | N74: the parish kit, on one page |
| `sheet.html` | The parish's sheet: open it, type the parish and its services, print. Left empty, it prints the lines to write on |
| `sheet-letter.pdf`, `sheet-a4.pdf` | The same sheet to write on by hand, for each paper |
| `bulletin.txt` | The three lines for the bulletin, or to say after the Liturgy |
| `sheet.png`, `sheet-typed.png`, `sheet-page.png` | How it comes out of the printer, by hand and typed, and the page on a phone |
| `sheet.mjs` | The script that makes and checks all of these, from the forty days and the three lines |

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

**St. George in the Greek use:** the Greek Archdiocese of America's calendar for 2027 names him on April 23, a strict fast, and on Bright Monday, May 3 (Theology, `../prayers/README.md`).

## The sound

All 89 Gospel chapters answer at Purify's own address for the recordings (asked one by one on January 1, about 14:20 UTC). Together 7.46 hours, 11.2 minutes a day. The text is the King James Version.

## That the Church reads all four Gospels in Holy Week

- The Orthodox Church in America, [Holy Week](https://www.oca.org/orthodoxy/the-orthodox-faith/worship/the-church-year/holy-week): they are appointed for the Hours of its first three days, up to the Passion in each; where a parish cannot, one whole Gospel is sometimes read before Holy Thursday, at home or together.
- The Russian Typikon, [chapter 49](https://azbyka.ru/otechnik/Pravoslavnoe_Bogosluzhenie/tipikon/49): on those three days Matthew, Mark and Luke are read whole, and John as far as the Passion (found by Theology). So "up to the Passion in each" is one Church's way, and not the only one.
- A Russian parish's page by a protopresbyter, [Reading the Four Gospels in Holy Week or the end of Great Lent](https://orthodox.net/greatlent/gospels-reading-lectionay-holy-week-great-lent.html): Russian parishes begin in the fifth or sixth week of Lent; his own list has 24 readings over three weeks, in the order Matthew, Mark, Luke, John, and he suggests that lay people follow them too. So a priest's own list of the Gospels exists already.

## What a parish uses already

- **For Lent:** a calendar of services with the rule of the fast and what to read, as [one parish's for 2024](https://lasvegasorthodox.com/wp-content/uploads/2024/04/St-Paul-Lenten-Guide-2024.pdf); and a priest's own list of the Gospels, above.
- **For visitors:** the OCA's Diocese of the Midwest, [First Visit](https://domoca.org/files/Parish%20Health/webinar%20files/Session-4-First-Visit-Welcoming-Atmosphere--distributed.pdf): the bulletin, a literature rack, a card with the church's name and address, a booklet. A parish of St. John of Damascus keeps [a welcome card and a visitor's card](https://stjohnd.org/greeters/). The OCA's [I'm New Here](https://www.oca.org/resource-handbook/parishdevelopment/im-new-here): it is the parishioners, not the priest alone, who greet.
- **Not checked:** what a priest himself says. No priest has been asked; that is the kit's first step.

## What he said

**Yes to both,** tapped on his page on January 1 at 14:41 UTC: Great Lent's plan, free for everyone, and the parish's sheet, his own priest the first to have it. He hands it over himself: nothing goes to a priest from us.

## The sheet, in both its versions

Both are one page, `sheet.html`. **Typed:** he writes his parish and its services on his own computer or phone, sees them on the sheet, and prints. **By hand:** the same page left empty, or the two PDFs made from it. Both say "Draft" until `purifyapp.net/lent` is live and his priest has read them.

**Nothing typed can leave the page.** It has no form and keeps nothing, and its own rule (a Content-Security-Policy) forbids it every address; an attempt to send was refused.

**Proved on January 1,** by `sheet.mjs`, which refuses the sheet otherwise: nine ways of filling it in, each on one page of Letter and of A4, nothing cut, every letter at least a centimetre from the edge. Among them a made-up parish of 98 letters with four services, the two fields filled to their limit, and names in Greek, Cyrillic and Romanian. It was laid out once as an older Safari would, and both buttons were pressed. The design kit's check passes on the page at 360, 390, 412 and 1032 wide, on its five palettes. Every chapter of the four Gospels stands on the sheet once, in order, each day on its own date.

**A mistake goes to support@purifyapp.net,** which the script takes from the app's own file. The first sheet said purifyapp.net/support, and that page offers Purify Plus and the shop: I had checked that it answers, and not what it shows. Theology found it. A sheet with the old line is thrown away.

**Not checked:** a real Safari or Firefox, a real printer, his own phone.

**Why each choice, on the sheet:**

- **The parish first, ours last and small.** It is the priest's sheet. Typed, his parish stands as its heading; a long name takes a second line, and a saint's name stays beside its "Saint".
- **The services have a full line.** In Lent a parish has more than one a week, and that is what a priest needs most. Typed, they are parted by middle dots, and none is broken in two while it fits a line.
- **Seven weeks of seven days,** the shape of the calendar a parish already hangs up, so a person finds today at once.
- **The chapters are the largest thing in each day.** They are what one looks for.
- **The Sundays are named, and no fixed feast is,** so one sheet serves both calendars.
- **Holy Week has no chapters.** The Church reads then, and the sheet says: come to church.
- **Black on white, no grey.** A copy of a copy stays sharp.
- **No picture, no verse, no square code to scan.** Nothing to ask leave for, and nothing to argue over.
- **DM Sans,** Purify's own letters, and the plan's own name, The Gospels in Lent, as in the app and the posts.

**And on the page round it:** two fields and one button, so there is nothing to learn. The sheet stands under them and changes as he types, so he sees what he prints. The bulletin's lines are last, with a button that copies them. It is made from the design kit; its two fields are its own, since the kit has none, and light as the app's do when tapped. The page takes the new look when that has his yes; the paper does not change.

**When it goes live (Updates):** first `purifyapp.net/lent` answers and his priest has read it. Then `DRAFT` in `sheet.mjs` is turned off and the script is run again. `sheet.html` is whole and needs nothing else, so it can be served as `app/invest/route.ts` serves its page, which also carries its own rule: `proxy.ts` passes that address by, and `scripts/native-build.mjs` keeps it out of the apps. What the sheet must keep: its rule, and its print rules.

## Eleven fasting days for Theology and his priest

**Done by Theology:** one sheet for his priest, `../prayers/lent-fasts.pdf`, each day held against its books, with two days more, St. Innocent and St. Tikhon. What follows is only what was found first.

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
- No pack carries a plan (`docs/PACKS.md`), so the apps get it only from the stores, inside 2.1, which waits until every note is in (his tap of January 1, 14:00 UTC). Until then a phone goes to the website: only `/gift`, and `/go/` from 2.1, open the app (`lib/native/appLinks.ts`), so a link to the plan's page opens the browser and never a blank screen. A line in the bell is plain words, so it names the address.
- A plan begun on the website by a signed-in reader comes into the app with them (`lib/sync/kept.ts`). Every chapter has Listen in the apps of today, and the sheet is paper.
- Plans are Plus today: Begin opens the page of Plus. This plan alone needs a way past it.
- The address on a printed sheet must stay true for years. `purifyapp.net/lent`, `/parish` and `/priests` are all free today (404 on January 1).
- **Reading together by a code** has been live since October for the Fathers' reading paths, with "Parish" among its kinds (`lib/circles/circles.ts`). Its routes and its table take any short name as the path, so a plan could use it with no change to the database. It names who has read each day, so neither page asks for it in Lent.

## Found on the way, for others

- **Everyone, and Ven:** Heart is a computer's voice, and no page of Purify says so. A priest should hear it from us first; the kit's page tells him. It belongs beside Listen too, whatever he picks for N35.
- **Commentaries:** the chosen verses of the day end on January 31. On a weekday of Lent with none chosen, the card shows the first line of Isaiah's lesson; on Clean Monday that is Isaiah 1:1, a heading.
- **Theology:** none of Lent's five Sundays is named by its saint in the calendar's list of saints. Already on its list for March.
- **Saints, Posts:** the icons of St. John of the Ladder and St. Andrew of Crete are held on Mount Athos. Posts for April 11 and 15 stand on words or another picture.
- **Suggestions:** `docs/plans/v2.1/suggestions/round-1.md` puts St. John of the Ladder's Sunday on April 4, 2027. It is April 11.
