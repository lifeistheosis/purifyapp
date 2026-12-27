# Traffic on a phone, built for the website

**State: the checker's eight are mended, December 27, 2026; the last proof is running.** Its word is in `check.md`. Beside the rounds of `../README.md`. It is `../../traffic-phone/chart-days.patch` and then `../../traffic-phone/draft.patch`, whole, with nothing added. Built in a copy outside the repository; no app code of it is on the branch.

**To lay it on:** `git apply --3way docs/plans/v2.1/desktop/traffic/traffic.patch`. It takes the place of the two drafts: lay this one alone. It shares no file with the gift's patch, and lies on the branch and on round 2 alike.

**What he sees on a phone:** a bar with the page's name, the eye, the search and the bell on all 15 pages of the admin, and its views as one quiet row of names under it. Traffic's seven views are four: Now, Where from, New readers, In use. New readers and In use keep today's insides, as agreed. On a computer nothing is meant to change, and the two things that do are below.

| File | What it is |
|---|---|
| `before-after.jpg` | Traffic today and with the patch, on a phone. Every figure is made up |
| `other-pages.jpg` | Two of the other pages, Orders and Messages, the same way |
| `pages.mjs` | Every view of the 15 pages: on a computer before and after, the frame on a phone, every control tapped. Its head says how |

## Checked

| What | How it went |
|---|---|
| Types, the whole unit suite, lint, the website's build | 0 errors; 18,845 tests pass and none fails; no lint error and no warning in any file of the patch (the one error lint gives is in `../first-steps/roads.mjs`, not of this patch); it builds |
| The frame on all 43 views of the 15 pages, at 360, 390 and 412 | `checkMock` with pixels passes on the seven palettes. No page wider than the screen, one heading, the bar's three buttons at least 44, no name cut |
| Every control of every view tapped, at 360, 390 and 412 | 3,080 taps. Each did its work, but for Revenue with one fold open (below). Twelve did nothing to be seen, and rightly: "Refresh" with the same figures, a link that opens outside the page, "Open Services" on Services |
| A computer's admin, before and after: 129 screens (1024, 1440, and 1280 in light), 32 of the admin's own preview pages, the bell, the search, the map | The same in every pixel, but for the two differences below. In the markup some names of classes changed, with the same drawing (`text-left` is now `text-start`, `ml-1` is `ms-1`) |
| The plan's own `walk.mjs` | All 85 steps |
| The plan's own `draw.mjs check` | Every check, on five palettes |
| `apps-compat.mjs` | Passes for 1.9 and 2.0. No file they stream and no route is touched |

**Two things change on a computer, both meant:**
1. The Overview's chart put its line one day too far along. That is `chart-days`, a mend of its own.
2. On Traffic's live map, a click on a point always opens that point's own reader. Today the nearest one answers, and where points lie close it can be another: 10 right of 12, and 12 of 12 with the patch.

## Not checked

His own phone, the iPhone's own engine, a screen reader. His real figures: every table was empty but for Traffic's made-up sample, so the other pages were seen with no orders, no messages and no readers in them. What opens from a control was tapped on Traffic alone; on the other pages each control was tapped once and what it opened was looked at, not tapped through.

## Seen, and left

- **Money, Revenue:** with the fold "All the money by month" open, the page is 404 wide at 360 and 390, and the bottom bar's buttons are then hard to reach. The live admin does the same today. It wants its own small mend.
- **Money:** "This month" stands close against "30 days". The drawing's own README says so.
- **The eye** leaves some figures readable, as it does today.
- **Goals, Revenue, Subscriptions and Costs** light no name in the row: they are folds inside another view, as today.

## Every file it touches

- **The frame:** `components/admin/AdminShell.tsx`, `PhoneFrame.tsx` (new), `ActivityFeed.tsx`, `AttentionStrip.tsx`, `TabSearch.tsx`, `parts.tsx`, `lib/admin/pages.ts`, `app/admin/admin-theme.css`.
- **Traffic:** `components/admin/traffic/TrafficPhone.tsx` (new), `components/admin/tabs/TrafficViews.tsx`, `components/admin/map/HeatMap.tsx`.
- **The chart's day:** `components/admin/daily/parts.tsx`.
- **Tests:** in `lib/admin/__tests__/`: `dailyParts`, `railFigures`, `ssmLook`, `trafficPhone` (new).

No `app/globals.css`, no word in `lib/i18n/messages`, no route, no database.
