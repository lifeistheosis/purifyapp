# Hand-over: Admin, 2026-12-26

Written by the chat that drew Traffic on a phone (session_01VuYTwcN5ZBQF9L4cu5EJE1). **It put no app code on the branch**, and nothing went to the website.

## Done

- **Traffic on a phone, drawn:** `docs/plans/v2.1/traffic-phone/`, with the pictures, the reason for each choice, where today's seven views go, and every check. On his page as an ask, `traffic-phone`, with before and after.
- **Live from before:** the Email page, taps counted for each email, the new Catalogue and Stock, the phone's fixes.

## Open

| What | Whose | The next step |
|---|---|---|
| Traffic on a phone | His yes | After the final build of December 29: `chart-days.patch`, then `draft.patch`, both in the plan's folder. Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it. It changes the bar on all 15 admin pages on a phone at once |
| Traffic's names run into each other, live today | The Overseer: December 26's small push | `tab-names.patch`, with its test |
| The chart's line runs one day ahead, live today | This section, after December 29 | `chart-days.patch`, with its test. It can land without the drawing |
| Money's "This month" touches "30 days" by 4 px at 360, live today | This section, not begun | Small. Not seen at 390 or 412 |
| With the eye on, some figures can still be read, live today: Traffic's Overview, Map, Sources, Onboarding and Screens | This section, not begun. The drawing hides them on Now and Where from | The rule "BLUR FOR EVERYTHING" in `app/admin/admin-theme.css` misses rows that are not a list or a paragraph, such as `HorizontalBars`. Money, Content and the shop use the same rows and were not looked at |
| New readers and In use | This section, once he has said yes to Traffic | A drawing for each. Until then they keep today's insides |
| The leaderboard, the gift's email, why members leave | This section, next, each a drawing first (his notes 36, 6 and 8) | `docs/plans/his-notes/all-in-2026-12-25.md` says what he has settled |

## What misleads

- **The admin is not in the app's export.** Draw it on `next dev` at `/admin/shell-preview`: the real admin, its reads answered by made-up figures (`sample.mjs`). A real figure never goes into a picture: the repository is public.
- After `next dev`, run `rm -rf .next && npx next typegen`, or the types fail on what it left behind.
- **The map tells a double tap by the clock.** A test that freezes the clock sees every second tap as a double one. Let it run (`page.clock.install`).
- A tap within half a second of a flick only stops the flick. That is the browser's, on any page.
- `.adm-topbar` and the admin's headings have rules that beat a class. Measure what is drawn, not what the class says.
- **A link in an email goes through `/go/`**, which sends a reader on only to a page of ours (`lib/links/go.ts`).

More: `docs/handoffs/admin-panel.md`, `docs/plans/v2.1/admin-next/`.
