# Owner pulse: Purify's activity on his phone

His word (2026-12-08, after the 2.0 drop): "I want to get notifications on my phone pretty much for any activity, right? Every activity. When someone goes on the website, it says, oh, someone is reading. And then if 2 people go, or if more than 1 go, it says 2 people are currently reading right now. So it shows like an active status, and then it shows the peak, right? Sends me active notification like, did we beat yesterday? We're approaching the reset for the day. Here's how we're doing."

And: "I don't want it to just be on the home section. I want it to be on every page. So traffic, money, readers."

Plan only. Nothing is built until his yes on the choices at the end.

## What is there today

- **In the admin, on every page.** The pop-ups live in the top bar every page shares (`components/admin/ActivityFeed.tsx`, mounted by `AdminShell.tsx`): a reader from a new country ("Someone just started reading"), new accounts, an order, a new member, and "Today has passed yesterday". Checked on 2026-12-08 on the Releases page at phone size: a made-up reader from Greece showed as a pop-up there, not only on Home. They show only while the admin is open, and a reader from a country already reading makes no pop-up.
- **On his phone with the admin shut** (`lib/admin/ownerAlert.ts`, `notifyOwner`): orders and refunds (the Stripe webhook), the hourly goals (`app/api/cron/hourly-goals`), the morning brief. They go to the devices of the accounts in `ADMIN_EMAILS`, in the Purify app and by web push, on the keys readers' notifications already use.

## What would be added

On his phone, and as a line on every admin page:

- "Someone is reading Purify now" when the count goes from none to one, and "3 people are reading now" as it rises. Reading now is counted as the admin counts it: a visit seen in the last 90 seconds (`analytics_sessions.last_seen`, `app/api/admin/stats`).
- "New peak today: 7 reading at once."
- "Today has passed yesterday: 754 readers", once a day.
- An hour before the day ends: "1 hour left today: 702 readers, 52 short of yesterday" (or "52 ahead").
- In the admin's top bar on every page: "3 reading now · peak 7".

## How

- A check every minute: a new route, `app/api/cron/owner-pulse`, behind `CRON_SECRET` like the other checks, and a Render cron that calls it on `* * * * *` (his step on Render; the steps come with the build).
- Each run reads two small counts: visits seen in the last 90 seconds, and today's readers (with yesterday's, read once a day). What has been said today (the peak, the last count told, passed yesterday, the hour-left note) is kept in `site_settings` under `owner_pulse`, so no migration is needed and nothing is said twice.
- It sends with `notifyOwner`: no new keys, and a failed send never breaks the check.
- The words follow the owner's hand-written bar for notifications (`lib/push/doctrine.ts`, `byHand`): digits allowed, no em dashes.

## Cost and risk

- Some risk. About 1,440 runs a day, each with two small counts. The database is on Supabase's free quota, whose grace ends on 11 December (`docs/NOW.md`, Waiting on him, item 2). If the quota is tight, the check can run every 5 minutes instead.
- Noise. On a busy day, a notification for every rise can mean dozens. The choices below set the cap.

## His choices

1. **How often:** every rise in readers, or at most one every 10 minutes (peaks and the day's marks always), or only peaks and the day's marks.
2. **The day:** the admin's day ends at midnight UTC today. Keep that, or use his own time zone (name it).
3. **Quiet hours:** none, or a window when nothing is sent (for example 11pm to 7am his time).
4. **Render:** add the every-minute cron when it is built (the steps come with it).
