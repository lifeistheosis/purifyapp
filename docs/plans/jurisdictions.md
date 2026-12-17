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

## The plan, in the order it depends

1. **The daily course, worked out by Purify (the fix for the line).** The Epistle and Gospel of every day counted
   from Pascha, as the Church's tables set them: the weeks after Pentecost, the jump to Luke after the Exaltation,
   the Sundays before and after Nativity and Theophany, and the weeks that are skipped or read again before the
   Triodion as Pascha moves. References only, from public-domain printed tables, never new text. Proved day for day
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

## Open for him

- Which Churches first. His list was cut off at "(i.e".
- Step 1 in 2.1 (the Old calendar readers see the line now) or the update after.
