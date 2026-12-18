# The admin's Email page, redrawn (for his yes, 2026-12-18)

His word, through the overseer (`docs/overseer-log.md`, 19:29): "The admin's Email page is ugly: redesign it, drawn
for his yes first." Drawn from the real parts in their preview (`app/admin/email-preview`, `draw.mjs` here) on made-up
figures, except the two from his screen (3,766 and 3,758). Not live: the page still draws the old desk until his yes.

Pictures: `img/1-phone.jpg` (the first screen), `img/2-phone-rest.jpg` (the rest), `img/3-computer.jpg` (1280 wide).

## The count on his screen

"3766 sent of 3758, everyone has it" was the old card's own subtraction. The first number is everyone the 2.0
release email has reached since it began; the second is who it would go to today. Readers who got it and have since
turned release news off (or left) are in the first and not the second. **Nobody got it twice**: every send writes one
row per reader per email before it goes (`email_sends.dedupe_key`, unique), and the database refuses a second. It
still says going out because a few on today's list are owed it, most likely the readers at Apple's hidden addresses,
who wait until Apple accepts our mail (the line under the count says which).

## Each choice, and why

- **What is going out leads.** It is the one part that is live and moving, so it is what the page is opened for.
  Before, the send form came first, with the release email drawn whole inside it (the page about 23,000px tall on a
  phone).
- **One figure, then the list beside it.** "3,766 have it" with a bar, then "3,758 on the list today". The two are
  said as two facts, never subtracted into "everyone has it". When more have it than are on the list, one quiet line
  says why ("Some who have it have left the list since"), and the note under it says what still holds it.
- **Its controls in one row, its settings folded.** Send the next share, Pause and Stop, a thumb's size; who goes
  first and the most a day under "Who first, and how many a day".
- **Send as one choice.** The five kinds were five buttons wrapping into three rows; now one list, with what the
  chosen one is under it. The draft is its subject and one quiet line: the version and how many it goes to.
- **The letter folded.** "See the email as readers get it" opens it in place, so the page is 1,523px tall on a
  phone, not 23,000.
- **An email already going out is said once.** The send card says "going out now, under Going out", instead of
  repeating the Apple line and two blockers ("already went out", "already going out").
- **This month in one figure.** "4,182 of 50,000 sent", a bar, and one line: today, left for sends, kept for
  receipts. The list of sends going out, which it said again, is gone.
- **The rest as one list.** Account email, Terms notice, Samples, Mailings and People: a name and one quiet line
  each, opened in place one at a time, as More and Clergy review are now.

## Checked

- `checkMock` on the admin's palette where each part stands: every rule on a phone; on a computer every rule but
  44px, the admin's mouse-size controls there, its standard since the SSM board (`docs/plans/v2.0/admin-calm.md`).
- The phone page 390px wide. Typecheck and lint pass.

## At his yes

The Email page draws `EmailDeskNext` (`components/admin/email/`); the old Going out and month cards (`JobsCard`,
`BudgetCard`) go; the Drop tab keeps the send card as it is (`only`). Live at his word.
