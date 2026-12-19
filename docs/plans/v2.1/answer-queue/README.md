# "Waiting for an answer" on the admin's Home (2026-12-19)

His yes to round 11, item 1 (`docs/plans/v2.1/suggestions/round-11.md`, "No question left without an answer";
`docs/overseer-log.md`, 00:58): a queue for him of the Community posts a day old or more that nobody has answered,
oldest first, each one tap from its post. Built on the branch; on the website at the round's one push, at his word.

Picture: `img/1-phone.jpg`, the real Home in its preview at 390 (`draw.mjs` here). **The posts in it are made up**:
their words are samples, never a reader's.

## Each choice, and why

- **Under "Still waiting on you"**: first on a phone, the right column on a computer. It is the list he acts on, so it
  stands with the other one, and it does not repeat it.
- **Oldest first**: the longest wait at the top, the one most likely to have given up.
- **Each row**: the post's title, or its first words (two lines at most), then what it is (Ask a Priest, Scripture, A
  Father's words, Discussion) and how many days it has waited. The day's feast thread, the official account's own,
  never waits here.
- **One tap** opens the post on the website in a new tab, where he answers as Purify; the admin stays open.
- **Five first**, "Show all N" for the rest, so Home stays short.
- **A read that fails says so** ("could not be read just now, so this is not an empty list"); "Every post a day old
  has an answer" only when that is true.

## Checked

- `checkMock` on the admin's palette where the queue stands, at 390: every rule passes; the page 390px wide.
- `lib/admin/__tests__/waitingAnswer.test.ts`: the rule (a day old, no reply, never the feast thread, oldest first),
  what each post is, its words, the days and the link. Typecheck and lint pass.
