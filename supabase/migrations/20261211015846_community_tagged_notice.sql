-- 2.1: a Community notice for a post the owner has tagged.
--
-- His word, 2026-12-11: "add a notifier that signifies that the users request
-- has been taken into account (send the user a notification after we tag their
-- post) (this post had been taken into account by Purify)". When he tags a
-- reader's post (app/api/community/tags), its author is sent one notice of the
-- new kind 'tagged', from Purify (lib/community/notify.ts, notifyOfTag). The
-- 1.9 and 2.0 apps never see one: they ask the inbox with ?inbox=2, and only
-- an inbox that asks with ?inbox=3 is answered with it
-- (app/api/community/notifications).
--
-- Every kind before it is kept, as 20261111023026_care_note.sql left them.
-- Safe to run twice: the check is dropped if it is there and added again, and
-- `not valid` leaves the rows already written unread.
alter table public.community_notifications drop constraint if exists community_notifications_kind_check;
alter table public.community_notifications add constraint community_notifications_kind_check check (
  kind in ('reply', 'mention', 'follow', 'name_day', 'prayed', 'gift', 'question', 'answer', 'approved', 'removed', 'care', 'tagged')
) not valid;
