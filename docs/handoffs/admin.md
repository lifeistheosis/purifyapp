# Hand-over: Admin, 2026-12-26

Written by the chat that drew Traffic on a phone and the leaderboard (session_01VuYTwcN5ZBQF9L4cu5EJE1). **It put no app code on the branch**, and nothing went to the website.

## Done

- **Traffic on a phone, drawn:** `docs/plans/v2.1/traffic-phone/`. He said yes on his page on 2026-12-26.
- **The leaderboard, drawn** (his note 36): `docs/plans/v2.1/leaderboard/`, with the pictures, the reason for each choice, the SQL of its two tables and what proves it. On his page as an ask, `leaderboard`.

## Open

| What | Whose | The next step |
|---|---|---|
| Traffic on a phone, to build | This section, once the final build of December 29 is cut | `chart-days.patch`, then `draft.patch`, both in the plan's folder. Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it. It changes the bar on all 15 admin pages on a phone at once |
| The leaderboard | His yes to the drawing, on his page; his yes to the SQL, typed in the Overseer's chat | The recording first, since a day not recorded cannot be had later. Then the page: its `draft.patch` goes on top of Traffic's two. Its README, "For whoever builds it" |
| Traffic's names run into each other, live today | The Overseer: December 26's small push | `docs/plans/v2.1/traffic-phone/tab-names.patch`, with its test |
| The chart's line runs one day ahead, live today | This section, after December 29 | `chart-days.patch`, with its test. It can land without the drawing |
| The email that goes with a gift of Plus (note 6) | This section's next chat: a drawing first | Designed in `lib/email/` itself. It says when the gift ends and that nothing is charged. The box as it opens: `docs/plans/gift/img/opened.jpg`. Today `app/api/admin/gifts/route.ts` keeps the gift and sends nothing |
| How a reply gets its reason, and why members leave (note 8) | The same chat, after it: a drawing first | The bars are drawn already in `docs/plans/v2.1/admin-next/`. What is missing is how a reply in Messages is given its reason |
| New readers and In use | This section, after Traffic is built | A drawing for each. Until then they keep today's insides |
| The panel's older halo: the switch's chosen part, Home's days and bars, the map's busiest countries | His word, with the next admin drawing | It is his pick of 2026-10-30, and "No spotlight, no glow" is newer. The tokens `--adm-lit`, `--adm-lit-soft`, `--adm-glow` and `--adm-heat-hot` in `app/admin/admin-theme.css`; a test holds the glow (`lib/admin/__tests__/dailyParts.test.ts`). The leaderboard's patch takes it off the bar at the foot alone |
| With the eye on, some figures can still be read, live today | This section, not begun | The rule "BLUR FOR EVERYTHING" in `admin-theme.css` misses rows such as `HorizontalBars`. Traffic's drawing hides them on Now and Where from. Onboarding and Screens do not, and Money, Content and the shop were not looked at |
| Small: Money's "This month" touches "30 days" at 360; three pairs of text sizes half a pixel apart in `components/admin/parts.tsx`; the search finds only the side he is on (Operations or Owner) | This section, not begun | Each by itself, or with the next page drawn |

**For other sections:**

- **Any new table names the server's rights in its SQL** (`grant ... to service_role`). Since October 30, 2026 Supabase can give a new table to nobody, our own server included. Ours still did it by itself on December 16, so nothing is broken. How it is worded and proved: `docs/plans/v2.1/leaderboard/recording.sql` and `prove.sh`.
- **The App Store does not find Purify** for fifteen words in Romanian, Serbian, Bulgarian, Greek and Georgian, which the app speaks. The words are in the leaderboard's README, for whoever next writes the store's listing.

## What misleads

- **The admin is not in the app's export.** Draw it on `next dev` at `/admin/shell-preview`: the real admin, its reads answered by made-up figures (`sample.mjs`). A real figure never goes into a picture, nor another app's name: the repository is public.
- After `next dev`, run `rm -rf .next && npx next typegen`, or the types fail on what it left behind.
- **The map tells a double tap by the clock.** A test that freezes the clock sees every second tap as a double one. Let it run (`page.clock.install`).
- `.adm-topbar` and the admin's headings have rules that beat a class. Measure what is drawn, not what the class says.
- An owner's page belongs in a branch of its own in `AdminShell.tsx`, never in `COMPONENTS`: `lib/admin/__tests__/rail.test.ts` reads that list as the pages everyone can reach.
- **Apple's search feed refuses quick questions** (403, an empty body). One at each heartbeat is safe.
- **A link in an email goes through `/go/`**, which sends a reader on only to a page of ours (`lib/links/go.ts`).

More: `docs/handoffs/admin-panel.md`, `docs/plans/v2.1/admin-next/`.
