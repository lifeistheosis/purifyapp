# The daily course and a calendar for each jurisdiction (a plan, for his yes)

His words, 2026-12-17, on the calendar's line under a day's readings ("For the day's saints and feasts. The daily
course readings, reckoned by the week after Pentecost, are not in Purify yet."): "how can we fix this? is it
plausible?", and "also can we make jurisdictional based version of the calendar and a jurisdictional based option?
(i.e" (his message ended there). Nothing here is built; it waits for his word.

## Where it stands

- **The day's readings** come from three tables in order (`lib/calendar/orthodox.ts`, `dayReadings`): Purify's own
  Paschal table (the great Sundays, Holy Week, Pascha, Ascension), then the Orthodox Church in America's published
  daily list (references only, collected for 2026-10-01 to 2027-12-31, New calendar only;
  `data/calendar/official-readings.json`), then the saints' and feasts' table by date. The line shows when the third
  answers. Counted 2026-12-17: New calendar, no day of 2027 and every day of 2028 but the 28 Paschal ones; Old
  calendar, 337 days of 2027 already.
- **A calendar for each jurisdiction** is laid out and not built (`lib/calendar/matrix.ts`, v6.4): two settings, the
  reckoning (New or Old) and the tradition (the default, or a named Church), each Church with its own saints patch,
  fasting rules and default reckoning. Only the default exists. `profiles.calendar_tradition` is in production
  (applied by hand 2026-10-03, default `ecumenical`), so the setting needs no new migration; nothing reads it yet.

## Step 1 as built (his "do it", 2026-12-17)

- **The rule**, `lib/calendar/course.ts`: the Triodion and Pentecostarion by days from Pascha; the weeks after
  Pentecost counted forward, the Gospel jumping to Luke on the Monday after the Sunday after the Elevation; a count
  that would reach the 33rd week turns and counts back from the Triodion (the week before the Publican is always the
  33rd); Sundays' Gospels in their own order (Matthew's to the jump, Luke's in turn with the 28th kept for the
  Forefathers, after Theophany the 30th and 31st and, with room for more, the last of Matthew's ending with the
  Canaanite woman, Zacchaeus always last); the days around Nativity and Theophany keep their own. The Old calendar
  keeps the same rule with its fixed feasts 13 days later in the civil calendar, and the Russian Church's practice
  where it differs: the twelve great feasts and the Elevation read alone, the eves' Vesperal Liturgies alone, no
  Liturgy on the Friday of the Royal Hours; the Lukan retreat (where Matthew's 17 weeks run out before the turn to
  Luke, the weeks between read Matthew's weekday Gospels again, ending with the 11th: one week in 2026, 2029 and
  2034, two in 2037 and 2048, as in 2010); the setback after Theophany taken by both readings together, once the
  Gospel's count runs past the 33rd week; and, where the Forefathers fall after the 29th Sunday, the 29th reading
  their Sunday's Epistle, since they read the 29th's as their own.
- **The table**, `data/calendar/course-readings.json`: every reading in its place, filled from the OCA list's own days
  (references are facts, as the list already is) by the rule, which refuses a place two days fill differently
  (`lib/calendar/__tests__/courseTable.test.ts`). The 14th to 17th weeks' Gospels, which the list's 2027 never
  reaches, come from the OCA's own pages for September 2026 and September 2010
  (`data/calendar/course-extra-days.json`).
- **In the readings**, `lib/calendar/orthodox.ts` `dayReadings`: after the OCA list, the course answers (source
  `"course"`), read by the same rulings (the feast that leads, the day's pair under it, the saint's under both). So
  an Old calendar reader is given the daily readings of their own calendar, and every reader the daily readings
  past the list's last day (31 December 2027), where the date's table of saints answered before. The Verse of the
  Day follows the readings, so the 24 verses it can now choose were given their Turkish lines
  (`data/today/machine-verse/tr.json`, made the same way as the rest and under the same clergy review).
- **The proof**: all 457 of the list's days (`course.test.ts`; the days bound to a saint's or feast's date named and
  set aside, and the feasts' Saturdays and Sundays named as the list names them); every collected day of the OCA's
  other years (`courseProof.test.ts`, `data/calendar/course-proof-oca.json`: 746 days on 2026-12-17, all of 2025 among them, more coming);
  and every collected day of the Russian Church's Old calendar (`data/calendar/course-proof-russian.json`, azbyka.ru:
  1 January 2026 to 28 February 2027, and 2010's retreat and Decembers, 450 days) but the 25 named days a saint or
  feast of vigil rank reads its own alone, where the app shows the day's first and the saint's under it, as it does
  on the New calendar. Telling those apart needs each saint's rank (step 3). Gathered
  politely, references only (the OCA one page every ten seconds as its robots.txt asks; azbyka.ru's day pages, which
  its robots.txt allows; ROCOR's monastery calendar asks robots to stay out, so it was not used), by
  `scripts/course-proof/`.
- **The order of readings it keeps is the Slavic one** (the OCA's on the New calendar, the Russian Church's on the
  Old). The Greek order (the Lukan jump without the retreat, other Sundays) waits for the Church setting, step 2.

## The plan, in the order it depends

1. **The daily course, worked out by Purify (the fix for the line).** The Epistle and Gospel of every day counted
   from Pascha, as the Church's tables set them: the weeks after Pentecost, the jump to Luke after the Exaltation,
   the Sundays before and after Nativity and Theophany, and the weeks that are skipped or read again before the
   Triodion as Pascha moves. References only, never new text. Proved day for day
   against the 457 days of the OCA list already held (New calendar), and against an Old calendar Church's
   published list for a year, collected the same way (references only, at the pace its site asks). A major change,
   hard; some risk until every day matches, and none after, since the proof is the Church's own list.
2. **A Church to choose, in Settings and on the calendar.** The reader picks their Church; it sets the reckoning
   and the order of readings (the Slavic order, as the OCA, Russian, Serbian and ROCOR keep it, or the Greek). At
   first the saints and the fasts stay the default for every Church, and the screen says so plainly. A small change
   once step 1 stands.
3. **Each Church's own saints**, one Church at a time: its local saints and the days it keeps differently, from
   public-domain sources, as `data/calendar/menologion-{slug}.json` patches. Editorial work; each Church ships when
   its patch is checked against its own published calendar.
4. **Each Church's own fasting practice** where it differs (the fish days of the Nativity fast, among others), from
   its own published rules, through the clergy check.

## What binds it

- A Church ships only when its days match that Church's own published calendar; a wrong saint or fast for a
  reader of that Church costs trust that a missing feature does not.
- Practice is not doctrine, but the order of readings and the fasting rules go through the clergy check
  (`docs/editorial-standards.md`).
- No Church's own words are copied: references and dates are facts.

## Step 2: every Church (his word, 2026-12-17: "add all")

Asked which Churches the setting should offer first, he answered "add all". So the setting lists every Church, and
each is turned on when its own days have been checked against its own published calendar, as "What binds it" says:
a Church shown with the wrong readings costs more trust than one that is not there yet. Step 1 went to the website
the same day (main `35e07196`), so 2.1 carries it.

What a Church sets: its calendar (New or Old; the reader can still switch, as today), its order of readings, and, for
two of them, the date of Pascha. The saints and the fasts stay the app's own for every Church until steps 3 and 4,
and the screen says so in one plain line. The choice is kept on the device, as the calendar's New or Old is today;
keeping it with the reader's account needs `profiles.calendar_tradition` widened (its check allows six names), which
is a migration and waits for his yes to its SQL.

| Church | Calendar | Order of readings | Pascha | Checked against | Where it stands |
|---|---|---|---|---|---|
| Orthodox Church in America | New | Slavic | Orthodox | oca.org, 1,203 days | ready |
| Russian Orthodox Church | Old | Russian | Orthodox | azbyka.ru, 450 days (25 vigil-rank days named) | ready |
| Russian Church Outside Russia (ROCOR) | Old | Russian | Orthodox | its own calendar asks robots to stay out; same Typikon as Moscow's | ready on Moscow's proof, to name to him |
| Ukrainian Orthodox Church | Old | Russian | Orthodox | none readable: its calendar (blagovist.info) asks AI crawlers to stay out, church.ua bars every address with a query | stands on Moscow's proof (the same Typikon), named to him |
| Orthodox Church of Ukraine | New (since 2023) | its own ("ocu", below) | Orthodox | its own calendars and directives, 2023 to 2026 (pomisna.info): 895 days | ready: 813 of 856 days, two winter weeks named |
| Serbian Orthodox Church | Old | its own ("serbia", below) | Orthodox | no official list (spc.rs gives no readings); a Serbian publisher's, pravoslavno.rs, 2025: 214 weekdays agree | ready on the publisher's weekdays and Ohrid's Sundays, named to him |
| Macedonian Orthodox Church (Ohrid) | Old | the Serbian ("serbia") | Orthodox | mpc.org.mk, its 2026 Sundays: every Gospel the Serbian order's but two | ready |
| Bulgarian Orthodox Church | New | Greek | Orthodox | bg-patriarshia.bg, its Sundays and feasts only: 2019 to 2026, 341 Sundays, 329 Gospels the Greek order's (the rest winter Sundays); its Apostles often the day's saint's | stands on Cyprus's proof for its weekdays, named to him |
| Romanian Orthodox Church | New | its own ("romania", below) | Orthodox | doxologia.ro (the Archdiocese of Iași), every day, 2015 to January 2027: 4,036 days | ready: all but its feasts read alone and 15 named days |
| Georgian Orthodox Church | Old | Russian | Orthodox | orthodoxy.ge, every day of 2026 (it matches patriarchate.ge's own from 2026-12-04) | ready: the Russian order's, its feasts read alone apart |
| Polish Orthodox Church | Old (some parishes New) | Slavic | Orthodox | none usable: cerkiew.pl's readings ask AI crawlers to stay out | stands on Moscow's proof, named to him |
| Church of the Czech Lands and Slovakia | Old (some Czech parishes New) | its own ("czech", below) | Orthodox | its own yearly books, 2025 to 2027 (pravoslav.or.cz): 1,081 days | ready: 924 of 926 days outside the winter; the winter the Russian order's, said on its line |
| Ecumenical Patriarchate | New | Greek | Orthodox | its Typikon is the one Cyprus's books follow | ready on Cyprus's proof, to name to him |
| Church of Greece | New | Greek | Orthodox | the same Typikon (ecclesia.gr, apostoliki-diakonia.gr allow robots; no day list found) | ready on Cyprus's proof, to name to him |
| Church of Cyprus | New | Greek | Orthodox | its yearly directives, 2015 to 2023 (impaphou.org): 1,541 weekdays, 455 Sundays | ready |
| Patriarchate of Alexandria | New | Greek | Orthodox | the same Typikon | ready on Cyprus's proof, to name to him |
| Patriarchate of Antioch | New | Greek | Orthodox | antiochian.org (its North American archdiocese; reads only with a sign-in token, so not used) | ready on Cyprus's proof, to name to him |
| Patriarchate of Jerusalem | Old | Greek | Orthodox | its 2025 calendar (jerusalem-patriarchate.info), its Sundays only: every Gospel the Greek order's but two feasts | ready on its own Sundays; its weekdays the Greek order's |
| Church of Albania | New | Greek | Orthodox | the same Typikon | ready on Cyprus's proof, to name to him |
| Mount Athos | Old | Greek | Orthodox | none found (mountathos.org behind a challenge; the rest are shops or Old Calendarist) | stands on Jerusalem's, named to him |
| Greek Orthodox Archdiocese of America | New | Greek | Orthodox | goarch.org asks AI crawlers to stay out, so not used | ready on Cyprus's proof, to name to him |
| Antiochian Archdiocese of North America | New | Greek | Orthodox | antiochian.org (sign-in token, not used) | ready on Cyprus's proof, to name to him |
| Finnish Orthodox Church | New | its own ("finland", below) | Western (Gregorian), its own site says so | ort.fi, every day of 2025 and 2026 (its 2024 pages print no readings): 715 days | ready: 685 agree, 14 named, one winter the nearest order's, said on its line; its Pascha through the whole app (step B) |
| Estonian Apostolic Orthodox Church | New | its own ("estonia", below: the Greek with two days) | Orthodox: its calendar keeps Pascha on 12 April 2026, the Western date only as the state holiday | eoc.ee, every day of 2025 and 2026: 715 days | ready: 692 agree, 23 named (saints read alone, page errors) |

The order of the work, every Church to the website together once all have passed (his word: "All at once"):
1. The Slavic Churches, which need only their own list to check against (the order is built and proved).
2. The Greek order: built and proved on the New calendar (below, "The Greek order as built"). On the Old calendar
   (Jerusalem, Athos) it is built, with the dates 13 days later, but not proved: no list of theirs has been found.
3. A Western Pascha for Finland (Estonia keeps the Orthodox one, its own calendar shows): the whole movable cycle on its own date.

Where a Greek-order calendar can be read (looked for on 2026-12-17): goarch.org and greekorthodox.org.au (the Greek
archdioceses of America and Australia, both under Constantinople) keep the day's readings on their sites but their
robots.txt turns away Anthropic's crawlers by name, so they are not read; antiochian.org gives the day's readings only
through a sign-in token its own pages hold, so it is not read either; the Church of Greece's sites (ecclesiagreece.gr,
apostoliki-diakonia.gr) allow robots but publish no day-by-day list that was found; St Andrew's Theological College in
Sydney published guides drawn from the Patriarchate's yearly directory and free to use, but their files are gone from
its site. The rules themselves are public: the Typikon of the Great Church (Violakis, 1888) is in the public domain.
Found the same day, and enough: the Church of Cyprus's own yearly directives, "Τυπικαί Διατάξεις Ἱερῶν Ἀκολουθιῶν"
(the Holy Metropolis of Paphos, `impaphou.org/typikai-diataxeis/`, whose robots.txt allows it), for every year from
2014 to 2023: each day's Apostle and Gospel in the Great Church's order on the New calendar, ten years of it. The
Greek order is proved against them, references only. He offered to get a Greek Church's book ("send me the link and
ill get it for you then"); with these, nothing needs buying.

## The Greek order as built (2026-12-17)

`lib/calendar/course.ts`, order `"greek"`; proved by `lib/calendar/__tests__/courseGreek.test.ts` against the Church of
Cyprus's books, 2015 to 2023 (`data/calendar/course-proof-cyprus.json`, read from the books' text by
`scripts/course-proof/cyprus.py`): every week the books name by its series, 282 weeks and 1,541 weekdays, and every
Sunday's own Epistle and Gospel by reference, 455 Sundays. The same lessons as the Slavic order in the same weeks; the
rules that differ, each seen in every year of the books:

- Luke's Sundays are tied to dates: the 4th (the sower) to the Sunday of the Fathers of the Seventh Council, 11 to 17
  October, with the Fathers' Epistle (Titus 3:8-15); the 5th (the rich man and Lazarus) to 30 October to 5 November;
  the 13th to the last Sunday of November; the 14th to 1 to 3 December when a Sunday falls there; the 10th to the
  Sunday before the Forefathers; the 1st, 2nd, 3rd, 6th, 7th, 8th and 9th in turn on the seven Sundays left.
- After the Sunday after Theophany (8 to 14 January), by rank as many as there are Sundays: Zacchaeus, the ten lepers,
  the Canaanite woman, the blind man of Jericho if December did not read him, then Matthew's from the 16th back; read
  Luke's first, then Matthew's, so the Canaanite woman is the Sunday before the Publican. Each with the Epistle of the
  Sunday its Gospel belongs to.
- Both counts run straight on until Theophany and turn back from the Triodion the day after it.
- A great feast's own pair, the Elevation's, and the Sundays' and Saturdays' around the feasts are read alone; the
  Fathers of the Fourth Council (13 to 19 July) read their own pair (Titus 3:8-15, Matthew 5:14-19).
- The 31st of December on a Sunday reads the Sunday before Theophany's pair; the 7th of January on a Sunday keeps the
  Synaxis of the Forerunner, and the Sunday after Theophany is the 14th.

Where the books differ from each other, the order keeps what most of them do, and the test names each other one with
its reason: after Theophany the 2019 and 2022 books count back from the Triodion (the order's rule), while 2021 and 2023
went back to Matthew's unread weeks (three weeks); the 2022 book turned its Epistles a week early (four weeks); the
week of 1 January named the "19th of Luke" in 2018 and 2024; a handful of Sundays printed with another Sunday's
reference (the 3rd of Luke with the 6th's in three books, and five more); Zacchaeus with the 31st Sunday's Epistle in
2017 and 2023 (one calendar, the other four books keep the 32nd's, as the order does); the leave-taking of the Dormition
on a Sunday in 2020.

Not proved yet: the Greek order on the Old calendar (Jerusalem, Athos), and the weekdays between Theophany and the
Publican beyond the two books that agree. Nothing of it reaches a reader until the Church setting ships ("All at once").

## The Orthodox Church of Ukraine's books (read 2026-12-17)

Its own yearly calendars and directives, from the Kyiv Metropolis's site (pomisna.info, no robots rule; found through
its media index): the calendar for September 2023 to December 2024, the directives for January to July 2025, and the
calendars for 2025 and 2026. Read by `scripts/course-proof/slavic.py` into `data/calendar/course-proof-ocu.json`: 895
days, each day's own Epistle and Gospel and its saints' apart, references only. Against the Slavic order on the New
calendar (the OCA's), most days agree, and the rest show that the OCU keeps an order of its own:

- The turn to Luke: in 2023 and 2024 on the Monday after the Sunday after the Elevation, as the OCA; in the 2025 and
  2026 books not at all: Luke begins when the count itself reaches the 18th week (2025-10-06, 2026-09-28), Matthew's
  weeks read through before it.
- Sundays read their own week's Gospel by the count: the 28th, the great supper, in its turn (2023-12-03,
  2024-12-01), not kept back for the Forefathers; the Forefathers read their Gospel with the Sunday's Epistle by the
  count (2023-12-17 Colossians 1:12-18, 2024-12-15 Ephesians 4:1-6).
- After Theophany both counts read the same week, and a long year goes back to weeks read before: 2025-01-06 to
  2025-01-31 the 15th to the 18th, then the 33rd; 2026-01-12 the 29th.

So the OCU cannot stand on the OCA's proof. Built as its own order at his word (2026-12-17, "do recommended"):
`order: "ocu"` in `lib/calendar/course.ts`, held by `lib/calendar/__tests__/courseOwnOrders.test.ts`. 813 of the 856
days its books print agree (the OCA's order: 684); the 43 others are days a saint's or a feast's reading takes alone,
or the directives print without its Gospel. Two winter windows are named: 2024-12-30 to 2025-02-01, where the 2025
books read again the weeks the 2024 jump had passed over (the last jump it made), and 2026-01-12 to 2026-01-18, where
the 2026 book reads the 29th week; there the course reads the OCA's turn.

## The Church of the Czech Lands and Slovakia's books (read 2026-12-17)

Its yearly "Velký pravoslavný kalendář" (Old calendar), from the Czech publisher's own site (pravoslav.or.cz, no
robots rule): the books for 2025, 2026 and 2027, each from 14 January (1 January, Julian). Read by
`scripts/course-proof/czech.py` into `data/calendar/course-proof-czech.json`: 1,081 days, every reading each day prints,
references only. Against the Russian order, the course gives 673 of the 1,033 days the book prints a course reading.
One rule explains most of the rest, and with it 909 of 1,049 agree:

- The Epistle turns to Luke's weeks with the Gospel. From the Monday after the Sunday after the Elevation both read
  the same week (2025-09-29 Ephesians 4:25-32 with Luke 3:19-22, the 18th; 2025-10-06 Philippians 1:1-7 with Luke
  4:37-44, the 19th), and the Sundays' Epistles follow their Gospels. The Russian Church turns only the Gospel.

What is left (140 days in three years) is the winter and the feasts:

- From the Nativity to the Triodion the books keep their own order, which three years do not reduce to a rule: in
  January they read again weeks left behind in the autumn (2025: the 16th, then the 15th; 2027: the 17th, the 16th,
  the 24th, the 16th again), the Sunday after Theophany beside a Sunday of Matthew's (2025-01-26 the 15th's), the
  29th and 30th weeks the other way about in December 2026, and the 29th and 30th Sundays' Gospels so in December 2025.
- Where Matthew's weeks run out before the turn to Luke (2026), the week between reads the 12th (Mark's first) and its
  Sunday the 17th, the Canaanite woman; the Russian Church the 11th.
- The Church's own feasts read alone: Sts Cyril and Methodius (24 May), St Gorazd (4 September), and the vigil-rank
  feasts the Russian Church reads alone too.
- The books print a Lenten weekday's Vespers lessons, not the Sixth Hour's (so the comparison sets the Sixth Hour
  aside).

So the Czech Church cannot stand on Moscow's proof either. Built as its own order at his word (2026-12-17, "do
recommended"): `order: "czech"`, the Russian order with the Epistle reading the Gospel's week and the Sundays to the
Nativity reading their own week's pair (the 28th week's Sunday the first of Luke's no later Sunday before the
Forefathers reads), held by `lib/calendar/__tests__/courseOwnOrders.test.ts`: outside the winter, 924 of 926 days
agree, the two others named (the Russian order: 699). From 20 December to the Publican, and the one week where
Matthew's weeks ran out before the turn to Luke (2026-09-28 to 10-04), the course reads the Russian order's, and the
picker's line for this Church says "Winter readings may differ" (`winter: "nearest"` in `lib/calendar/churches.ts`;
the words in all 21 languages; his yes on the words is asked with the report). The reader is
`scripts/course-proof/czech.py`, which now also keeps a pericope's further pieces ("Mat 8,18–22; 28– 9,1").

## The Romanian Church's calendar (read 2026-12-17)

Its calendar as the Archdiocese of Iași publishes it (doxologia.ro, a month a page, January 2015 to January 2027;
its robots.txt bars only its admin, search and user paths), gathered by `scripts/course-proof/collect-days.mjs ro`
and read by `scripts/course-proof/romania.py` into `data/calendar/course-proof-romania.json`: 4,036 days. Neither
order fits it (the Greek 2,780 days, the Slavic 2,504): it keeps the Greek order's Sundays and the Slavic order's
weekdays without the jump. Built as its own order at his word ("do recommended"): `order: "romania"`, held by
`lib/calendar/__tests__/courseOwnOrders.test.ts`, 3,876 days agreeing:

- Weekdays by the count alone, Luke when the count reaches the 18th week (2016-10-17, 2024-10-21, 2025-10-06).
- Sundays as the Greek order, each with its own Gospel's Epistle, the ten lepers with the 28th's (every year).
- On the Fathers' Sundays the Sunday's own pair with the Fathers' Epistle and Gospel (John 17:1-13) beside it: the
  Seventh Council's every year, the Fourth's from 2025.
- The turn once the Sunday after Theophany is past; around the feasts the Slavic order's Sundays (the 31st of
  December the Sunday after Nativity, the 7th of January the Sunday after Theophany).
- Named: its feasts read alone (14 dates, St Parascheva of Iași and St Andrew among them); the week of Theophany in
  four years, which reads a week of its own choosing; the winter of 2019's Sundays; Cheesefare Friday's Sixth Hour.

## The Serbian order, Georgia, and the Sundays-only calendars (read 2026-12-17)

- The Serbian Church publishes no day list of its own; a Serbian publisher's (pravoslavno.rs, 2025) gives the
  readings by day, and the Macedonian Church's calendar (mpc.org.mk, 2026) its Sundays. Neither jumps to Luke: the
  weekdays and the Sundays read the count's own week, Luke when it reaches the 18th (2025-10-06; Ohrid's 2026-10-04
  the 18th Sunday). Built as `order: "serbia"` (the Russian turn and winter otherwise), held by
  `courseOwnOrders.test.ts`: 214 of the publisher's weekdays agree (the Russian order: far fewer), the rest its feasts
  read alone and Paschal-season pages that leave out their Gospel; the publisher shows each Sunday's readings on the
  Monday after, so its Sundays are not held. Ohrid's Sunday Gospels all agree but the Prophet Elijah and the
  Forefathers, whose Gospel its calendar leaves unprinted. Serbia's proof rests on a publisher's list: named to him.
- Georgia (orthodoxy.ge, every day of 2026, matching the Patriarchate's own site where it has readings): the Russian
  order's, the retreat to the 11th week and the Gospel's turn to Luke on the same days as azbyka.ru's; the 30-odd days
  apart are its feasts and saints read alone and a few misprints.
- Bulgaria and Jerusalem print their Sundays only (above in the table).

## Finland's and Estonia's calendars (read 2026-12-17)

- Finland (ort.fi, every day of 2025 and 2026; the site has no robots rule): its Triodion keeps the Western Pascha
  (the Publican 2026-01-25, ten weeks before 2026-04-05). Its weekdays read as the Czech Church's do, the Epistle with
  the Gospel's week. Its books changed with 2026: the 2025 book reads each Sunday's own week to the Nativity (the
  widow's son with the Fathers on 2025-10-12, the ten lepers on 2025-12-07) and after Theophany each Sunday's own week
  counted back (2025-01-19 the 30th, 2025-01-26 the 31st); the 2026 book reads Luke's Sundays in the Greek order (the
  sower with the Fathers on 2026-10-11, the rich man on 2026-11-01, the rich young ruler on 2026-11-29, the bent woman
  on 2026-12-06), every one of them. Built as `order: "finland"`: the 2025 rules to the Pentecost of 2025, the Greek
  order's Sundays from the Pentecost of 2026; the winter Saturdays read alone, the Synaxis of the Forerunner alone on
  a weekday, and the Saturday after the Ascension the Ascension's Epistle (both years). Held by
  `courseOwnOrders.test.ts`: 685 days agree, all 91 Sunday Gospels; the 14 named are misprints, Epistles left
  unprinted and the Cheesefare lessons printed in part. Its 2026 winter reads the Epistle a week behind the Gospel
  from Theophany to its Triodion, as 2025's does not: one winter, no rule, so the course turns both together there and
  its picker line says "Winter readings may differ", as the Czech line does. The Czech order agrees on 237 fewer days.
  Not yet seen: a year whose count passes the 17th week before the turn to Luke (2027, on its early Pascha): the course
  reads Matthew's 11th week there, as the Russian Church does; its 2027 book will show.
- Estonia (eoc.ee, every day of 2025 and 2026; its robots.txt bars only its shop's and admin paths): the Greek order,
  with two days of its own that both years keep: the Synaxis of the Forerunner read alone on a weekday, and the
  Saturday before the Forefathers reading Luke 14:1-11, keeping Luke 13:18-29 for the Saturday before Nativity (the
  Greek order reads it on both). Built as `order: "estonia"`. Held by `courseOwnOrders.test.ts`: 692 days agree; the
  23 named are its saints read alone (St Isidore and the martyrs of Yuryev, the Chains of St Peter, St Anthony and
  others) and its pages' errors (2 to 5 October 2025 print other weeks' lessons). The plain Greek order agrees on 688,
  the Slavic on 651.

## The Russian order's Sunday after Theophany (mended 2026-12-17)

Reading the Czech books against the Russian Church's own days for January 2025 (azbyka.ru) showed a gap in the Russian
order, which is live on the website for Old calendar readers: on the Sunday after Theophany the course gave that
Sunday's pair alone, and the Russian Church reads the Sunday's own beside it once the course has turned: the 31st's
(2014-01-26, 2020-01-26, and its 2025 service notes for 2025-01-26), Zacchaeus' on his own Sunday (2026-01-25, where
the Paschal table answered alone and the Sunday after Theophany's pair was missing). The proof had not seen it
because it holds the course's readings within the Church's, not the other way. Mended on the branch in
`lib/calendar/course.ts` and `dayReadings`, and held both ways by `lib/calendar/__tests__/courseProof.test.ts`. Where
the course has not turned, azbyka.ru's reckoning gives the Publican's Gospel four weeks early (2017-01-22,
2027-01-24, 2028-01-23), which no service notes confirm, so the course still reads the Sunday after Theophany's
alone there. No reader sees the change before 2031: the Sundays after Theophany of 2027 to 2030 have not turned, and
the next that have are 2031-01-26 (Zacchaeus' own), 2032-01-25 (the 29th's), 2042-01-26 and 2043-01-25. So it waits
for the next push the website takes at his word, with nothing urgent in it.

## The Church setting as built (2026-12-17, at his yes: "Yes to the picker")

- The list: `lib/calendar/churches.ts`, the 24 by their own names in the order of the alphabet, each with its calendar,
  its order of the course and its proof (its own list, a sister Church's of the same order and calendar, or none yet).
  All 24 have one (2026-12-17): their own, or a sister Church's of the same order and calendar (the table above).
- The picker: "Your Church", first in Settings' calendar (`components/settings/ChurchRow.tsx`; the drawing and its
  reasons are `docs/plans/v2.1/church-picker/`). Shut: it shows nothing while `CHURCH_SETTING_OPEN` is false, and
  `lib/calendar/__tests__/churches.test.ts` refuses it open while any Church lacks its proof.
- The readings: the chosen Church's order reaches every place that reads the day (`readingsOptionsFor(style, order)`
  in `lib/calendar/orthodox.ts`, the order from `lib/calendar/churchChoice.ts` and `useCourseOrder`); a Greek-order
  reader is given the course in the Greek order instead of the OCA's list. While the setting is shut every reader has
  the Slavic order, so nothing a reader sees has changed.
- Open on the branch at his word, 2026-12-18: "Open the setting" (`CHURCH_SETTING_OPEN`). Every Church has its proof,
  and Finland's Western Pascha reaches the feasts, the fasts and the seasons (step B, below). The Churches' names and
  the picker's lines are in all 21 languages. Walked on a phone the same night: choosing the Finnish Church closes the
  sheet, keeps the Church and the New calendar, and the calendar gives 16 February 2026 as Lent's strict first day and
  6 April as Bright Monday, where a reader with no Church chosen has Cheesefare week and Holy Monday. To the website at
  his word, 2026-12-18: "Put it live": its 22 commits taken alone onto main (7c2b078d4, the web build and every check
  passed, apps-compat: every store build still served), then main merged back into the branch (no file changes). Seen
  live at 01:09:14 UTC and walked on the live site with the same answers. The apps take it with the next store builds.

## Step B: Finland's Pascha through the whole app (built 2026-12-17, his "Yes to both")

The daily course already read Finland's on the Western Pascha; everything else that counts from Pascha counted from
the Orthodox one for every reader, so a Finnish reader would have seen the course on one Pascha and the fast on
another. Now one rule says which Pascha a reader keeps, `paschaReckoningFor(order, calendar)` in
`lib/calendar/pascha.ts`: the Western for Finland's order on the New calendar, the Orthodox for every other order and
for anyone on the Old calendar (which reckons Pascha by the Julian Paschalion). A component reads it live with
`usePaschaReckoning()` (`lib/calendar/useChurch.ts`), code outside React with `readPaschaReckoning()`
(`lib/calendar/churchChoice.ts`); on the server and in the first frame it is the Orthodox, as the order and the
calendar are, so the export and the website's first render are unchanged.

It reaches: the fasts (`fastingStatus`, the month grid, the fasting tracker, the journal's day lines), the seasons
and their colours (`currentSeason`, the candle, the desktop's and the Plus window's colour), the movable Sundays'
names, the Pascha countdown and the greeting, the tone of the week, Today (its day, and its lead on a movable great
feast), the prayers (the season's suggestions, the fast, the prostrations, the Saturdays of the Souls), the chants due,
the plans' Holy Week, the reading room's season and featured book, and the home-screen widget, whose table carries a
third side, "west", on the days it differs (240 of 400), read by the Android and iOS widgets from the next store builds
(a build from before 2.1 reads the New calendar's side for a Finnish reader, as it does today). Held by
`lib/calendar/__tests__/paschaReckoning.test.ts`: the 2026 dates (Clean Monday 16 February, Palm Sunday 29 March,
Bright Monday 6 April, the Apostles' fast from 1 June), and a guard that fails on any place a reader sees that calls
`orthodoxPascha` itself or a Paschal function without the reader's Pascha (proved by planting one).
`PASCHA_FOLLOWED.western` is true, so nothing but his word keeps the Church setting shut.

Where the Orthodox Pascha stays, named: what the server works out, since the Church is kept on the device and not the
account: the fast and weekly letters, the "kept Great Lent" badge and the season's frames. Keeping the Church with the
account needs `profiles.calendar_tradition` widened, a migration that waits for his yes to its SQL. The shop's feast
drops and the admin's release days are the house's own dates, not a reader's calendar.
Not yet seen in a Finnish book: a year whose count passes the 17th week before the turn to Luke (2027, on its early
Pascha); the course reads Matthew's 11th week there, as the Russian Church does.

## Open for him

- The picker's drawing, for his yes (from the app's own sheet, phone first).
- Shipping: answered, 2026-12-17: "All at once". The setting goes to the website with all 24 Churches together, once
  every one has passed its check; until then the work lands on the branch, Church by Church.
- The Churches whose books keep an order of their own: answered, 2026-12-17: "do recommended". Each one's proved
  rules are built as its own order; where a book's winter weeks follow no rule, the course reads the nearest order's
  and the Church's line says so. Built for the OCU, the Czech Lands and Slovakia, Romania, Serbia, Finland and
  Estonia (above); every Church now has its proof.
- The two lines that say "Winter readings may differ": answered, his yes to the Czech line (through the overseer)
  and "Yes to both" (Finland's line, and step B), 2026-12-17.
- Opening the setting: answered, 2026-12-18: "Open the setting", then "Put it live": on the website as 7c2b078d4; the
  apps with the next store builds.

An Old calendar reader's day on the branch, Thursday 17 December 2026 (4 December): the day's own Epistle and Gospel,
then St Barbara's, as azbyka.ru gives them (`jurisdictions/old-calendar-2026-12-17.png`). On the website today the
same reader is shown St Barbara's pair alone, with the line "The daily course readings ... are not in Purify yet."
