# Settings, Notifications in Settings' own lit panels, drawn for his yes

Build 105 note 1, his word of 2026-12-05: "the notifications section doesn't load in optimally and design could really be worked on". The loading is mended on the branch (`lib/notifications/kept.ts`); this is the design. Nothing of it is on the branch until his yes.

- `draft.patch`: the change (the three cards as lit panels, the lit switch able to wait, one new line for the email lists). Applies to the branch with `git apply`.
- `draw.mjs`: draws it from an export built with the draft, a stand-in reader with reminders on, Community on and three of five email lists; checkMock passes on the page (2026-12-05).
- `drawing.jpg`: the page from its top, and its foot, at 390 wide.

## Each choice, and why

1. **The same lit panels as Settings.** Notifications is opened from Settings' Notifications row, and was the one screen there still drawn as plain boxes with a small grey caption over a paragraph. Now each group is a raised panel, each row led by its own glyph on a lit plate, and on and off is Settings' own switch (his pick A of round 3, "Lit panels"). A reader who taps Notifications stays in the same room.
2. **Every choice is a switch.** The reminders were a gold "Turn on reminders" button while everything else was a switch, so the page asked two ways for the same kind of yes. Now reminders are a switch like the rest; once on, Morning and Evening stand under it as their own rows with the time in a pill to tap (the phone's own time picker), led by a sun and an evening lamp.
3. **A glyph for each email list, naming what it is.** The church for the Sunday note, the book for the monthly note of what the library gained, the cart for the shop, a speech bubble for the week in Community, the bells for a new version of Purify. A reader finds the one they want by its picture before reading.
4. **A true line over the lists.** The old one said "Two optional lists. Both stay off until you turn them on", and there are five, one of which starts on. The new one says only what is so: "Choose the emails you want. Each has a one-click unsubscribe. Email about your orders, your membership and your support messages is not affected." It goes into the other twenty languages when built.
5. **Nothing waits in sight.** The rows stand from the first frame (the loading mend): only a switch fills in, in its own room, so the page never moves.

## His yes, and what was built (2026-12-05)

His word about 19:55 UTC: "yes for all". Built from `draft.patch` as drawn, with two changes found by the house's tests and made before it landed: blocked, Try again stands in the row's own place instead of a second row (so it is said once, and it keeps "Turning on…" while it asks, as Settings' Try again always has), and the lit switch's waiting dim is the stylesheet's (`.set-switch:disabled`) so the switch's markup is what it always was. The new line is in all 21 languages, each keeping its own words for the orders, membership and support sentence, and the old line ("Two optional lists ...") is gone from every catalog. `lib/notifications/__tests__/litPanels.test.ts` holds it and fails on the code before it.
