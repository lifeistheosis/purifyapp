# A gift of Plus: the email, the box, and his step

His note 6, 2026-12-25: "sending a gift to them in terms of the premium, I wanted to actually show something visually ... I don't really know what it shows them ... I also want to test that out and make sure that system's fully set up and whatever they see actually looks good. And also, I wanted to also send them an email." The same day: "I'm fine with just making the emails for now ... and then whenever we click it, it actually works now."

**Being drawn. The first piece is ready, and it is the only one with a day on it.**

## For 2.1, with Updates since 2026-12-26 (a fix, under his order "2.1's fixes now"): `today.patch`

Small, app code, and only a build the stores serve can carry it, so it is in readers' hands on January 1 only if it is in the final build of December 29.

| What is wrong today | What the patch does |
|---|---|
| **The box does not open on Today.** The apps open on Today, and the piece that asks for a gift stands only round the other pages. A reader who opens Purify, prays there and closes it is never told that a gift waits. It comes at the first tap on another page | The box opens on Today, about four seconds after the app does, and comes back at each open until it is opened. It waits for the welcome questions, a release's tour and any other window, and never stands over a prayer, a sign-in, a payment or the team's pages: the rules a priest's welcome already keeps |
| **The Cross on the box leans the wrong way,** as in a mirror, on every box. Its bars are also lighter where they meet | It leans as Purify's own mark does, the left arm of the footrest raised, and is one colour |

**Checked:** walked in the built Android app, before and after, with a made-up reader and a made-up gift (`walk.mjs`, 22 of 22): before it, Today asked for nothing in seven seconds and the box came at the first tap on Bible. Typecheck, lint, and the whole unit suite (18,668 passed; the one that failed is the list of what may stand in the outer frame, which the patch now names it in). The new tests fail on the box of today.

**Not checked:** a real phone, and the iPhone's own build.

`git apply docs/plans/v2.1/gift-email/today.patch`
