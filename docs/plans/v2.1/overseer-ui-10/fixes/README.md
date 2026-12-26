# The three admin faults of the UI review, fixed (2026-12-17)

Found by the overseer's review on the dev previews, checked by the admin chat against the live admin's own data
(`docs/handoffs/admin-panel.md`), fixed on the branch at his word ("yes fix the 3 admin bugs", `docs/overseer-log.md`,
21:24). Live only at his word. Drawn at 390 by `draw.mjs` here, with the answers the live admin gives where they come
from the site's own files (`data.mts`: every saint, the committed ratings, the review queue) and the live probes'
names in their two reads.

- `1-content.jpg`: **Content fits a phone.** Its grid gave a phone one column sized to its widest row, so the page
  was 457px wide on a 390 phone and slid sideways; the column is held to the screen now (390px).
- `2-services.jpg`: **Services lists each service once.** "Heartbeat (Render cron)" was read as Render, so it stood
  as a second "Render" row saying the latest deploy is live (React warned of a repeated key). It is its own row,
  "Heartbeat · beating on time", and when it stops its box says reminders and emails have stopped.
- `3-review.jpg`, `4-review-open.jpg`: **Clergy review, one line an area.** It drew all 1,462 texts at once (a page
  143,358px tall). Each area is one line with its count; a tap opens one area at a time, its texts 25 at a time
  ("Show 25 more · 25 of 1,317"). The page is now 3,043px tall closed.

Checked: each page 390px wide; Services' rows each once with no repeated key; `checkMock` on the admin's palette on
the review's areas and its open list (every rule passes); `lib/admin/__tests__/services.test.ts` holds the heartbeat's
own row and box.

Seen, not changed (for his word): Content's saint names are cut short on a phone ("Holy Apostle and E...", four
apostles alike) and their links are 21px tall; Services' times are set to the right, not the end. Fixed 2026-12-19: `../phone/`.
