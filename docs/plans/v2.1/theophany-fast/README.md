# The fasts of January, for 2.1

**Held.** It is doctrine: nothing below goes on the branch before his priest's word and Ven's own yes, both typed in the
chat that puts them in: since December 28 the Overseer's, so that he need not open another (before: "The fast at
Theophany", session_01VuYTwaTALkDZfRoD8cYXi7, which made all this). The page for his priest is `priest-page.mjs`, and every
Church's words with their links are in `sources.json`. The rows are A2, A4 and A5 of
`docs/editorial/fasting-rule-matrix.md`. The page's other six questions stay questions: nothing is made for them.

## What is wrong, and the mend

| Question | The day | Our calendar today | The mend | Its next day |
| --- | --- | --- | --- | --- |
| 1 | January 5, the Eve of Theophany | "No fast" | Strict fast; wine and oil on a Saturday or Sunday | New: January 5, 2027. Old: January 18 |
| 2 | January 6, Theophany, on a Wednesday or Friday | "Wednesday fast", wine and oil | Fast-free | New: January 6, 2027. Old: January 19, 2028 |
| 3 | December 20 to 24, on a Saturday or Sunday | "Fish allowed" | Wine and oil | Old: January 2 and 3, 2027. New: December 23, 2028 |

The apps carry their own calendar, so all three have to be in the builds he sends to the stores. **Builds 121 and 42, of
December 28, are made without them.** If both words come by December 29, both builds are made once more with them.

**Why these.** The Churches of America, Greece and Cyprus and the Bulgarian Patriarchate print January 5 as strict, without
wine and oil. The Metropolis of Ilia, in Greece, adds that on a Saturday or Sunday oil is taken. No Church we read prints a
fast on January 6, and the Typikon frees it by name on a Wednesday or Friday. On December 20 to 24 the American list and
the Typikon say the same thing in the same words: no fish, even on a Saturday or Sunday.

**The risk.** The Russian Typikon allows oil and wine on January 5, so a reader of that tradition meets a stricter day
than their own calendar's. The Orthodox Church in America does not name January 6.

## The two patches

- `january-5-and-6.patch`: questions 1 and 2. In `fastingStatus()` (`lib/calendar/orthodox.ts`) the two rules stand right
  after the Twelve Days and before the weekly fast, which used to answer for them.
- `december-20-to-24.patch`: question 3. One condition: the weekend's fish no longer comes before the last days.

They go in together, or either alone, in either order. Each carries its tests, which fail on today's code, and its words
in all 21 languages. `days.md` lists every day that moves from 2026 to 2036, on both calendars; no other day does.

The last days' line lost its "Dec 20 to 24" apart from this, on 2026-12-26: a plain fault, thirteen days off for an Old
Calendar reader. It is on the branch, and question 3's patch stands on it.

**If his priest says otherwise.** Oil and wine on January 5 on every day: `theophanyEve` becomes `wine-oil`, with the
weekend's title and "The Eve of Theophany." under it. No to January 6: its own block, its two lines a language and its
tests come out. No to question 3: its patch stays here.

## What else reads the fast

Looked at one by one, and each follows by itself: Today, the calendar and its marks, the Fast screen, the prayers it
suggests, the journal's page, the Kitchen's dishes, and the table the widgets are given (made on the phone the next time the
app opens). Two needed care:

- **The streak on the Fast screen.** A past fast left unmarked ends a streak, and the app called January 5 "No fast" with no
  way to mark it. So a reader who updates after it would lose their streak for a day we told them was free. Through January
  2027 the eve left unmarked lets the streak go on; marked, it counts; from 2028 it is a fast like any other
  (`letPass`, `lib/fasting/streak.ts`). A January 6 marked kept on the old version counts one day less.
- **The Sunday letter.** It prints each day's fast from the website's own code, by the New Calendar, and goes out by itself.
  The letter of January 3 covers both days. So the website needs the first patch before that Sunday, not only the apps.

The fasting companion's letters read the same rules and are switched off.

## How it lands

1. His typed yes, with his priest's word, goes into `docs/history/guardrails/his-words.md`.
2. `git apply` the patch or patches (`git apply -3` when a newer line beside one stops it), then typecheck, the unit tests and lint, and push to the branch.
3. The rows of the matrix are marked mended, with the date.
4. The build of December 29 takes it. The website has it before January 2 for question 3, and before January 3 for the other two.

## Checked, 2026-12-26

With both patches in: 0 type errors, lint clean on the changed files, all 18,684 unit tests, and the Android export and the
website build. Each patch alone, and in each order, on the tests of every folder that reads the fast. Seen in a browser on a phone's size with the clock set to January
2, 5, 6 and 18: the Fast screen, the calendar and Today, and the first two in German and Arabic.

**Not checked:** the iOS export, a widget on a real phone (its table is, by tests), and the new words by a native speaker of any language but
English. They are built from the words each language already has here.
