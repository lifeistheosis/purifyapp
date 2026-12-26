# Notifications revamp: a plan for his yes

His word, 2026-12-18: "I wanted to show the actual history and I want it to be easily swipeable. So for example, you
could swipe left, remove it, remove the notification ... revamp the design so it easily shows the notifications, it
shows it good, minimalist, clean, and in a swipeable format", "when we move to version 2.1, the version 2.0 gets
unpinned and it gets put down on the list", "your prayer notification also shows there", "whenever something new
gets added to the shop", "someone can customize their notifications on what notifications they receive", outside the
app "distinctions on which notifications. So community, the shop, updates", "the notifications in the app, I wanted
to show everything ... your community activity, right? When someone likes, shares, comments", "Remove the notification
for Purify posts", and "when we post on YouTube, we're gonna actually showcase that on the notifications. That's gonna
be one of the things that is pinned alongside the latest update that's gonna be pinned."

Nothing here is built until he says yes. By "A release ships finished" it goes into 2.1, and 2.1's day moves for it.

## The bell today (`components/nav/NotificationsSheet.tsx`)

- **Pinned**: this release alone (its picture, "Purify 2.1").
- Then a section for each source, each under its own heading: Downloads, Your orders, Pray together, Notifications
  (other readers: replies, mentions, follows, prayers, gifts, questions and answers), From Purify (a post approved or
  removed, a care note, a tag).
- No history of past updates; nothing can be removed; no prayer reminders, no shop, no YouTube; likes and shares are
  never notified.
- Outside the app (Settings, Notifications: `PushOptIn`, `CommunityPushSwitch`, `EmailPreferences`): prayer reminders
  at the reader's times, one switch for Community (`profiles.push_community`, off until asked for), and email.

## The proposal

### 1. One list, newest first, two pinned on top

- **Pinned**: the newest update (its picture and name) and the newest YouTube video (its picture and title). When 2.2
  comes, 2.1 leaves the pin and stands in the list on its own date; when a new video comes, the last one does the same.
- **The list**: everything else in one stream, newest first, under quiet day headings (Today, Yesterday, This week,
  Earlier). Each row: a small round mark for its kind (an icon from `components/ui/icons`), one line saying what
  happened, a quiet line with when, and a dot while it is unread. A tap opens the thing itself.
- **What it holds**: community (replies, comments, mentions, likes, shares, follows, prayers, gifts, answers); your
  prayer reminders ("Time for Morning Prayers"); new in the shop; past updates; your orders; downloads; notes from
  Purify about your own posts. Never Purify's own community posts (his word).
- **Likes gathered**: "Maria and 3 others liked your post" is one row, not four.
- History is kept for 90 days.

### 2. Swipe

- Swipe a row left and it slides away, removed, with "Removed. Undo" at the foot for a few seconds.
- The same remove is in each row's menu, for readers who cannot swipe (a keyboard, a screen reader).
- The two pinned rows are not swiped away: each leaves when the next one comes.

### 3. Settings, Notifications: what reaches your phone

- Four switches, one line each: **Prayer reminders** (with their times), **Community**, **Shop**, **Updates** (new
  versions and new videos).
- The list in the app always shows everything; the switches decide only what reaches the phone from outside the app.

### 4. YouTube

- The website reads the channel's own public feed every hour and hands the newest videos to the apps (a new route; no
  database change). The app pins the newest.

## What it needs on the server

- Two switches for alerts outside the app: Shop and Updates, kept beside `profiles.push_community`.
- Likes and shares as community notifications: new kinds, and the sender for them.
- If removals are to follow a reader to every device: one small table of what each reader removed.
- Every line of SQL waits for his yes, and is written to run twice (AGENTS.md).

## How big, how hard, the risk

- **A major change.** A new bell, swipe, one history from seven sources, two new switches and their senders, likes and
  shares, a YouTube route.
- **Hard in places.** A swipe that feels right on Android and iPhone; old store apps must keep working, so the routes
  they call stay as they are and new routes are added beside them (`scripts/apps-compat.mjs`).
- **Some risk.** The database changes reach production, so each waits for his yes; every alert sender must respect the
  reader's switches, each held by its own test.

## His answers, 2026-12-18

- **YouTube**: "Yes, I'll send the link". The bell is built for the channel; it shows the newest video once the link
  is in.
- **Removing**: "On all their devices". One small table of what each reader removed, its SQL for his yes.
- **New alerts**: "Off until turned on". Shop and Updates start off, as Community did.
- **Shop alert**: "You press Send in admin". New pieces stand in the bell by themselves; the alert to the phone goes
  only when he sends it.

## The drawing, and why each choice

Drawn from the app's own export with the draft (`held.patch`, built in its own checkout), at 390 by 844, signed in
as a stand-in reader with sample notices, a sample video (the channel is not linked yet) and a sample piece; every
part passed checkMock (`draw.mjs`).

1. **Two pinned, side by side.** The newest update and the newest video each on their own picture, words under it.
   His word put them side by side ("pinned alongside the latest update"); two half cards keep both in the first
   screen without pushing the list down. With no video, the update takes the whole width.
2. **One list under day headings, on the sheet's own ground.** Today, Yesterday, This week, Earlier. No boxes and no
   arrows: a row is a round mark, one line of what happened, and a quiet line of when. Fewer lines than today's
   boxed sections, so more fits and it reads as one history.
3. **A mark for each kind.** The same glyphs the inbox uses (a heart for likes, a speech bubble for replies, hands
   for prayers), the cross for updates, a play mark for videos, a candle for prayer reminders, a tag for the shop:
   the list can be read down its left edge.
4. **Likes gathered.** "Maria and 2 others liked your post" is one row, so a popular post does not bury the rest.
5. **The house's own swipe.** The same swipe as Saved and the journal: the row follows the finger, "Remove" shows on
   a faint ground (no red), past 40 percent it goes, and Undo stands at the foot over the sheet. A Remove button
   is there for the keyboard and a screen reader, so nothing is swipe-only.
6. **Prayer reminders for their day only.** "Time for Morning Prayers" shows from its time that day and then leaves,
   so two reminders a day never crowd the history.
7. **Past updates: the two before.** 2.0 and 1.9 stand in the list on their days; patches and older releases stay
   out, so readers who never had them are not shown a long run of old news.
8. **Settings: one card, three switches.** Under "On your phone": Community, Shop, Updates, one short line each. The
   bell inside the app shows everything whatever they say.

## Found while drawing

- **Old apps would call a like a reply.** Build 113's bell, given a "like" notice, says "Maria replied to your
  post": its words fall back to a reply for a kind it does not know. So likes and shares go only to apps that ask
  for them (the inbox's `inbox=4`, as `inbox=3` brought the tag notice), and the store builds in readers' hands are
  never sent one (`scripts/apps-compat.mjs`).
- In the drawing, Settings' Prayer reminders card says this device cannot take reminders: the drawing's browser has
  no phone notifications. On a phone it shows the reader's times, as today.

## The order

1. His answers to the questions of 2026-12-18, then a drawing of the new bell and of Settings at 390 wide, from the
   app's own components on the export, each choice with its reason, for his yes.
2. Built with tests; the SQL for his yes.
3. In the next test build, after the gate's findings are mended.

## Built, at his yes (2026-12-18: "Build the new bell")

- **Part 1** (`82340d082`): the bell as drawn (`components/nav/bell/BellRows.tsx`, `lib/notifications/feed.ts`,
  `sources.ts`, `removed.ts`); likes as notices (`lib/community/notify.ts`, `notifyOfLike`, from the reactions
  route), once for each reader and post, never a push; the inbox hands likes and shares only to apps that ask with
  `inbox=4`; Settings' card of Community, Shop and Updates, Shop and Updates kept on the profile and drawn only once
  the database can keep them; every new word in all 21 languages.
- **Part 2** (`e2f9e03cb`): `/api/notifications/videos` (the channel's own feed, hourly; pictures through the
  website), `/api/shop/new`, `/api/notifications/removed` (removals on the reader's account, brought down once an
  open), and the admin's push composer's two new audiences, "Shop alerts" and "Update alerts", which reach only the
  readers who turned them on and are refused rather than widened before the columns exist.
- **Never a push for a like.** Likes come in bursts; a phone that sounded for each would be noise. The bell gathers
  them. So Community's line in Settings says "Replies, mentions, follows and prayers".

## Waiting

- **The SQL is signed** (his words, 2026-12-18: "Approve the SQL"), `supabase/migrations/20261218103555_notifications_revamp.sql`:
  likes and shares as inbox kinds, the two switches (`profiles.push_shop`, `push_updates`, off until turned on), the
  table of removals with its rules (each reader their own rows), and the broadcast log's two audiences. It runs on
  the merge to main, and every part of the bell works without it until then.
- **The YouTube channel's link**: `lib/notifications/youtube.ts`, `YOUTUBE_CHANNEL_ID`. Until it is in, the update
  takes the pinned row's whole width.
- **Shares**: Community posts cannot be shared today, so there is nothing to tell an author of. The kind is ready in
  the inbox and the SQL; a Share on posts is a design of its own, for his yes.


## Live on the website

His words in this chat, 2026-12-18 about 18:38 UTC: "Put it live now" (the overseer had passed on his "put the bell
live" at 17:57; the push waited for his own word here, as it carries a migration). Main `5402408c9`, pushed 18:41
UTC, served from 18:53: the bell's four parts (`82340d082`, `e2f9e03cb`, `c25f6f6ab`, `516d57741`) picked onto main
without the 2.1 naming (`6db6f39e3`), and the bell's release list written again from the website's own notes (2.0
newest). Before the push, on main's tree: typecheck, the unit suite, the website build and the store apps' check
(`scripts/apps-compat.mjs`: 1.9 and 2.0 still served; the inbox answers likes and shares only to an app asking with
`?inbox=4`, the profile only gains two fields) all passed.

Checked live: Supabase Preview success on `5402408c9`; `profiles.push_shop` and `push_updates` and the table
`notification_removals` answer the website's public key (200; a column or a table that is not there answers 400 or
404); `/`, `/shop` and `/api/app/release` 200; `/api/notifications/videos` 200 with no videos (the channel's link is
still to come); `/api/shop/new` 200 with the newest pieces; the inbox and the removals 401 to a caller with no
session; every new route answers the apps' preflight from `https://localhost`. The branch has main's history merged
back (`2b697893b`).
