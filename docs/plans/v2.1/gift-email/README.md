# A gift of Plus: the email, the box, and his step

His note 6, 2026-12-25: "sending a gift to them in terms of the premium, I wanted to actually show something visually ... I don't really know what it shows them ... I also want to test that out and make sure that system's fully set up and whatever they see actually looks good. And also, I wanted to also send them an email." The same day: "I'm fine with just making the emails for now ... and then whenever we click it, it actually works now."

**Being drawn. The first piece is in 2.1, and it is the only one with a day on it.**

## In 2.1 since 2026-12-26 (a fix, under his order "2.1's fixes now")

Made and walked by Admin as `today.patch`, which stays here as the record; put on the branch by Updates, with the turns below. Only a build the stores serve can carry it.

| What was wrong | What it does now |
|---|---|
| **The box does not open on Today.** The apps open on Today, and the piece that asks for a gift stands only round the other pages. A reader who opens Purify, prays there and closes it is never told that a gift waits. It comes at the first tap on another page | The box opens on Today, about four seconds after the app does, and comes back at each open until it is opened. It waits for the welcome questions, a release's tour and any other window, and never stands over a prayer, a sign-in, a payment or the team's pages: the rules a priest's welcome already keeps |
| **The Cross on the box leans the wrong way,** as in a mirror, on every box. Its bars are also lighter where they meet | It leans as Purify's own mark does, the left arm of the footrest raised, and is one colour |

**Checked:** walked in the built Android app, before and after, with a made-up reader and a made-up gift (`walk.mjs`, 22 of 22): before it, Today asked for nothing in seven seconds and the box came at the first tap on Bible. Typecheck, lint, and the whole unit suite (18,668 passed; the one that failed is the list of what may stand in the outer frame, which the patch now names it in). The new tests fail on the box of today.

**Not checked:** a real phone, and the iPhone's own build.

### The windows that open by themselves take turns

Filmed on Today for January 1 with everything due at once: a priest's welcome and the gift's box came up together, in the same tenth of a second, and as one window was put away the next stood in its place. Each looked for itself whether the screen was free. Now they stand in one queue (`lib/ui/windowTurns.ts`):

- **One at a time, in this order:** the welcome questions, the release's tour, the store's "new version", a priest's welcome, a day a save covered ("It's okay. We got you this time."), Keep Plus, then the gift.
- **Never a second within a minute** of putting the first away. After that it comes as the reader reaches the next page, never in the middle of one.
- A window that has stopped looking, or whose script did not come, holds nobody back.

**Two faults of Keep Plus found on the way, both in the apps:** it could open on Today alone, never on Discover or You, because the apps' addresses end in a slash and its list of pages did not; and it looked once, while the app's own opening was still up, and gave up for that page. It still waits for his yes, like the letter that goes with it.

**Tried:** `walk.mjs`, part `january`, and on the preview the five windows in order, each alone. `lib/ui/__tests__/windowTurns.test.ts` holds the order, the minute and who takes turns.
