# Baton: the first steps and the week's card (Updates, second builder)

December 27, 2026. The job is closed; nothing is running and nothing waits on this chat.

## Done, all as patches in `docs/plans/v2.1/desktop/first-steps/`

Lay them in this order. App code stays off the branch until 2.1's final build is named.

| Patch | What it is | Where it stands |
|---|---|---|
| `first-steps.patch` | A new reader's first steps, with a computer's own way | Edgar's yes; the checker's yes, together with the week's card. In round 2 |
| `today-week.patch` | The week's card and the reminders on the website's Today | Edgar's yes to the card (06:53 UTC, typed in the Overseer's chat). Mended at `d29ac598d`. In round 2; **the checker looks at the mended one** |
| `after-check.patch` | Tests that hold the mends, five small ones, Nicaea's picture out | Ready. **Not named in `round-2.json` yet, and no checker has seen it** |

## Open, and whose

- The Overseer: name `after-check.patch` in the round, after `today-week.patch`, or keep it for the next.
- Round 2's checker: both of the above. Its two points on the card (a reader of months; the app's Back to Today) are mended, with tests that failed before.
- Edgar: his yes to the push itself. Nothing else.
- Later, not begun: tests of the card's own wiring and its css (`WeekOnToday.tsx`; the checker broke 36 things there and 16 were caught before the mend). `firstStepsWalked.test.ts` has the stand-in page such a test needs.
- Small and left, each written in the README: the x comes before Begin for a keyboard; a day's large icon is soft at 2560 wide; Today moves 51 px for everyone on a phone (note 21).

## What misleads

- `IS_STATIC_EXPORT` is false in every client module, the apps' too. In the browser ask `isNativeClient()`.
- The day a step was kept says nothing of who is in a first week: a step is kept in silence by reading its page. `inTheirWeek` and `WEEK_HOLD_PREPAINT` hold the same rule and must change together; a test compares them.
- Whoever answers in the old welcome has no `plan`, and so no card on the website: with `FIRST_STEPS_SHARE` at 0.5 that is half of new readers.
- `check.mjs` fails "Glory to God." by its "mirror" mark. It stands in the middle; Arabic's letters are spaced otherwise.
- In a tree laid without `docs/`, `readerMap.test.ts` fails: it reads `docs/plans/reader-map.json`.
- The apps' build needs the shop's stand-in; its `out/` has one page only, and every address must be served with it (`in-app.mjs`).

## Not checked

A real phone, Safari, Firefox, and signing in with Google or Apple.
