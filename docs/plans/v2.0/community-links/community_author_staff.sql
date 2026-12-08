-- Links that work in the words of Purify's staff: a label on every post and reply.
--
-- His word, 2026-12-08: "allow links from moderators and owner to be clickable in
-- the messages". A reader's link stays plain text, as it always has (the spam
-- guard, lib/community/spam.ts, holds links from new accounts). A link written
-- by the team, a moderator or the owner is drawn as a link.
--
-- NOT APPLIED YET, AND NOT IN supabase/migrations/ YET. It waits for his yes on this SQL (AGENTS.md: a migration that
-- reaches main runs against production). Until it has run, the feed reads
-- without the column (app/api/community/posts/route.ts and the replies route
-- fall back), and only the owner's posts carry working links, by author_verified.
--
-- ── Why a column ────────────────────────────────────────────────────────
-- The feed may never know who wrote a post: it never reads user_id
-- (20260802000100_revoke_public_user_id.sql, and
-- lib/security/__tests__/publicColumnExposure.test.ts refuses it). So, like
-- author_verified (20260901000000_community_author_verified.sql), the answer is a
-- boolean kept on the row by trigger, recomputed from the source whenever the
-- source changes.
--
-- author_staff is true when the author holds the team or moderator badge
-- (public.user_badges), or is verified (public.user_verification, status
-- 'verified'), which the owner's account is. The same people who moderate
-- (lib/community/trustServer.ts, STAFF_BADGES), with the owner by his tick.
--
-- ── Safe to run twice ───────────────────────────────────────────────────
-- Columns are added only if missing, functions replaced, every trigger dropped
-- before it is made, and the backfill touches only rows that differ.
--
-- ── To check after it runs ──────────────────────────────────────────────
-- With the anon key, as AGENTS.md says to probe:
--   community_posts?select=id,author_staff&limit=1          -> 200 (column there)
--   community_post_replies?select=id,author_staff&limit=1   -> 200
-- A 42501 there means the column exists and readers may not select it, which is
-- fine: the feed reads it with the service role.

set lock_timeout = '3s';
set statement_timeout = '60s';

alter table public.community_posts
  add column if not exists author_staff boolean not null default false;
alter table public.community_post_replies
  add column if not exists author_staff boolean not null default false;

comment on column public.community_posts.author_staff is
  'Denormalised: the author holds the team or moderator badge, or is verified. The feed reads THIS, never user_id; links in such words are drawn as links (2026-12-08).';
comment on column public.community_post_replies.author_staff is
  'Denormalised: the author holds the team or moderator badge, or is verified. The feed reads THIS, never user_id; links in such words are drawn as links (2026-12-08).';

-- Whether one account is staff. Never callable by a reader: given an id, it
-- would say who moderates.
create or replace function public.community_author_is_staff(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from public.user_badges b
            where b.user_id = target and b.badge in ('team', 'moderator')
         )
      or exists (
           select 1 from public.user_verification v
            where v.user_id = target and v.status = 'verified'
         );
$$;

revoke all on function public.community_author_is_staff(uuid) from public, anon, authenticated;

-- A new post or reply is stamped as it is written.
create or replace function public.community_set_author_staff_on_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.author_staff := new.user_id is not null and public.community_author_is_staff(new.user_id);
  return new;
end;
$$;

drop trigger if exists community_posts_author_staff on public.community_posts;
create trigger community_posts_author_staff
  before insert on public.community_posts
  for each row execute function public.community_set_author_staff_on_insert();

drop trigger if exists community_post_replies_author_staff on public.community_post_replies;
create trigger community_post_replies_author_staff
  before insert on public.community_post_replies
  for each row execute function public.community_set_author_staff_on_insert();

-- A badge given or taken, or a verification decided: that person's words are
-- stamped again, so a moderator who steps down stops carrying links at once.
create or replace function public.community_apply_author_staff()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  target uuid := coalesce(new.user_id, old.user_id);
  is_staff boolean;
begin
  is_staff := public.community_author_is_staff(target);

  update public.community_posts p
     set author_staff = is_staff
   where p.user_id = target
     and p.author_staff is distinct from is_staff;

  update public.community_post_replies r
     set author_staff = is_staff
   where r.user_id = target
     and r.author_staff is distinct from is_staff;

  return null;
end;
$$;

drop trigger if exists community_author_staff_badges on public.user_badges;
create trigger community_author_staff_badges
  after insert or update or delete on public.user_badges
  for each row execute function public.community_apply_author_staff();

drop trigger if exists community_author_staff_verification on public.user_verification;
create trigger community_author_staff_verification
  after insert or update or delete on public.user_verification
  for each row execute function public.community_apply_author_staff();

-- What is already written, by the people who are staff today.
update public.community_posts p
   set author_staff = true
 where not p.author_staff
   and public.community_author_is_staff(p.user_id);

update public.community_post_replies r
   set author_staff = true
 where not r.author_staff
   and public.community_author_is_staff(r.user_id);
