# Your Church: the picker in Settings (drawn for his yes)

His word, 2026-12-17: "add all" (every Church in the Church setting), then "All at once" (it ships with all 24 together,
once each has passed its check). The plan is `docs/plans/jurisdictions.md`, step 2.

**His yes**, 2026-12-17: "Yes to the picker". Built on the branch the same day from `held.patch`, shut: the row shows
nothing while `CHURCH_SETTING_OPEN` (`lib/calendar/churches.ts`) is false, and `lib/calendar/__tests__/churches.test.ts`
refuses it open until every Church has its proof (its own list, or a sister Church's of the same order and calendar).

## What it is

A first row in Settings, The calendar: **Your Church**, with one quiet line, "The day's readings, as your Church reads
them." Under it the chosen Church by its own name. A tap opens the house's sheet with every Church, each by its own name
with the calendar it keeps under it, the reader's own lit with its check. One tap chooses: the sheet closes, and
"Calendar you follow", the next row, becomes that Church's calendar. The reader can still change that row after, for a
parish that keeps the other calendar.

What choosing changes, when it ships: the order of the day's Epistle and Gospel (the Greek order for the Greek
Churches, the Slavic for the others; `lib/calendar/course.ts`), and the calendar. Saints and fasts follow the calendar
as they do now.

## Each choice, and why

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| The row is first in The calendar, above "Calendar you follow" | The Church decides the calendar, so it comes before the row it sets | One place to say which Church is yours; the calendar under it follows |
| The row shows the Church's name only | The calendar is the next row's; shown twice it would say one thing twice (each thing once) | Reads at a glance |
| One quiet line: "The day's readings, as your Church reads them." | Says what choosing does, in one plain sentence (the text standard) | No guessing what it changes |
| The house's sheet, rows as the languages' sheet draws them | The app's own sheet (Back, Escape, the scrim and its close button close it), 44px rows, the chosen one in the house's fill with its check, placed mid-sheet as it opens | Familiar, and one tap |
| Every Church by its own name, in the order of the alphabet | The list takes no side where Churches are in dispute (Ukraine's two, Ohrid) | Finds their Church by the name it uses |
| The calendar under each name ("Old calendar"; Finland and Estonia "New calendar · Western Pascha") | The one fact that sets Churches apart in what the app shows | Knows what the choice sets before tapping |
| "No Church chosen" first | A reader who does not want to choose keeps what the app does today | Nothing forced |
| No pictures, flags or pills | A flag takes a side; destinations are rows, not pills (his rule) | A calm list |
| All in DM Sans, the app's own tokens | The house's type and colours on every palette | Looks like the rest of Settings |

## Checks

- checkMock on the calendar section and on the open sheet, phone (390) and computer (1366), every worn palette, with
  the pixels pass: no failure, nothing left unmeasured.
- The pictures are from the native export (the gate's export, `scripts/gate/export.mjs`, of the branch at bf260e266
  with this change), served as the phones' shells serve it.
- The by-eye list: built from the app's own pieces (the Settings row, the house's sheet, the language sheet's rows);
  the Church icon from `components/ui/icons`; no Plus; plain words; new lines in the house voice, in English. The
  Churches' names and the six new lines are to be put into the app's other languages before it ships.
- The unit tests of the calendar, the languages and Settings pass with it (468).

## Pictures

- `phone-both.jpg`: the phone, Settings and the open sheet side by side.
- `phone-settings.jpg`: Settings, The calendar, with the Church of Greece chosen.
- `phone-sheet.jpg`: the sheet open.
- `computer-sheet.jpg`: the same on a computer.

`held.patch` is the change, held off the branch until his yes.

## The winter line (2026-12-17, for his yes)

**His yes to the Czech line**, 2026-12-17, passed on by the overseer: yes to the Czech line, "Winter readings may
differ". **His yes to Finland's line**, 2026-12-17: "Yes to both" (Finland's line, and step B of
docs/plans/jurisdictions.md).

At his "do recommended", two Churches' books keep winter weeks (Theophany to the Publican) that no rule found
explains: the Czech Lands and Slovakia's (three years of books) and Finland's (its 2026 winter only). The course reads
the nearest proved order's there, and their line under the name says so, after the calendar: "Old calendar · Winter
readings may differ" and "New calendar · Western Pascha · Winter readings may differ".

| Choice | Why | What it does for the reader |
| --- | --- | --- |
| Three words more on the line already there | Each thing once: the line that says what a Church keeps is where this belongs; no new row, mark or note | A reader of either Church knows, before choosing, that some winter days may not match the parish's book |
| "may differ", not a count of days | Plain and true: some winter weekdays differ, most do not | No alarm, no false promise |
| Only these two Churches | Every other Church's winter follows its proved rule (`courseOwnOrders.test.ts` holds that only these two carry it) | The rest stay as calm as before |

The pictures are the app itself on a phone (390), the setting opened on a local copy for the picture only (it stays
shut on the branch), and checkMock passed on the open sheet with the pixels: `winter-line-czech.jpg`,
`winter-line-finland.jpg`. Finland's line wraps to a second line at phone width, as the longer names do.
