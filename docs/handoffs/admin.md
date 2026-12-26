# Hand-over: Admin, 2026-12-26

Written by the chat that drew the gift's email and why members leave (session_01VuYTwdcTXhxBimiov2Z5rg), and brought up to date by the one that drew the gift's box again (session_01VuYTwaQNAeBpmBD5ZWoF2J). **Neither put app code on the branch.** No email was sent, no gift was given, and nothing went to the website.

## Done

- **The gift's email, drawn** (note 6): `docs/plans/v2.1/gift-email/`, `75f222364`. It holds the email, and his step that shows it before it goes. On his page: `gift-email`.
- **The gift's box, drawn again,** and its picture in that email: `docs/plans/v2.1/gift-box/`. He asked for it on December 26 ("lets redesign that animation"). On his page with the email: `gift-email`.
- **Two faults of today's gift, found on the way, are in 2.1** (by Updates, `62bf6f05f` and `b2ed1b1ab`): in the apps the box never opened on Today, and "Your plan" said that a gift renews.
- **Why members leave, drawn** (note 8): `docs/plans/v2.1/leave-reasons/`, `9e5b2d8e1`. One tap in Messages gives a reply its reason, and Money counts them. On his page: `leave-reasons`.

## Open

**To build once the final build of December 29 is cut, each at its own yes.** All six patches go on together, Traffic's two before the leaderboard's and the gift's email before its box (tried on `37cbc673a`). Each README says how. Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it.

| What | His yes | The next step |
|---|---|---|
| Traffic on a phone | Given, December 26 | `docs/plans/v2.1/traffic-phone/`: `chart-days.patch`, then `draft.patch`. It changes the bar on all 15 admin pages on a phone at once |
| The gift's email, and its box | To the drawing of both, on his page; to the email's words, typed in the Overseer's chat | `gift-email/draft.patch`, then `gift-box/draft.patch`. No SQL. The old box goes to the Vault that day (`gift-box/README.md`) |
| Why members leave | To the drawing: given, December 26. Its SQL still waits for his typed yes, in the Overseer's chat | `leave-reasons/draft.patch`, and `reasons.sql` into the migrations' folder |
| The leaderboard | The same | The recording first, since a day not recorded cannot be had later. Then `leaderboard/draft.patch`, on top of Traffic's two |

**The rest:**

| What | Whose | The next step |
|---|---|---|
| **A gift's days are lost when the store next writes,** live today: at the renewal of a member who pays, and on the last day of one who is leaving | His word to begin. It touches billing | Each event from the store writes its own last day over the row (`lib/billing/webhookGrant.ts`). Tried for both. `docs/audit/findings.yaml` first. Until then, a gift to a member is given after their paid time |
| Traffic's names run into each other, live today | The Overseer: December 26's small push | `traffic-phone/tab-names.patch`, with its test |
| The chart's line runs one day ahead, live today | This section, after December 29 | `chart-days.patch`, with its test. It can land without the drawing |
| New readers and In use | This section, after Traffic is built | A drawing for each. Until then they keep today's insides |
| The panel's older halo: a switch's chosen part, the open request in Messages, Home's days and bars, the map's busiest countries | His word | It is his pick of 2026-10-30, and "No spotlight, no glow" is newer. The tokens `--adm-lit`, `--adm-lit-soft`, `--adm-glow` and `--adm-heat-hot` in `app/admin/admin-theme.css`, and `.lit` in `components/admin/needed/needed.module.css`; a test holds the glow (`lib/admin/__tests__/dailyParts.test.ts`). Note 8's pictures leave it out, and its patch does not take it off. The leaderboard's takes it off the bar at the foot alone |
| With the eye on, some figures can still be read, live today | This section, not begun | The rule "BLUR FOR EVERYTHING" in `admin-theme.css` misses rows such as `HorizontalBars`. Traffic's drawing hides them on Now and Where from. Onboarding and Screens do not, and Money, Content and the shop were not looked at |
| Small: Messages shows our whole letter quoted under a reply by email, and a request's number twice on a phone; Money's "This month" touches "30 days" at 360; three pairs of text sizes half a pixel apart in `components/admin/parts.tsx`; the search finds only the side he is on (Operations or Owner) | This section, not begun | Each by itself, or with the next page drawn |

**For other sections:**

- **Any new table names the server's rights in its SQL** (`grant ... to service_role`): since October 30, 2026 Supabase can give a new table to nobody, our own server included. How it is worded and proved: `leave-reasons/reasons.sql` and `prove.sh`.
- **The App Store does not find Purify** for fifteen words in Romanian, Serbian, Bulgarian, Greek and Georgian, which the app speaks. The words are in the leaderboard's README, for whoever next writes the store's listing.
- **The kit's own check fails on the branch** (`node docs/brand/kit/check.mjs`): its page template is behind the two sheets, and `docs/brand/kit/email/brief.html` uses three colours that are not the app's.
- **"Your plan" is faint over the icon's scroll** at the head of that page in the app, about 4 to 1.

## What misleads

- **The admin is not in the app's export.** Draw it on `next dev` at `/admin/shell-preview`: the real admin, its reads answered by made-up figures (`sample.mjs`). A real figure never goes into a picture, nor another app's name: the repository is public.
- After `next dev` or a build, run `rm -rf .next && npx next typegen`, or the types fail on what it left behind.
- **A reply by email quotes our whole letter.** Never look for a word in it: our letter names every reason.
- **A patch that reads a new table fails one test until its SQL stands in the migrations' folder** (`tablesInFolder.test.ts`).
- **A smaller control for a computer is written `lg:pointer-fine:`,** never `lg:` alone: `touchTargets.test.ts` refuses it, and an iPad is wide too.
- **The map tells a double tap by the clock.** A test that freezes the clock sees every second tap as a double one. Let it run (`page.clock.install`).
- `.adm-topbar` and the admin's headings have rules that beat a class. Measure what is drawn, not what the class says.
- An owner's page belongs in a branch of its own in `AdminShell.tsx`, never in `COMPONENTS`: `lib/admin/__tests__/rail.test.ts` reads that list as the pages everyone can reach.
- **Apple's search feed refuses quick questions** (403, an empty body). One at each heartbeat is safe.
- **A link in an email goes through `/go/`**, which sends a reader on only to a page of ours (`lib/links/go.ts`).

More: `docs/handoffs/admin-panel.md`, `docs/plans/v2.1/admin-next/`.
