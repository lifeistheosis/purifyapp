-- Plus for life: twenty Founding Members at $249, then $299 (2.0, the website first).
--
-- His words, 2026-11-30: "I want it to be the most expensive subscription";
-- "just stick with 299 for lifetime"; "we could do $2.49 for the first 20";
-- "20 spots is good. I like that." The plan: docs/plans/v2.0/founding-lifetime.md.
--
-- SIGNED OFF by the owner, 2026-11-30 (his answer: "Yes, run it"), for the silent
-- push of that day (AGENTS.md): merging this to main runs it on production. Written to run twice: every table and index "if not exists",
-- every policy and trigger dropped before it is made, every function
-- "create or replace", the twenty places inserted "on conflict do nothing".
--
-- What it makes:
--   * plus_lifetime: one row for each member who bought Plus for life, with
--     their founding number when they were one of the twenty. A member reads
--     their own row (the account says "Founding Member #7"); nobody else does.
--   * founding_places: the twenty numbered places. A place is held while a
--     buyer is at the checkout and taken when the payment lands, so two buyers
--     never get #20 and nobody pays $249 after the twentieth. The server alone
--     reads and writes it.
--   * A guard on entitlements: while a member holds Plus for life, no write
--     can shorten their Plus (a running Pro subscription still names its own
--     store in plus_source, so Pro is managed and counted where it is paid). A store subscription that ends, a refund of an
--     old subscription, an admin comp: each lands on the same row, and the
--     row keeps its lifetime date. Refunding the lifetime purchase itself
--     (refund_plus_lifetime) is the one way it ends.
--
-- The lifetime date is 2999-12-31, not 'infinity': every reader of
-- plus_until (the apps on 1.9 among them) compares it to now as a JavaScript
-- Date, and new Date('infinity') is not a date.

-- ── The purchases ──────────────────────────────────────────────────────────

create table if not exists public.plus_lifetime (
  user_id uuid primary key references auth.users (id) on delete cascade,
  founding_number smallint check (founding_number between 1 and 20),
  paid_cents integer not null check (paid_cents > 0),
  credit text check (credit in ('plus', 'pro')),
  currency text not null default 'usd' check (char_length(currency) = 3),
  stripe_session_id text not null unique check (char_length(stripe_session_id) <= 255),
  stripe_payment_intent text check (char_length(stripe_payment_intent) <= 255),
  -- What their Plus was before, so a refund puts it back.
  prior_plus_until timestamptz,
  prior_plus_source text,
  paid_at timestamptz not null default now(),
  refunded_at timestamptz
);

-- One holder for each founding number among purchases that stand.
create unique index if not exists plus_lifetime_founding_number
  on public.plus_lifetime (founding_number)
  where founding_number is not null and refunded_at is null;
create index if not exists plus_lifetime_payment_intent on public.plus_lifetime (stripe_payment_intent);

alter table public.plus_lifetime enable row level security;
drop policy if exists "plus_lifetime own row" on public.plus_lifetime;
create policy "plus_lifetime own row" on public.plus_lifetime
  for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete on public.plus_lifetime from anon, authenticated;
-- Said outright rather than left to Supabase's defaults: a member reads their
-- own row (the policy above), the server reads them all.
grant select on public.plus_lifetime to authenticated, service_role;

-- ── The twenty places ──────────────────────────────────────────────────────

create table if not exists public.founding_places (
  number smallint primary key check (number between 1 and 20),
  user_id uuid references auth.users (id) on delete set null,
  stripe_session_id text check (char_length(stripe_session_id) <= 255),
  held_until timestamptz,
  taken_at timestamptz
);
alter table public.founding_places enable row level security;
-- No policy on purpose: the server alone reads it (the count reaches readers
-- through the website's own route).
revoke all on public.founding_places from anon, authenticated;
insert into public.founding_places (number)
  select n from generate_series(1, 20) as n
  on conflict (number) do nothing;

-- How many places can still be bought: neither taken nor held by a checkout in time.
create or replace function public.founding_places_left()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer from public.founding_places
   where taken_at is null and (held_until is null or held_until <= now());
$$;

-- Hold a place for a buyer at the checkout, until p_until. A buyer who holds
-- one already, in time, keeps the same number. Null when all twenty are gone.
create or replace function public.hold_founding_place(p_user uuid, p_until timestamptz)
returns smallint
language plpgsql
security definer
set search_path = public
as $$
declare
  v smallint;
begin
  select number into v from public.founding_places
   where user_id = p_user and taken_at is null and held_until > now()
   order by number limit 1
   for update;
  if v is not null then
    update public.founding_places set held_until = greatest(held_until, p_until) where number = v;
    return v;
  end if;
  select number into v from public.founding_places
   where taken_at is null and (held_until is null or held_until <= now())
   order by number limit 1
   for update skip locked;
  if v is null then
    return null;
  end if;
  update public.founding_places
     set user_id = p_user, held_until = p_until, stripe_session_id = null
   where number = v;
  return v;
end;
$$;

-- The checkout made for a held place: its session, so the place is known by it.
create or replace function public.attach_founding_session(p_number smallint, p_user uuid, p_session text)
returns boolean
language sql
security definer
set search_path = public
as $$
  with done as (
    update public.founding_places set stripe_session_id = p_session
     where number = p_number and user_id = p_user and taken_at is null
    returning 1
  )
  select exists (select 1 from done);
$$;

-- A checkout that did not open, or that Stripe says expired: its place goes
-- back. A place held for a newer session of the same buyer stays held.
create or replace function public.release_founding_place(p_number smallint, p_user uuid, p_session text)
returns boolean
language sql
security definer
set search_path = public
as $$
  with done as (
    update public.founding_places
       set user_id = null, held_until = null, stripe_session_id = null
     where number = p_number and user_id = p_user and taken_at is null
       and (p_session is null or stripe_session_id is null or stripe_session_id = p_session)
    returning 1
  )
  select exists (select 1 from done);
$$;

-- ── The grant ──────────────────────────────────────────────────────────────

-- Settle a paid checkout: the purchase, the founding place, and Plus for life,
-- in one transaction. The Stripe session is the idempotency key.
--   result 'granted'   Plus for life, with founding_number when one was taken
--   result 'duplicate' this session was settled before; nothing changes
--   result 'owned'     the account already holds Plus for life: paid twice,
--                      to be refunded (the webhook tells the owner)
-- A founding checkout whose place was lost (a webhook delayed past its hold)
-- takes the next free place; with none left it is granted without a number,
-- and the webhook tells the owner.
create or replace function public.grant_plus_lifetime(
  p_user uuid,
  p_session text,
  p_payment_intent text,
  p_cents integer,
  p_credit text,
  p_number smallint
)
returns table (result text, founding_number smallint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_number smallint;
  v_prior_until timestamptz;
  v_prior_source text;
begin
  if exists (select 1 from public.plus_lifetime l where l.stripe_session_id = p_session) then
    return query select 'duplicate'::text, (select l.founding_number from public.plus_lifetime l where l.stripe_session_id = p_session);
    return;
  end if;
  if exists (select 1 from public.plus_lifetime l where l.user_id = p_user and l.refunded_at is null) then
    if p_number is not null then
      perform public.release_founding_place(p_number, p_user, p_session);
    end if;
    return query select 'owned'::text, null::smallint;
    return;
  end if;

  if p_number is not null then
    update public.founding_places f
       set taken_at = now(), user_id = p_user, stripe_session_id = p_session, held_until = null
     where f.number = p_number and f.taken_at is null
       and (f.user_id = p_user or f.user_id is null or f.held_until is null or f.held_until <= now())
    returning f.number into v_number;
    if v_number is null then
      update public.founding_places f
         set taken_at = now(), user_id = p_user, stripe_session_id = p_session, held_until = null
       where f.number = (
         select g.number from public.founding_places g
          where g.taken_at is null and (g.held_until is null or g.held_until <= now())
          order by g.number limit 1
          for update skip locked
       )
      returning f.number into v_number;
    end if;
  end if;

  select e.plus_until, e.plus_source into v_prior_until, v_prior_source
    from public.entitlements e where e.user_id = p_user;

  insert into public.plus_lifetime as l
      (user_id, founding_number, paid_cents, credit, stripe_session_id, stripe_payment_intent,
       prior_plus_until, prior_plus_source, paid_at, refunded_at)
  values
      (p_user, v_number, p_cents, p_credit, p_session, p_payment_intent,
       v_prior_until, v_prior_source, now(), null)
  on conflict (user_id) do update
     set founding_number = excluded.founding_number,
         paid_cents = excluded.paid_cents,
         credit = excluded.credit,
         stripe_session_id = excluded.stripe_session_id,
         stripe_payment_intent = excluded.stripe_payment_intent,
         prior_plus_until = excluded.prior_plus_until,
         prior_plus_source = excluded.prior_plus_source,
         paid_at = now(),
         refunded_at = null
   where l.refunded_at is not null;

  -- is_supporter and pro_until stay as they are; the guard below sets the date.
  insert into public.entitlements (user_id, is_supporter, plus_until, plus_source, updated_at)
  values (p_user, false, timestamptz '2999-12-31 00:00:00+00', 'lifetime', now())
  on conflict (user_id) do update
     set plus_until = timestamptz '2999-12-31 00:00:00+00',
         plus_source = case when public.entitlements.pro_until > now() then public.entitlements.plus_source else 'lifetime' end,
         updated_at = now();

  return query select 'granted'::text, v_number;
end;
$$;

-- A refund of the lifetime purchase (Stripe's charge.refunded, or the owner):
-- the purchase is marked, its founding place goes back to the pool, and the
-- member's Plus returns to what it was before, or ends now.
create or replace function public.refund_plus_lifetime(p_payment_intent text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.plus_lifetime%rowtype;
begin
  select * into v from public.plus_lifetime
   where stripe_payment_intent = p_payment_intent and refunded_at is null
   limit 1
   for update;
  if not found then
    return 'none';
  end if;
  update public.plus_lifetime set refunded_at = now() where user_id = v.user_id;
  if v.founding_number is not null then
    update public.founding_places
       set user_id = null, stripe_session_id = null, held_until = null, taken_at = null
     where number = v.founding_number and user_id = v.user_id;
  end if;
  update public.entitlements
     set plus_until = case when v.prior_plus_until > now() then v.prior_plus_until else now() end,
         plus_source = coalesce(v.prior_plus_source, plus_source),
         updated_at = now()
   where user_id = v.user_id;
  return 'refunded';
end;
$$;

-- ── The guard: nothing shortens Plus for life ──────────────────────────────

create or replace function public.keep_plus_for_life()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.plus_lifetime l where l.user_id = new.user_id and l.refunded_at is null) then
    new.plus_until := timestamptz '2999-12-31 00:00:00+00';
    -- Plus for life is told by its date. The source says it too, unless a Pro
    -- subscription is running: then it names where Pro is billed, so Pro is
    -- managed, and counted as income, where it is paid.
    if new.pro_until is null or new.pro_until <= now() then
      new.plus_source := 'lifetime';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists entitlements_keep_plus_for_life on public.entitlements;
create trigger entitlements_keep_plus_for_life
  before insert or update on public.entitlements
  for each row execute function public.keep_plus_for_life();

-- ── Who may call them: the server alone ────────────────────────────────────

revoke execute on function public.founding_places_left() from public;
revoke execute on function public.founding_places_left() from anon;
revoke execute on function public.founding_places_left() from authenticated;
grant execute on function public.founding_places_left() to service_role;

revoke execute on function public.hold_founding_place(uuid, timestamptz) from public;
revoke execute on function public.hold_founding_place(uuid, timestamptz) from anon;
revoke execute on function public.hold_founding_place(uuid, timestamptz) from authenticated;
grant execute on function public.hold_founding_place(uuid, timestamptz) to service_role;

revoke execute on function public.attach_founding_session(smallint, uuid, text) from public;
revoke execute on function public.attach_founding_session(smallint, uuid, text) from anon;
revoke execute on function public.attach_founding_session(smallint, uuid, text) from authenticated;
grant execute on function public.attach_founding_session(smallint, uuid, text) to service_role;

revoke execute on function public.release_founding_place(smallint, uuid, text) from public;
revoke execute on function public.release_founding_place(smallint, uuid, text) from anon;
revoke execute on function public.release_founding_place(smallint, uuid, text) from authenticated;
grant execute on function public.release_founding_place(smallint, uuid, text) to service_role;

revoke execute on function public.grant_plus_lifetime(uuid, text, text, integer, text, smallint) from public;
revoke execute on function public.grant_plus_lifetime(uuid, text, text, integer, text, smallint) from anon;
revoke execute on function public.grant_plus_lifetime(uuid, text, text, integer, text, smallint) from authenticated;
grant execute on function public.grant_plus_lifetime(uuid, text, text, integer, text, smallint) to service_role;

revoke execute on function public.refund_plus_lifetime(text) from public;
revoke execute on function public.refund_plus_lifetime(text) from anon;
revoke execute on function public.refund_plus_lifetime(text) from authenticated;
grant execute on function public.refund_plus_lifetime(text) to service_role;

revoke execute on function public.keep_plus_for_life() from public;
revoke execute on function public.keep_plus_for_life() from anon;
revoke execute on function public.keep_plus_for_life() from authenticated;

notify pgrst, 'reload schema';
