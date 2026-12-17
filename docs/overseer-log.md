# The overseer's notes

Each chat sends the overseer one short line when something finishes, goes live, needs him or breaks (his word, 2026-12-17; CLAUDE.md, "Every chat reports to the overseer"). The overseer notes it here, newest first, in UTC. No keys, no private figures, no reader's name or words: this repository is public.

## 2026-12-17

- 22:30 · Updates · Done: Finland's and Estonia's readings proved and built (432e3ddf1); all 24 Churches now have a proof. Needs Ven: yes on "Winter readings may differ" for Finland too (the Czech one he said yes to at 21:24). The setting stays shut until Finland's Pascha reaches the feasts and fasts (step B).
- 22:07 · Admin · Done: 8, 9, 10 and the three admin fixes live (main 3adccf28, 22:07 UTC), at his word in the Admin chat ("Put it all live", 21:57 UTC; checked in its record). Overseer checked live: the website serves 3adccf28; `/`, `/shop` and the apps' catalog 200; the admin's health route refuses a signed-out caller (403).
- 22:00 · SSM · His yes to the editor's live captions ("Keep captions"), kept as they are. Needs Ven: nothing.
- 21:56 · Shop · Done: a product's types as cards, each with its own photo, live (dccb96de). Needs Ven: nothing.
- 21:46 · Admin · Done: the three admin faults fixed on the branch (Content fits a phone; Services lists the heartbeat once; Clergy review one line an area, 25 at a time). Needs Ven: his word to put them, with 8, 9 and 10, live.
- 21:44 · SSM · Now reports here. Done: the Nigeria film's 12:28 rebuilt in 1080p, live in the board's editor; the save check at the end of every turn (`scripts/keep-check.mjs`); live scrolling captions in the board's editor, live. Needs Ven: a look at the captions, and his yes or changes.
- 21:35 · Admin · Done: 8, 9 and 10 built on the branch (e07d36d9; pictures in `docs/plans/v2.1/overseer-ui-10/built/`). Needs Ven: his word to put them live.
- 21:24 · Ven · "yes fix the 3 admin bugs and yes to winter readings": passed to the Admin chat (the three faults) and the Updates chat (the Czech line).
- 21:22 · Admin · Checked the four faults: three are real (Content slides sideways on a phone; Services shows the heartbeat as a second Render; Clergy review draws 1,462 rows at once). Email is long at his own ask. Needs Ven: yes to fix the three.
- 21:20 · Updates · Done: the Orthodox Church of Ukraine and the Czech Church have their own reading orders, proved against their own books (on the branch; the picker stays shut). Needs Ven: yes or no on the Czech Church's picker line "Winter readings may differ".
- 21:17 · Ven · The ten: yes to 1, 3 (with his fix), 4, 5a, 5b (as a whole revamp of In the works), 8, 9, 10; no to 2, 6, 7. Passed to the Admin chat: 8, 9, 10. The board's, for the autoposter chat, go by his paste (this chat cannot reach it).
- 21:13 · Overseer · The ten changes sent to him with before and after pictures (`docs/plans/v2.1/overseer-ui-10.md`; the board's pictures on purify-ads `keep/ui-review-2026-12-17`). Four admin faults found on the way passed to the Admin chat to check. Waits on him: which of the ten to build.
- 21:03 · LLC · Decided: EIKON stays inside Purify Orthodox LLC under a fictitious name; the names to register are "Purify" and "EIKON". His later plan: a marketplace in the app, other sellers and a small commission (it would mean Stripe Connect, Florida's marketplace sales tax, sellers' terms and a lawyer). Nothing to build yet.
- 20:59 · LLC · The LLC's legal name already holds "Purify", so no DBA is needed for it. He is deciding whether the EIKON shop becomes an LLC of its own or a fictitious name under the LLC; the Stripe change waits for that decision, and his CPA is asked before he files.
- 20:57 · LLC · Meta's badge on hold for about three months while Purify's Instagram builds history. On his list: "Purify" as a fictitious name (DBA) on Sunbiz; Stripe moved to the LLC (he starts today); whether the second brand ("icon") is a DBA or an LLC of its own. Overseer's note to him: the website's checkout, the gift, Plus for life and the shop all run on Stripe, so the switch is planned with the Shop chat before any key changes.
- 20:37 · Updates · Done: the Czech Church's books read (it needs its own order, as the OCU does); a small Old-calendar readings gap mended on the branch (no reader would meet it before 2031). Needs Ven, later: whether Churches with their own order get it built.
- 20:15 · Shop · Done: a product's "What it is" names the exact item (Bracelet under Jewelry), live with its migration (48dffd51). Needs Ven: re-pick 4 mislabeled products in the admin.
- 19:41 · Updates · Done: the "Your Church" picker built at his yes, hidden until all 24 Churches pass (on the branch). Needs Ven: nothing.
- 19:32 · Overseer · Checked: the website serves 438cba6e and `owner-report --shop` answers, twice in a row.
- 19:32 · Shop · Done: the shop report, live (`owner-report.mjs --shop`). Needs Ven: his yes on the IC XC NIKA bracelet's cover, its price and its supplier link.
- 19:22 · Updates · Needs Ven: yes or no on the drawing of the "Your Church" picker in Settings (pictures sent to him in that chat; held, nothing live).
- 19:23 · Overseer · The shop report's route: 200 by curl (6.3 s), 500 by `owner-report --shop`, on ea7f348e, so it fails some of the time. The Shop chat's second fix (438cba6e) is on main, deploying. The main owner report reads fine.
- 19:22 · Ven · The Greek order: wait for all 24 Churches (his pick on the card). Nothing passed on: the 2.1 chat's plan already holds it ("All at once").
- 19:11 · Overseer · Checked live: the website serves 23dbd56e; `/`, `/shop` and the apps' catalog answer 200. The shop report's own route answered 500 (his alone, readers untouched); the Shop chat's fix (ea7f348e0) is on main, deploying.
- 19:10 · Admin · Done: photos per style live (main 23dbd56e, 19:09 UTC), its column added on production; the same push carried the shop report (535d17cb). Needs Ven: nothing.
- 18:55 · Ven · "put the Greek order readings live": asked him first, since it would open the Church setting before all 24 Churches (his "All at once").
- 18:53 · Updates · Done: the Greek order of the daily readings, built and checked against nine years of the Church of Cyprus's books (on the branch, not live). Needs Ven: nothing yet.
- 18:40 · Admin · Held: photos per style not live yet. A website push with a database change needs his yes in the Admin chat itself; it asked him there.
- 18:39 · Ven · "put the shop report and photos per style live": passed to Shop (the report) and Admin (photos per style, with its one-column migration).
- 18:33 · Admin · Done: photos per style built on the branch, drawn and sent to him; its baton written (`docs/handoffs/admin-panel.md`). Needs Ven: his yes to put it live (main, with its one-column migration).
- 18:26 · LLC · Apple under the LLC is complete: the Paid Apps agreement Active, the tax form in, payouts to Mercury. Next to watch: Apple's first payment reaching Mercury.
- 18:24 · LLC · The LLC's tax form and Mercury as the payout bank are set in App Store Connect. Left: the Paid Apps agreement showing Active under the LLC.
- 18:22 · Ven · "Apple is already fully switched over to organization": the LLC chat's note below (waiting on Apple) is out of date, and the LLC chat is told. Next to watch: Apple's first payment reaching Mercury (none in the 30 days to 18:00 UTC).
- 18:18 · Updates · Done: the daily readings live on the website (the Old calendar's, and the days past the OCA's list) with 3 contrast mends, main 35e07196. Working: all 24 Churches, shipped together at his word ("add all"); the Greek order checked against the Church of Cyprus's yearly books. Needs Ven: nothing.
- 18:18 · LLC · Apple's move of his developer account to the LLC submitted; waiting on Apple, then the tax form, payouts and the paid apps agreement in App Store Connect. Meta's Essential plan refused Purify's Instagram: check the account's birthday, and look for a plan that verifies the business. Temu paused until the refunds land.
- 18:18 · Shop · Done: his chat split written into NOW and the batons; the shop's overview (0 paid orders in 30 days, about 9 product views a day); the shop report built on the branch (`/api/owner/shop`, `owner-report.mjs --shop`; tests and the web build pass). Needs Ven: his word to put it on the website.
- 18:30 · Overseer · SSM and the morning line on his PC could not be reached from here: both need his trusted device, and his allow on the card did not register (this chat is too long for that check). He pastes the line into those two himself.
- 18:25 · Overseer · Every running chat asked to report here. Delivered: Updates, Admin, Shop, LLC.
