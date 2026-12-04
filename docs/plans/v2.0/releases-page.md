# Releases: one step at a time (admin, 2026-12-04)

His words, 2026-12-04, with a picture of the page: "this page is so unoptimized. way too mcuh text, not simplified, and the design is so off. give it the best design for its context and ui ux visual experience".

Status: on the branch, for his yes on its pictures, then the main web. The admin is website only: `scripts/native-build.mjs` leaves the whole `app/admin` tree out of the apps, so nothing here reaches a phone's build.

## What was wrong

- **Too long.** On a phone the page was about five screens (4,020 px at 390 wide); on a computer about two.
- **Everything open at once.** All six steps, and in each every piece with its full words, what it waits on and the reasons behind it.
- **Things said more than once.** The stores and the update prompts stood in two steps and again in a card of their own; the note's state stood on its row and again above it; the check had a card at the foot of the page.
- **A line down the side** joined the steps: a side stripe, which his rule forbids (it had stood on the dividers' allow-list).

## What it is now, and why each choice

- **A strip of the six steps at the top** (the note, submit, announce, store day, follow-up, numbers), each with a small bar of how much of it is done, and the step that waits on him lit. Three by two on a phone, six in a row from a tablet up. Why: the whole release at a glance, where it stands and what is next, without a scroll.
- **One step at a time, as a checklist.** A tap on the strip shows that step; the page opens on the step that waits on him. Why: the page is one step long, not six.
- **A tick box per piece.** A tick when it is done; a dashed box when it waits on something earlier (no tick to tap, and the server refuses one anyway); an empty box when it is his to do. Each row says whose it is and one word of where it stands. Why: one look says what is done, what is his and what waits.
- **Words on a tap.** A piece's full text, what it waits on, where it is pasted and its length against the limit, and its tool (the note's review, the release email, the notification) open under its row. A Copy button stays on the row of anything that is pasted, so the common job is one tap. Why: nothing long is on the page until it is asked for.
- **One Stores card** beside the steps: for Google Play and the App Store, the build, the phone walk, "It is live" (with Undo) and, folded, what installed apps are told. Why: each thing once (it stood in three places).
- **The check in the head**, one line ("The check passes", or how many it refuses); a tap opens the list. Why: it is the state of the release, not a step.
- **Records as a quiet list**: release notes, board messages, notifications sent, emails going out, who Purify has written to, coming next, what the release says; each one tap, with its figure.
- **Other releases in a menu, Copy all in the head.** A past release opens read only.
- **No line down the side.** The strip joins the steps; the allow-list entry is gone.
- **Phone first.** Every control is a finger's height (44px) on a phone; from a tablet up, the admin's own buttons take its smaller mouse size, as on every other admin page.

The look is the admin's own (the SSM board's monochrome, Inter, its tokens), from the real component: nothing new in colour or type.

## What did not change

- Every job the page did: tick and untick, a day planned for each step, a store marked live, every message copied, the records, a note proposal's review, the release email, a notification, past releases. The same routes and the same rules on the server.
- The four tabs this page once was still land on their place: Patch notes on the note, Email on the release email, Push on the notification.

## The preview, and why nothing leaves it

`app/admin/releases-preview`, at `#tab=drop` (a dev machine, or an admin on the live site; never indexed): the page inside the real admin shell, on made-up marks. The release's words are the real 1.9 drop; the days, ticks, stores and notes are a sample held in the browser.

The page holds real send buttons (the release email and its test, the email run, a notification, a note proposal's accept). The first preview answered a notification's send in the browser but let the others reach the server: harmless on a dev machine, a real send for an admin on the live site. Now every write to the site's routes is answered in the browser: a tick, a day or a store goes into the sample, and anything else is refused with "This is the preview: it sends and stores nothing." (`lib/admin/releasesPreview.ts`; `lib/admin/__tests__/releasesPreview.test.ts`, which fails 13 of its 16 checks with the refusal taken out).

## Checks

- `checkMock` on the page at 390 (phone), in both admin themes, closed and with a piece open: every rule passes. On a computer every rule but `target`, for the admin's own 34px mouse-size buttons (its standard since the SSM board design).
- A walk of 22 taps at phone size: tick and untick (the count and the strip move with it), a waiting piece has no tick and opens on what it waits on, the strip switches steps, Copy says Copied, It is live and Undo, a planned day, a record opens on screen and Back returns to the same step, another release (1.8, read only), no sideways scroll, no page errors.
- In the preview, the release email's Send and its test, a notification's send and a proposal's accept each come back refused from the browser, and no write reaches the server.
- Typecheck, lint, the full unit suite.

## Pictures (made-up marks)

`releases-page/before-after.jpg` (the whole page at phone width, before and after), `1-phone.jpg`, `2-phone-open.jpg` (Submit, Google Play's text open), `3-phone-stores.jpg`, `4-computer.jpg` (the whole page on one screen), `5-phone-light.jpg` (the admin's light theme). The test machine's own box ("Cannot tell. 8 checks did not answer.") is left out of them; on the computer, the menu's "Last good sync never" is the test machine having no live figures.

## Risks, named

- Words are one tap away instead of on the page: a piece he reads often costs a tap. Copy stays on the row for that reason.
- The preview's made-up marks are not his: the pictures show the page's shape, not where 1.9 stands today.
