-- 2.1: the notifications revamp (docs/plans/v2.1/notifications-revamp/).
--
-- His word, 2026-12-18: "I wanted to show the actual history and I want it to be easily swipeable ... someone can
-- customize their notifications on what notifications they receive ... So community, the shop, updates ... When
-- someone likes, shares, comments". His answers the same day: a removed notification is gone "On all their
-- devices"; the new alerts are "Off until turned on"; a shop alert goes when "You press Send in admin".
--
-- SIGNED 2026-12-18, his words "Approve the SQL", answering the question "Approve the database change for the new
-- notifications?" after its four parts were named to him in plain words (likes and shares as inbox kinds, the two
-- switches off by default, the table of removals that each reader alone can read, the broadcast log's two
-- audiences). Not run by hand: the integration runs it on the merge to main. Until it has run, the app works
-- without it: a like writes no notice (the database refuses the kind and the like still counts), the two new
-- switches are not drawn, and removals are kept on each device alone.
--
-- Safe to run twice: each statement is "if not exists", or drops what it adds before adding it.

-- 1. Likes and shares in the inbox. Every kind before them is kept, as 20261211015846_community_tagged_notice.sql
--    left them. The 1.9, 2.0 and 2.1-before-this apps never see one: they ask the inbox with ?inbox=2 or 3, and
--    only an inbox that asks with ?inbox=4 is answered with them (app/api/community/notifications).
alter table public.community_notifications drop constraint if exists community_notifications_kind_check;
alter table public.community_notifications add constraint community_notifications_kind_check check (
  kind in ('reply', 'mention', 'follow', 'name_day', 'prayed', 'gift', 'question', 'answer', 'approved', 'removed', 'care', 'tagged', 'like', 'share')
) not valid;

-- 2. Two alerts outside the app, beside push_community (20261005000000_community_three.sql): new pieces in the
--    shop, and new versions and videos. Off until the reader turns them on.
alter table public.profiles add column if not exists push_shop boolean not null default false;
alter table public.profiles add column if not exists push_updates boolean not null default false;
comment on column public.profiles.push_shop is
  'The reader asked for an alert on their phone when Purify sends word of a new piece in the shop (2.1). Off until turned on.';
comment on column public.profiles.push_updates is
  'The reader asked for an alert on their phone for a new version of Purify or a new video (2.1). Off until turned on.';

-- 3. What each reader swiped out of the bell, by the row's key ("update:2.0", "video:<id>", "community:<id>",
--    lib/notifications/feed.ts), so a removal follows them to every device. Their own rows only.
create table if not exists public.notification_removals (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (char_length(key) between 1 and 200),
  removed_at timestamptz not null default now(),
  primary key (user_id, key)
);
comment on table public.notification_removals is
  'What a reader removed from the bell, by the row''s key, so it stays removed on every device (2.1).';

alter table public.notification_removals enable row level security;

drop policy if exists "notification_removals_own_read" on public.notification_removals;
create policy "notification_removals_own_read"
  on public.notification_removals for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "notification_removals_own_insert" on public.notification_removals;
create policy "notification_removals_own_insert"
  on public.notification_removals for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "notification_removals_own_delete" on public.notification_removals;
create policy "notification_removals_own_delete"
  on public.notification_removals for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, delete on public.notification_removals to authenticated;

-- 4. The admin's broadcast to the readers who asked for shop or update alerts (lib/push/audience.ts) is logged
--    under its own name; every audience before them is kept, as 20260717000000_push_broadcasts.sql made them.
alter table public.push_broadcasts drop constraint if exists push_broadcasts_audience_check;
alter table public.push_broadcasts add constraint push_broadcasts_audience_check check (
  audience in ('all', 'plus', 'pro', 'web', 'native', 'shop', 'updates')
) not valid;
