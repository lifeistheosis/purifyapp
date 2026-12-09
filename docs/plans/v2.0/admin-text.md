# The admin's long text, made short (2026-12-09)

His word, 2026-12-09: "just go through all the pages look for long unnecessary text that could be simplified". Every line of 16 words or more in the admin (components/admin, components/owner) and every page's subtitle over ten words, read and rewritten to his text standard (CLAUDE.md, "The text design standard"; the admin's calm rules, rule 10): one plain sentence, short nouns, no file or database names, each thing once. 171 lines in 65 files, 4,718 words before and 2,305 after. What a line warns of, or asks him to do, stays in it.

Left as they were, on purpose: the packing slip's words to a customer, the chart's spoken summary for screen readers, lines that are long only because they list live figures (a deal's terms, a margin warning naming its products), and the chant words panel's two lines that describe how cleared words are switched on (to be read with the 1-to-1 rule before they change).

## components/admin/AdminSecondStep.tsx

- Before: If the phone is ever lost, the code is removed in Supabase (Authentication, Users, your account), and added again here.
  After: If the phone is lost, remove the code in Supabase, then add it again here.

## components/admin/AdminShell.tsx

- Before: Numbers here are inflated for design work, not your real revenue, users, or sales. A few fields stay true, so read none of them as fact. Saving is disabled while this is on.
  After: Numbers are inflated for design work; read none as fact, and saving is off.

## components/admin/ChartGallery.tsx

- Before: Every chart the admin ships, on sample data, with the pills, the buttons and a table beside them, so a change to the theme can be looked at in one place.
  After: Every chart the admin uses, on sample data, to check the theme in one place.
- Before: The panel's own ink as a ground, so it turns over with the theme. Everything on it is drawn in the ink that sits on the solid, or a wash of it.
  After: The panel's ink as a ground, turning over with the theme.

## components/admin/HourlyGoals.tsx

- Before: Targets are tracked, but nothing will be sent: CRON_SECRET is not set, so the hourly evaluator refuses to run. Set it and add a Render cron hitting /api/cron/hourly-goals.
  After: Nothing is sent until CRON_SECRET and the hourly Render cron are set.

## components/admin/ImportListingPanel.tsx

- Before: Copy the photos into our storage. Only tick this when the distributor allows resellers to use their pictures. Left unticked, the photos stay on their server and the shop keeps the listing hidden until you shoot your own.
  After: Copy the photos to our storage only if the distributor allows resellers to use them.

## components/admin/OwnerSection.tsx

- Before: Either this address is not in OWNER_EMAILS, or the request did not reach the server. Reloading tells you which.
  After: This address is not in OWNER_EMAILS, or the server did not answer; reload.

## components/admin/ProductMediaManager.tsx

- Before: No images yet. Upload one or paste a URL below; the first image is the cover shoppers see.
  After: No images yet; the first one you add is the cover.
- Before: Supplier CDN image: while this is the cover, the rights gate hides the listing from shoppers.
  After: Supplier's photo: while it is the cover, shoppers cannot see the listing.

## components/admin/ReconcileCard.tsx

- Before: Warning: {data.unreadable} of {data.pendingChecked} sessions could not be read from Stripe, so this run does not count as a check. Check the Stripe key on this deployment.
  After: {data.unreadable} of {data.pendingChecked} sessions did not load from Stripe, so this run is not a check; look at the Stripe key.

## components/admin/StripeLedgerCard.tsx

- Before: STRIPE_SECRET_KEY is not set on this server, so there is nothing to read. Checkout needs the same key; set it once on Render and this card fills in.
  After: STRIPE_SECRET_KEY is not set on Render, so there is nothing to read.
- Before: Every movement of money Stripe has recorded: charges, refunds, fees, payouts. Read live, cached a minute. Unmatched means a payment the books cannot place.
  After: Every Stripe charge, refund, fee and payout; unmatched means the books cannot place it.

## components/admin/TabBoundary.tsx

- Before: The rest of the panel is unaffected, so you can carry on in another section. If this section keeps failing, the usual cause is a signed out session or a table that has not been migrated yet.
  After: The rest of the panel still works; signing in again usually fixes this.

## components/admin/community/Ambassadors.tsx

- Before: The ambassador program needs its tables: run supabase/migrations/20260930000000_ambassadors.sql in the Supabase SQL editor. Until then no link is counted and nothing can be invited.
  After: Ambassadors wait on their database update; until then nothing is counted or invited.
- Before: By the email on their Purify account: they get a link, a page at /shop/ambassador, and 10% of the EIKON items they bring in, cleared 30 days after delivery
  After: By their account email: a link, a page, and 10% of the EIKON items they bring in, cleared 30 days after delivery
- Before: Stripe sends {money(paying.balance.clearedCents)}, the balance that has cleared, from Purify's available balance to {paying.name ?? paying.code}'s Stripe account. It cannot be taken back from here, and the audit log records that you sent it.
  After: Stripe sends {money(paying.balance.clearedCents)} to {paying.name ?? paying.code}'s Stripe account. It cannot be taken back from here.

## components/admin/community/SharedPages.tsx

- Before: Sharing a journal page waits for its table, which the 1.9 merge creates (supabase/migrations/20261109180246_shared_pages.sql). From then, every shared page is listed here, kept out of search engines until you review it, and a reported one waits in Waiting.
  After: Shared journal pages show here once their table is set up, hidden from search until you review them.

## components/admin/content/catechism.tsx

- Before: The catechism migration is not applied ({absent.join(", ")} absent). The page works without it: attempts stay on the device and the counters are dropped. See supabase/migrations/20260905000000_catechism.sql.
  After: The catechism update is not applied ({absent.join(", ")} absent), so counts stay on each device.

## components/admin/content/chantWords.tsx

- Before: Where a choir sings words still under copyright, a version shows the nearest public-domain wording. When the rights holder says yes, enter their words and the clearance here, save, then switch the version to the words as sung. Every app shows them within minutes, with no new build. Switch back and the public-domain wording returns.
  After: Where a choir sings words under copyright, a version shows the nearest public-domain wording until the sung words are entered here and switched on.
- Before: The table is not there yet: supabase/migrations/20261101000000_chant_cleared_words.sql waits on your OK. Nothing can be saved until it is merged.
  After: Nothing can be saved until the chant words update gets your OK.
- Before: The version carries {v.carried.length} lines; the cleared words follow the singing line for line. Time them against the recording first: node scripts/chants/time-words.mjs {v.slug} {v.variant} --wav (the recording, 16 kHz mono) --words (the words as a JSON list) --out (a file), then paste that file below.
  After: The version has {v.carried.length} lines; the words follow the singing line for line, timed by a chat before they are pasted below.

## components/admin/content/ratings.tsx

- Before: Google has no public rating feed, so the front page shows the number saved here. Copy both numbers exactly as the listing shows them.
  After: Google has no rating feed, so copy both numbers exactly as the listing shows them.
- Before: A rating from 0 to 5 with one decimal, as the listing shows it (for example 4.9).
  After: From 0 to 5 with one decimal, as the listing shows it (4.9).
- Before: Real reviews only. Copy the words exactly as the store shows them, with the name as it shows it; you may stop at the end of a sentence, and change nothing inside one.
  After: Real reviews only, copied exactly with their name; you may stop at a sentence's end.

## components/admin/content/review.tsx

- Before: Texts the editorials wrote, waiting for a priest to read them. Readers never see this. When a reviewer has read one, its file in git records it (the review status, who, when). Under commentary, each of our summaries of a Father’s note, with the lines of his we chose for it, by its verse.
  After: Texts waiting for a priest to read them; readers never see this.

## components/admin/content/searchMisses.tsx

- Before: Not set up yet: its table comes with the 1.9 release, and the apps send their searches from then on.
  After: Not set up yet: searches show once their table is in place.

## components/admin/eikonBox/ReadinessCard.tsx

- Before: The checks could not be read. That is not the same as everything being in place.
  After: The checks did not load (not the same as all in place).

## components/admin/email/BudgetCard.tsx

- Before: The send log could not be counted, so bulk sending waits. Everything a reader is waiting on still goes.
  After: The send log did not load, so bulk sends wait; readers' own emails still go.

## components/admin/email/CampaignCard.tsx

- Before: {appleHeld} of them use Apple's hidden address. Apple refuses our mail until the sender is registered in the Apple Developer portal, so they wait and are sent to once it is.
  After: {appleHeld} of them use Apple's hidden address and wait until our sender is registered with Apple.

## components/admin/email/JobsCard.tsx

- Before: This needs supabase/migrations/20260919000000_ops_board.sql. Until it is applied, a send reaches as far as its first share and stops.
  After: Until the jobs update is applied, a send stops after its first share.
- Before: A press sends a share of about 400, and the rest go by themselves on the hour until everyone owed it has it. Nobody is ever sent the same one twice.
  After: A press sends about 400; the rest go on the hour, never twice to anyone.

## components/admin/email/TrackingCard.tsx

- Before: Nobody has switched a list on, so a list email reaches nobody. The switches live in Account, Your data. Account notices, receipts and the terms notice do not need a list.
  After: No reader has turned a list on yet, so list emails reach no one.
- Before: One row per send. A blank audience means the group it was owed to is not knowable.
  After: Each send; a blank audience means its group is not known.

## components/admin/goals/GoalsView.tsx

- Before: The extra is what is left once everything owed is held back. It moves as money lands and as bills, orders and boxes go out.
  After: The extra is what is left once everything owed is held back.
- Before: Kept in the panel's own settings, never in the app. A tenth, a quarter and half of the first mark are the steps before it.
  After: A tenth, a quarter and half of the first mark are the steps before it.
- Before: An amount free in the bank by its day: what Mercury holds, less the next month's bills, the orders still to source and ship, and the EIKON boxes to send. Kept in the panel's own settings, never in the app. Clear an amount to take a goal off.
  After: Money free in the bank by a day, after bills, orders and boxes; clear an amount to remove it.

## components/admin/insights/ApiLimits.tsx

- Before: The licence standing could not be checked, so nothing here should be read as compliance. That is different from being within the limits.
  After: The licence standing could not be checked; do not read this as compliant.

## components/admin/insights/DayDetail.tsx

- Before: The report does not cover this day. That is different from a day with nothing on it, which would read zero.
  After: The report does not cover this day (not the same as zero).
- Before: {series.label} is a running level, not a daily count, so a single day has no share of its week or month. The figure above is where the level stood.
  After: {series.label} is a running level, not a daily count: above is where it stood.

## components/admin/money/MoneyBank.tsx

- Before: No bank lines this month. Store payouts and bills show here once they go through Mercury.
  After: No bank lines this month yet.

## components/admin/needed/ConsoleSheets.tsx

- Before: The order starts again as a reship, at no charge: the Temu link for you now, the label when it arrives. The first parcel's tracking stays in its history.
  After: The order starts again as a free reship; the first parcel's tracking stays in its history.
- Before: This order has not left us yet, so it cannot be reshipped. Move it back a stage on its page instead.
  After: Not shipped yet, so it cannot be reshipped; move it back a stage instead.

## components/admin/needed/ReaderPane.tsx

- Before: Who wrote could not be read. Their orders and plan are not shown, which is not the same as them having none.
  After: Who wrote did not load, so their orders and plan are not shown.

## components/admin/planner/PlanBoard.tsx

- Before: The board shows the rhythm, but nothing can be ticked or added until supabase/migrations/20260919000000_ops_board.sql is applied.
  After: Nothing can be ticked or added until the board update is applied.

## components/admin/push/MyDevicesTest.tsx

- Before: It should be on this device now. If nothing showed, the fault is on the device: its notification settings for Purify, or a battery saver that stops it.
  After: It should be on this device now; if not, check its notification settings or battery saver.
- Before: A test notification to your account alone, never to readers, with what each push service answered.
  After: A test notification to your account alone, with each service's answer.
- Before: No device is saved to this account, so a test would reach nothing. On the phone, sign in to Purify as this account, then You, Settings, Notifications, Turn on reminders, and allow notifications when the phone asks.
  After: No device saved yet: on your phone, open Purify, then You, Settings, Notifications, Turn on reminders.

## components/admin/releases/email.tsx

- Before: Only to members who turned renewal off, never to someone renewing, and not to anyone who already had the payment email this month.
  After: To members who turned renewal off, unless they had the payment email this month.
- Before: Once in a member's life, thirty days after it ended, and only to those who turned on the library list, because it is a come-back email. Held until EMAIL_POSTAL_ADDRESS is set. Mentions the EIKON Box only to those who had Pro.
  After: Once, 30 days after a membership ends, to readers on the library list; held until EMAIL_POSTAL_ADDRESS is set.
- Before: A paid shop order with no address, a day in, and a reminder from day four. Checkout collects addresses, so this should rarely fire. Replies come to the shop inbox.
  After: A paid order with no address: a note after a day, a reminder from day four.
- Before: Once per order, five to thirty days after you mark it delivered. How to look after an icon and a prayer rope. Sells nothing.
  After: Once per order after delivery: how to care for an icon and a prayer rope.
- Before: The morning of a saint's feast, to readers who chose that saint as their patron and turned on the library list. Mentions the saint's icon when the shop carries one. Held until EMAIL_POSTAL_ADDRESS is set.
  After: On their patron saint's feast, to readers on the library list; held until EMAIL_POSTAL_ADDRESS is set.
- Before: Payment failed, membership active and account deleted are not here: they go out the moment their event happens. Welcome usually does too, at sign-in on the web or in the app.
  After: Payment failed, membership active, account deleted and welcome send the moment they happen.
- Before: Renewal state could not be read, so “Plus ends in three days” was held back. Apply supabase/migrations/20260914000100_email_sends.sql.
  After: “Plus ends in three days” is held back until the email log is set up.
- Before: Unavailable means email_sends is not applied, so nothing could be sent exactly once, and nothing was sent.
  After: Unavailable means the email log is not set up, so nothing was sent.
- Before: Goes to every account, whatever their email preferences, once per terms version. It goes a share at a time: the first at once, the rest by themselves on the hour.
  After: Every account, once per terms version, a share at a time on the hour.
- Before: This wording is a draft for your review. The terms themselves are a stop condition in AGENTS.md, so read the email above before sending it the first time.
  After: A draft for your review: read it before the first send.
- Before: Send is off until supabase/migrations/20260914000100_email_sends.sql is applied: without the send log, nothing guarantees each account gets this once.
  After: Send is off until the email log is set up, so no account gets it twice.
- Before: There are more accounts than one pass reads, so Send refuses rather than reach only some of them.
  After: Too many accounts for one pass, so Send refuses rather than reach only some.
- Before: Any account under seven days old that did not get its welcome at sign-up. Password sign-ups without email confirmation can miss it; this is where they get it. At most {WELCOME_SENDS_PER_RUN} a run, newest first, so a backlog cannot use up the day's sending; the rest show as deferred and wait for the next run.
  After: Accounts under a week old that missed their welcome, at most {WELCOME_SENDS_PER_RUN} a run, newest first.
- Before: Every account gets “{preview.subject}”. This cannot be unsent. The first share goes at once and the rest follow on the hour, until you pause or stop it under Going out.
  After: Every account gets “{preview.subject}”, and it cannot be unsent. The rest follow on the hour until you pause it under Going out.

## components/admin/releases/notes.tsx

- Before: Read only: What's new is showing the notes kept with the app, because the notes table is not set up in this database yet.
  After: Read only until the notes are set up in the database.
- Before: The note has been edited since this was proposed. Before shows the snapshot the proposal was made from; accepting replaces what is there now.
  After: Edited since this was proposed; accepting replaces the note as it is now.
- Before: Accept all {pending.length}? Each one's before and after is below. They go to What's new at once.
  After: Accept all {pending.length}? They go to What's new at once.
- Before: What's new is showing the {data.notes.length} notes kept with the app. Take them over to edit them here.
  After: What's new shows the {data.notes.length} notes kept with the app; take them over to edit here.
- Before: Put them in the queue to read each before and after; nothing changes until you accept.
  After: Queue them to compare; nothing changes until you accept.

## components/admin/releases/push.tsx

- Before: The rules, before you write: a title of {MAX_TITLE} characters and a body of {MAX_BODY} at most (a lock screen cuts the rest), no clock put on the reader, no praise. Numbers, exclamation marks and emoji are yours to use.
  After: A title of {MAX_TITLE} characters and a body of {MAX_BODY} at most, with no deadline and no praise.

## components/admin/services/LibraryList.tsx

- Before: Fixed in the repository, never here: the registry is lib/saints/saints.ts, and a saint's files are under data/saints/ in a folder named by its slug.
  After: Saints are changed in the app's files by a chat, not here.
- Before: settled. Each is cleared in lib/saints/iconRights.ts, by moving its row out of the debt with its source and the day someone looked at it. Answer a question through the arbiter.
  After: settled. A chat clears each one with its source.

## components/admin/shop/GrowthPanel.tsx

- Before: These switches live in shop_settings, which supabase/migrations/20260918000000_shop_growth.sql creates. Until it runs, everything here stays off for shoppers and Save will refuse.
  After: These stay off for shoppers, and Save refuses, until the shop growth update is applied.
- Before: Something that has waited in a cart unlocks a discount for a short, real window. Never below cost, card fees and your margin floor.
  After: A piece left in a cart unlocks a short, real discount, never below your floor.
- Before: The shopper finds it in their cart, with the price struck through and the real time it ends. It is not emailed, because the shop's email rules keep countdowns and urgency out of the inbox. Only a line that has already sat in a cart gets it, so nobody is ever told to wait for one.
  After: Shown in the cart with the price struck through and its real end time, never emailed.
- Before: Their switches live in columns supabase/migrations/20261002000100_shop_promotions.sql adds. Until it runs, both stay off for shoppers and Save leaves them out; everything else here saves as usual.
  After: Both stay off for shoppers until the promotions update is applied; the rest saves as usual.
- Before: An icon, a prayer rope and a cross in one order take this off the three. Any icon, rope and cross from EIKON, not only the ones the set card shows.
  After: Any icon, prayer rope and cross in one order take this off all three.
- Before: No set today: the shop needs an icon, a prayer rope and a cross that can all be bought.
  After: No set today: an icon, a prayer rope and a cross must all be available.
- Before: Once an order holds this many pieces, every piece takes this off. The cart counts down to it: “Add 1 more piece and each piece is 10% off”.
  After: Once an order holds this many pieces, each piece takes this off.
- Before: Orders at or over this, after any deal, ship free. The cart shows how far away the buyer is.
  After: Orders at or over this, after deals, ship free.
- Before: Counted from carts touched this week, one per person, never the viewer. Nothing shows at zero, and nothing is ever added to it.
  After: Real carts this week, one per person; nothing shows at zero.
- Before: Beside it, a product with 5 or fewer in hand and ready to ship already says "Only 3 left" from its real stock count. Both are true on their own; neither needs help.
  After: A piece with 5 or fewer in stock already says "Only 3 left" from its real count.
- Before: The floor is the cart deal's "Keep at least, per item" above. The set card, the cart and the Stripe page all show the set price with the full price struck through. Nothing stacks: each piece is charged its single best price.
  After: Nothing stacks: each piece is charged its single best price, never under the cart deal's floor.
- Before: {check.unknown} of {scope} {check.unknown === 1 ? "has" : "have"} no supplier cost recorded, so {check.unknown === 1 ? "its" : "their"} margin at this price is unchecked.
  After: {check.unknown} of {scope} {check.unknown === 1 ? "has" : "have"} no supplier cost, so the margin is unchecked.

## components/admin/shop/ShopGrowthCards.tsx

- Before: Each group is the customers whose first order fell in that month. Retention is what they have spent since, less refunds and deal discounts, over what their first orders came to. Over 100% means the group has spent more than it started with.
  After: Customers grouped by their first order's month; over 100% means they have spent more since.
- Before: Lifetime value is net revenue per customer so far, before costs. Cost per customer is this month's ad and marketing spend from the Costs tab, over the customers who first bought in the last 30 days.
  After: Lifetime value is net revenue per customer; cost per customer is this month's marketing over new customers.
- Before: The shop's automatic offers, whether each is on, and what followed. A note counts as followed when the reader paid for an order within a week, which includes people who would have come back anyway.
  After: The shop's automatic offers, and what followed within a week.
- Before: One plain note a day after a signed-in reader leaves a cart: it is still there. No discount, no deadline.
  After: A plain note a day after a signed-in reader leaves a cart.
- Before: A note when the cart deal opens on something in a reader's cart, with the real percentage and when it ends. Needs the cart deal on.
  After: A note when the cart deal opens on a reader's cart; needs the cart deal on.
- Before: On a computer, a reader about to leave the shop is offered the New in the shop email, once a month at most. Cart notes only reach this list.
  After: On a computer, a reader leaving the shop is offered the New in the shop email, once a month.

## components/admin/subscriptions/PlusOverTime.tsx

- Before: Its table comes with the 1.9 release. From the day it is there, every purchase, renewal, cancel and refund RevenueCat sends is kept, and this page shows who joined and who left each week, which free trials paid, who is in a free trial now, and what Plus brought in each day. A free trial then stops counting as a paying member everywhere in the admin.
  After: Shows who joined and left each week once the events table is set up.
- Before: The kept events could not be read just now. Nothing is lost: RevenueCat’s events are kept as they arrive.
  After: The events did not load; nothing is lost.
- Before: The table is there and no event has arrived yet. The first purchase, renewal or cancel RevenueCat sends will show here.
  After: No event yet: the first purchase, renewal or cancel will show here.
- Before: Kept since {sinceDay}; nothing before it was kept, so earlier weeks are left out rather than shown as empty. Joined counts a paid first purchase and a free trial’s first charge. Left is a paid membership that ended; renewal off is a member who turned renewal off and keeps Plus to the end of what they paid for. Came in is what members paid less refunds, after the store: RevenueCat’s take-home share for Google Play and the App Store (its estimate of the commission and the tax), and Plus on the website at its whole price, since Stripe’s fees come off in Money.
  After: Kept since {sinceDay}. Joined is a first payment, left is a paid membership that ended, and came in is after refunds and the store’s share.

## components/admin/tabs/AuditLogTab.tsx

- Before: The record could not be read. If the audit log table is not on this database yet, supabase/migrations/20260823000000_admin_activity_log.sql has not been applied.
  After: The record did not load; the audit log update may not be applied.

## components/admin/tabs/BeforeLlcTab.tsx

- Before: What you paid for Purify from your own Cash App before Purify had its own bank: before the LLC was formed, and after it while its bills still came from your card. Your file is read in this browser and kept on this device only; nothing is sent to Purify, and none of it is added to Purify's own figures.
  After: Your file is read in this browser and kept on this device only; nothing is sent to Purify.
- Before: Leave it empty while Purify's bills still come from your card. Payments from that day on are not kept.
  After: Leave empty while bills still come from your card; later payments are not kept.

## components/admin/tabs/BoardMessageCard.tsx

- Before: If it is the live one, the bell falls back to the next newest published message. The row is kept in the audit log.
  After: If it is live, the bell shows the next newest message instead.

## components/admin/tabs/CalendarTab.tsx

- Before: Shop revenue could not be read, so there is nothing to measure here. Try again in a moment.
  After: Shop revenue did not load; try again in a moment.
- Before: That range held more orders than one read returns, so the earliest days may be short. Narrow the range.
  After: Too many orders for one read: the earliest days may be short.

## components/admin/tabs/CartsTab.tsx

- Before: One row per shopper. A signed-in user's carts are merged across devices; guests are listed per session.
  After: One line per shopper, signed-in carts merged across devices.

## components/admin/tabs/CommunityFilterPanel.tsx

- Before: The review queue and your own words switch on with 20261004000000_community_filter.sql. The built-in list already works.
  After: The built-in list works; the review queue and your words wait on the filter update.
- Before: On top of the built-in list, which stays on the server and is not shown here. A writing word is masked in posts and replies and refused in handles; a handle word is only refused in handles. A web address holds any post that links to it for review, and is refused as a profile link.
  After: Your words add to the built-in list: writing words are masked, handle words refused, and links held for review.
- Before: Handles made before the filter, or that carry one of your words. Each is also swapped on its own the next time that reader posts or opens their profile.
  After: Handles made before the filter, or holding one of your words.
- Before: Who did what: you, the moderators working the queue from Community, and the filters on their own. Newest first. The Audit log's record reads it too.
  After: Who did what (you, the moderators or the filters), newest first.

## components/admin/tabs/ContentTab.tsx

- Before: Saints readers asked for, most asked first. Mark one complete when its writings are in, and its Ask button retires.
  After: Saints readers asked for, most asked first; mark one complete when its writings are in.
- Before: The page views could not be read just now, so the views are left out, not counted as none.
  After: Page views did not load, so they are left out, not shown as none.
- Before: The saved rows could not be read just now. The front page keeps what it read last.
  After: These did not load; the front page keeps what it read last.
- Before: Every recording the apps may play. Take one down in a tap if a rights holder asks, or a recording is at fault.
  After: Every recording the apps may play; take one down in a tap if needed.
- Before: Texts the editorials wrote, waiting for a priest to read them. Ours only: readers never see a review mark.
  After: Texts waiting for a priest to read them; readers never see this.
- Before: What readers looked for that the library does not have yet. The words only, never who.
  After: What readers searched for and did not find; the words only, never who.

## components/admin/tabs/DropTab.tsx

- Before: The live state did not load, so nothing can be ticked or planned. Every text is still here to read and copy.
  After: The live state did not load: nothing can be ticked, but every text can be copied.
- Before: Not read out yet. Run it once the first week is over, and read us the rows.
  After: Not read yet: run it after the first week and send us the results.
- Before: Updates you are planning, each with its day. They sit on the Calendar as an update, and get a drop of their own once their note is written.
  After: Updates you are planning, each with its day on the Calendar.
- Before: A drop holds every text that goes out for a release, and the steps between them. A chat starts it from the release's note with <code>node scripts/drop.mjs new {DROP_RELEASE}</code>.
  After: A drop holds every text a release sends out; a chat starts it.
- Before: The Calendar's table could not be read, so nothing can be ticked or planned
  After: The Calendar did not load, so nothing can be ticked

## components/admin/tabs/EikonBoxTab.tsx

- Before: Make the first month's drop. It starts as a draft: opening it is a separate step.
  After: Make the first month's drop; it starts as a draft.
- Before: No push credentials are configured. A send will be logged as “enqueued” and nothing will actually leave.
  After: Push is not set up, so a send would reach no one.
- Before: A drop cannot be opened without a closing day in the future: until then a box is made for every Pro member.
  After: It opens only with a closing day in the future.

## components/admin/tabs/InUseTab.tsx

- Before: Counted from 1.9, with the kind of device and the day, never the reader, the account or the page. A plan begun in one window and finished in another counts in each. Versions count days, not devices: a device that opens the app every day of a week is seven. A journal page counts once, when it is first saved; a share counts once the share is made.
  After: Counted by device and day, never by reader; versions count days, not devices.

## components/admin/tabs/KitchenModeration.tsx

- Before: Kitchen reviews readers have flagged. Removing hides the review, deletes its photos and clears its reports.
  After: Flagged Kitchen reviews; removing one deletes its photos and reports.
- Before: The photo each Kitchen recipe shows. Only photos we took or are licensed to use; name the photographer in the credit when it is not ours.
  After: Each recipe's photo: ours or licensed, with the photographer credited.

## components/admin/tabs/LocksPanel.tsx

- Before: How often the sheet opened on it, and how often a purchase followed in that sheet.
  After: How often the sheet opened on it, and how often someone bought.
- Before: Counted from 1.9: each time the upgrade sheet opens on something that needs Plus, and each purchase made in that sheet, with the kind of device and the day. No reader, no account, no page. Purchases on the pricing page and restores are not here. On the iPhone nothing is locked until the App Store sells Plus, so iPhone readers meet no lock.
  After: Each time the upgrade sheet opens on something that needs Plus, and each purchase in it; no reader is named.

## components/admin/tabs/MarketplaceTab.tsx

- Before: Percent of the goods total, never of shipping. 10% minimum. Applies to future orders only; past ones keep the rate they were charged.
  After: Percent of goods, not shipping; 10% minimum; future orders only.

## components/admin/tabs/MessagesTab.tsx

- Before: The support inbox could not be read. This is not an empty inbox, so nothing here is saying there are no tickets. Reload, and sign in again if that does not help.
  After: The inbox did not load; this is not an empty inbox.

## components/admin/tabs/OnboardingTab.tsx

- Before: Told from the answers each count already carries. A count does not say whether a practicing reader is coming back after time away, so both stand under Practicing. Another Christian tradition is not counted yet, so those readers stand among the newcomers and seekers. A share shows once twenty readers could have come back.
  After: Grouped from each reader's answers; a share shows once twenty readers could have come back.
- Before: The first thing a reader asked for. It says nothing of their faith, so it is the first way to cut every number.
  After: The first thing a reader asked for, the first way to cut every number.

## components/admin/tabs/OrdersTab.tsx

- Before: The orders could not be read. This is not an empty list: reload, and sign in again if that does not help.
  After: The orders did not load; this is not an empty list.
- Before: The dates under each stage need the order history table (20260920000000_order_events.sql). The stages work without it.
  After: Dates under each stage wait on the order history update.

## components/admin/tabs/RevenueTab.tsx

- Before: Kept orders only. A checkout counts as walked away from once Stripe's 24 hour session has run out unpaid.
  After: A checkout counts as walked away from once its 24 hours run out unpaid.
- Before: Plus is estimated here (paying members × the monthly list price), so it counts a member in a free trial as paying and an annual member at the monthly price. Set REVENUECAT_V2_API_KEY (a v2 secret key with charts_metrics:overview:read) and REVENUECAT_PROJECT_ID to replace it with what members actually paid. Shop figures are realized.
  After: Plus is estimated (members × the monthly price) until REVENUECAT_V2_API_KEY and REVENUECAT_PROJECT_ID are set.
- Before: The shop, Plus and the EIKON Box, each in its own colour, refunds under the line: the chart Money draws, for all time.
  After: The shop, Plus and the EIKON Box for all time, refunds under the line.
- Before: . List price alone would have implied an MRR of <Sensitive value={money(data.subscriptions.estimatedMrrCents)} />; the difference is annual plans, trials, regional prices and discounts.
  After: . At list price it would be <Sensitive value={money(data.subscriptions.estimatedMrrCents)} />.

## components/admin/tabs/ScreensTab.tsx

- Before: Counted from 1.8 on: each time the app is put away, the screen that was showing and for how long.
  After: The screen showing when the app was put away, and for how long.
- Before: A visit ends after 30 minutes with nothing from it, and one still going is not counted as left. The time on a screen runs from opening it to opening the next one, capped at 30 minutes, so a screen a reader left from has none. The tracker’s 20 second pings while a page stays open are not views. A leave rate is named in a sentence only for a screen opened {RATE_FLOOR} times or more.
  After: A visit ends after 30 idle minutes; a leave rate is named only for screens opened {RATE_FLOOR} times or more.

## components/admin/tabs/ShopTab.tsx

- Before: Supplier links are not checked here. A real listing and a made-up id both answer 200 behind the same bot wall, so a link sweep would call every one of them dead.
  After: Supplier links are not checked here: their sites block automatic checks.
- Before: Stock is one count per piece today, shown as general stock: the split into shippable and quality control is not recorded yet, and a piece kept for quality control is never shipped.
  After: Stock is one count per piece for now; quality control is not split out yet.
- Before: Each counted piece against the line that sends you a push when a sale crosses it.
  After: Each piece's stock against the line that sends you a push.
- Before: It leaves the shop and this list straight away, and any cart holding it can no longer check it out.
  After: It leaves the shop at once, and carts holding it can no longer check out.
- Before: Real sales off the site: in person, at events, another shop. The shop shows them added to the site's own count.
  After: Sales off the site (in person, at events, another shop), added to the site's count.
- Before: The primary photo is hosted on a supplier CDN, so the rights gate hides this listing from shoppers even while it is published. Upload an owned or licensed photo to make it live.
  After: Hidden from shoppers: its main photo is the supplier's. Upload your own to make it live.

## components/admin/tabs/SourcesTab.tsx

- Before: Where each visit came from and what it was read on. Counted from visits, not people.
  After: Counted by visit, not by person.
- Before: The apps are left out here: an app is opened, not arrived at. Direct is a typed address, a bookmark, or a link from somewhere that does not say where it was (most mail and chat apps).
  After: Website visits only. Direct is a typed address, a bookmark or an unnamed link.
- Before: Every place that sent at least one visit, most first. Direct visits have no place to name.
  After: Every place that sent a visit, most first.
- Before: Counted from the first {data.partial.rows.toLocaleString()} visits only, so every figure below is short. Pick a shorter range for a whole count.
  After: Only the first {data.partial.rows.toLocaleString()} visits are counted; pick a shorter range for all of them.
- Before: Since October 6, 2026 the links in our own emails end in a short tag, so a visit from one is named here as “Our email” whatever the mail app hides. Emails sent before that day have none, and their readers still arrive as Direct. To name a link you post yourself, end it with <code>?via=tiktok-bio</code> or <code>?via=discord-news</code>: the first word is the place, the rest is yours.
  After: Links in our emails since Oct 6 show as “Our email”. To name your own link, end it with <code>?via=tiktok-bio</code>: the first word is the place.

## components/admin/tabs/SourcingTab.tsx

- Before: subtitle={`Most valuable first. Staleness weighted by what a wrong cost would cost: a thin margin selling ${data?.volumeWindowDays ?? 90} days' worth outranks an old check on something nobody buys`}
  After: subtitle="Most valuable first: what a wrong cost would cost the most."

## components/admin/tabs/SubscriptionsTab.tsx

- Before: The subscription counts could not be read. The dashes below are missing figures, not zero subscribers.
  After: The counts did not load; the dashes are missing figures, not zero.
- Before: Queues a sealed gift box. They claim it themselves; the time stacks on top of any they already have.
  After: A sealed gift box they claim themselves; the time adds to any they have.
- Before: The account must have signed in at least once. Granting the same email again updates the plan and extends the end date.
  After: The account must have signed in once; granting again extends the end date.
- Before: Start dates come from the RevenueCat REST API. Set REVENUECAT_REST_API_KEY in the environment to show them; next-billing and everything else works from the database now.
  After: Start dates show once REVENUECAT_REST_API_KEY is set; everything else already works.

## components/admin/tabs/SustainabilityTab.tsx

- Before: The cost lines could not be read. This is not an empty table, so nothing here is offering to rebuild it. /support is still serving whatever it last had.
  After: The cost lines did not load; this is not an empty list, and /support is unaffected.
- Before: did not answer. That is a 403 if this session is not on ADMIN_EMAILS, or a network failure otherwise; the request cannot tell the two apart. Nothing has been changed, and the public /support page is unaffected.
  After: did not answer; nothing changed, and /support is unaffected.

## components/admin/tabs/TrafficViews.tsx

- Before: Pages opened are recorded; button presses are not. A visit here is a browser tab or the app, never a name.
  After: Pages opened are counted, not button presses, and never a name.

## components/admin/tabs/UsageTab.tsx

- Before: Your use is not being kept yet: the usage table is not on the database. Once docs/1.8-build/sql/admin-usage.sql has run, the admin starts keeping it, and this page says what it learns.
  After: Your use is not kept yet; it starts once the usage update has run.
- Before: Nothing to suggest: your rail already follows your use, or there is not enough of it yet to say.
  After: Nothing to suggest yet.

## components/owner/InvestorPanel.tsx

- Before: The plan's numbers did not load. Reloading tells you whether it was the network or the server.
  After: The plan's numbers did not load; reload to try again.
- Before: The live read failed, so the investor page is showing the figures printed in it. The plan above is unaffected.
  After: The live numbers did not load, so the investor page shows its printed figures.
- Before: Everything here is what purifyapp.net/invest shows, from the same code. The page refreshes within the hour; this reads fresh
  After: What purifyapp.net/invest shows, read fresh
- Before: Revenue a year is subscriptions {live.subscriptions.source === "revenuecat" ? "as RevenueCat bills them" : "at list price"} (monthly revenue times twelve) plus the shop's paid orders in the last 30 days, less refunds, times twelve, before store fees.
  After: Each is a month times twelve, before store fees; subscriptions {live.subscriptions.source === "revenuecat" ? "as RevenueCat bills them" : "at list price"}.
- Before: today. The targets live in lib/invest/plan.ts, the one place this view and the investor page read.
  After: today.

## components/owner/OwnerDashboard.tsx

- Before: Every input here could be measured. None of them can be today, and each says why.
  After: Each input could be measured; none can be yet, and each says why.
- Before: Solid is today held flat. Dashed is where the assumptions lead. Drag a slider and watch the curve bend: the size of that bend is the sensitivity of the input.
  After: Solid is today held flat; dashed is where the assumptions lead.
- Before: Share of its own addressable pool, both sides measured the same way. The comparison that matters, in whichever direction it actually falls.
  After: Each side's share of its own pool, measured the same way.
- Before: The same engine, run twice per market: once with the language shipped and once without. The difference is the lift.
  After: Each market run with the language and without; the difference is the lift.
- Before: Every figure here is a judgement someone can overrule. Edit data/market/markets.ts and the whole dashboard moves.
  After: Every figure here is a judgement; change it and the dashboard moves.
- Before: sessions from the United States are not shown above. They could be Orthodox, Roman Catholic, or someone who found a saint through TikTok, and nothing in the data tells them apart until a tradition attribute exists. Assigning them would inflate the market this app most wants to believe in.
  After: sessions from the United States are left out: nothing yet says which of them are Orthodox.

## lib/admin/pages.ts

- Before: What you paid for Purify from your own Cash App before Purify had its own bank. Kept on this device only.
  After: What you paid from your own Cash App before Purify had a bank.
- Before: What readers open, the daily catechism, the store ratings, the chants' cleared words, and what waits for a priest's review.
  After: What readers open, store ratings, chant words, and the priest's review.
- Before: Who is on the site now: where, on what, how they found Purify, and the pages they opened.
  After: Who is on the site now, and what they are reading.
- Before: Every email Purify sends: the release email, the lists, what is going out, and who was written to.
  After: Every email Purify sends, and who it reached.
- Before: Which Bibles are downloaded, which plans are begun and finished, the journal, and the versions readers run.
  After: What readers use: Bibles, plans, the journal and app versions.
- Before: Whether the services we rely on answer, and what the library holds.
  After: Whether our services answer, and what the library holds.
