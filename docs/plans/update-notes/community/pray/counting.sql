-- How many prayed (N46). NOT A MIGRATION. It lies here until Ven has typed his yes to it and to the line on the privacy page
-- (privacy-line.md, beside it). It goes into supabase/migrations/ in the same push as that line, never before.
--
-- Totals only, as he said Yes to on 2026-12-26. A row is an evening, or a person who is asked for, with one number. No column
-- says who prayed, on which device or from where, and nothing here can be joined to an account.
--
--   Once for each: the device remembers that it has been counted (localStorage), and the route has the usual limit against
--   false taps. So a number may be a little wrong, and it may never say a name.
--   Nothing else is sent: an Amen sends the evening's date, or the id of the person, and no more.
--   "Someone just prayed": only while last_at is less than ten minutes old, and never to a device that prayed in those minutes.
--   Never a zero, never "praying now", and never a number beside a name in a list.
--
-- Written so that it can run twice.

create table if not exists public.prayed_evenings (
  -- The date of the evening where the reader is: nine is said by each one's own clock.
  evening date primary key,
  many integer not null default 0 check (many >= 0)
);

create table if not exists public.prayed_for (
  -- Goes with the request: what is taken down or deleted takes its number along.
  campaign_id uuid primary key references public.prayer_campaigns (id) on delete cascade,
  many integer not null default 0 check (many >= 0),
  last_at timestamptz
);

-- Nobody reads or writes these but the website's own routes, which answer with the number alone.
alter table public.prayed_evenings enable row level security;
alter table public.prayed_for enable row level security;
revoke all on public.prayed_evenings, public.prayed_for from anon, authenticated;

create or replace function public.count_evening(p_evening date)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.prayed_evenings as e (evening, many)
  values (p_evening, 1)
  on conflict (evening) do update set many = e.many + 1;
$$;

create or replace function public.count_prayed_for(p_campaign uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.prayed_for as f (campaign_id, many, last_at)
  values (p_campaign, 1, now())
  on conflict (campaign_id) do update set many = f.many + 1, last_at = now();
$$;

revoke all on function public.count_evening(date), public.count_prayed_for(uuid) from public, anon, authenticated;
grant execute on function public.count_evening(date), public.count_prayed_for(uuid) to service_role;

-- What the code needs with it, in the same push:
--   POST /api/campaigns/prayed  { evening: "2027-01-02" } or { campaign: "<uuid>" }; zod, the limit, then one of the two functions.
--     An evening is taken only from nine on somewhere on earth until the next morning is over everywhere:
--     between its 21:00 at UTC+14 and its next 03:00 at UTC-12. A campaign only while it runs and is open to the one who asks.
--   GET /api/campaigns answers also { nine: { tonight, last_night } }; each campaign also { prayed, just_prayed }
--     (lib/campaigns/nine.ts and lib/campaigns/model.ts already read both, and draw nothing while they are missing).
--   The daily upkeep (lib/ops/maintenance.ts) deletes evenings older than a week: only two of them are ever said.
