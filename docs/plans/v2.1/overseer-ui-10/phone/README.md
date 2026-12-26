# Four phone faults in the admin, fixed

Seen while drawing proposals 8 to 10 and the three fixes ("Seen, not changed" in `../built/README.md` and
`../fixes/README.md`), named to him on 2026-12-19, and fixed that night under his word "finish everything in all the
chats" (`docs/overseer-log.md`, 03:02) at the overseer's call (03:06): each broke a standing rule, a thumb's 44px,
Arabic mirroring, or a name cut short. They go live with tonight's one website push, at his "put it live".

1. **Content, Asked for next** (`1-content-saints.jpg`). The saint names were cut ("Holy Apostle and E...", four
   apostles alike) because the buttons sat beside them, and the name links were 21px tall. Now, on a phone, the name
   takes the line beside the icon, whole, its quiet line under it, and the buttons under both; the link reaches a
   thumb's 44px without moving its ink (`hit-44`). The switch above it (Open, Complete, All) gives every tab 44px
   across (All was 42.7), on every admin page that uses it (`SubTabs`). On a computer the row is as it was, but a
   long name wraps instead of being cut.
2. **Services** (`2-services.jpg`). The times ("82 ms") were set to the right and the notes padded from the left, so
   in Arabic they stayed put. Now they are set to the end and from the start.
3. **Traffic, the chart's days** (`3-traffic-days.jpg`). 7d to All were 38px tall under a thumb, and 7d and All 38
   and 37 across. Now at least 44 by 44, like the period switch; the row still slides on a phone. A mouse sees no
   change.
4. **More, the You card** (`4-more-you.jpg`). Refresh was 18px tall and Settings 40, and the sync line was padded
   from the left, so it stayed put in Arabic. Now Refresh and Settings are 44px under a thumb, and the line starts
   from the start. A mouse sees no change.

Each is held by checkMock on the admin's palette where it stands (every rule passes) and by
`lib/admin/__tests__/phoneFaults.test.ts`, which fails on the old code.

    (npx next dev -p 3123 &) && node docs/plans/v2.1/overseer-ui-10/phone/draw.mjs [http://localhost:3123]
