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

## The order

1. His answers to the questions of 2026-12-18, then a drawing of the new bell and of Settings at 390 wide, from the
   app's own components on the export, each choice with its reason, for his yes.
2. Built with tests; the SQL for his yes.
3. In the next test build, after the gate's findings are mended.
