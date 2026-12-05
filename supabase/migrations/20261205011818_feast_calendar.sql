-- The saint of the day for each calendar (2.0, his word of 2026-12-05). Two posts a day, one for
-- the New Calendar and one for the Old. Every feast post before this was the New Calendar's, and a
-- post written without a calendar (the server before this deploy) is the New Calendar's too.
--
-- Signed off by the owner on 2026-12-05 ("yes for all", to the SQL in
-- docs/plans/v2.0/asks-2026-12-05.md, part D), before any merge to main. It runs on the push to
-- main that carries it (the Supabase integration), and it can run twice: each statement is
-- guarded, so a hand run before the merge leaves the integration's run with nothing to do.
--
-- The code reads it in lib/community/feast.ts (the Old Calendar's thread) and
-- app/api/community/posts/route.ts (who is sent which); both work without it, as before.

alter table public.community_posts
  add column if not exists feast_calendar text not null default 'new';

alter table public.community_posts
  drop constraint if exists community_posts_feast_calendar_check;
alter table public.community_posts
  add constraint community_posts_feast_calendar_check check (feast_calendar in ('new', 'old'));

-- One a day for each calendar, where there was one a day. The new index stands before the old goes.
create unique index if not exists community_posts_feast_day_calendar_key
  on public.community_posts (feast_day, feast_calendar) where feast_day is not null;
drop index if exists public.community_posts_feast_day_key;
