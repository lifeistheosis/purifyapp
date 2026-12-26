# Measuring Plus after two changes (the fifty, 42 and 43)

His yes of 2026-12-14 to the fifty's 42 ("the Plus pill ... quieter on the screens for reading ... Fewer
views, so measured") and 43 ("Plus after the one-bar change ... compare two weeks before and after").
The figures themselves are his and stay out of this public repository: they are read with
`node scripts/owner-report.mjs --json` and given to him in the chat.

## What changed, and when

- **43, the website's phone bar.** Plus left the phone's bar for the menu on the main web on
  2026-12-11 (`715a3c6ec`, deployed with `984d9adc5`). Two weeks after: 2026-12-25.
- **42, the apps' pill on the Bible and Prayers.** The selling pill is the quiet graphite there (built on
  the branch for 2.1); Today, Discover and You keep the silver. It starts the day the 2.1 store builds are
  served, and is read two weeks before that day against two weeks after.

## What is compared

- Plus started on the website (the digest's `plus.bySource.stripe`) and in the apps
  (`google`, `apple`), at each window's ends.
- The Plus sheet opened from the pill, the `general` lock (lib/analytics/lockCounting.ts), per day.
- Visitors and new accounts per day (the digest's `daily`), so a busier fortnight is not read as the
  change's doing.

## What it can say

At Plus's volume on 2026-12-14 (a few dozen subscribers, a handful started on the website), a two-week
window cannot tell a change's effect from chance. The comparison is made and given to him as it is; the
decision rests on the design, and the windows are read again when the numbers are larger.
