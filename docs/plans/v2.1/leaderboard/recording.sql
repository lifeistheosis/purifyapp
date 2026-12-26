-- The leaderboard's record: where the apps of our niche stand in the stores' searches, day by day
-- (his note 36, 2026-12-24: "create an actual live leaderboard of every listing, both Android and on iOS ... track
-- every single day"). The page and the reasons: docs/plans/v2.1/leaderboard/README.md.
--
-- NOT SIGNED OFF. It waits here, beside its plan, for Edgar's yes. After it, this text is copied into
-- supabase/migrations/ under that day's own stamp and runs with a website push, at his "put it live".
--
-- What it does: makes two new tables. It reads, changes and removes nothing that exists.
-- What is kept: public facts from the stores alone. No reader, no account, no device, no address.
-- Who can use them: the server alone, let in by name. RLS is on with no policy, and the public keys have no rights.
-- Safe to run twice. Proved on Postgres 16 with prove.sh beside this file.
-- The way back: drop table if exists public.niche_looks, public.niche_apps;

-- One row an app, in each store it is in ----------------------------------------------------------------------------

create table if not exists public.niche_apps (
  id         integer generated always as identity primary key,
  store      text not null check (store in ('apple', 'play')),
  -- The store's own id: Apple's number, or Google's package name. Empty while only its name is known, for a
  -- picture of Google Play shows names alone.
  store_id   text check (
               store_id is null
               or (store = 'apple' and store_id ~ '^[0-9]{6,12}$')
               or (store = 'play' and store_id ~ '^[A-Za-z][A-Za-z0-9_]*([.][A-Za-z0-9_]+)+$')
             ),
  name       text not null check (char_length(name) between 1 and 200),
  -- Its name or its text says it is Orthodox Christian, on the day it was last read. The texts are not kept.
  orthodox   boolean not null default false,
  -- His word on it: true, he added it; false, he took it off; empty, the rule decides.
  listed     boolean,
  -- On Google Play alone: the same app on the App Store, so that "Together" counts it once.
  same_as    integer unique references public.niche_apps (id) on delete set null,
  -- As the store said on the day it was last read. Google gives a band of downloads ("1K+"), Apple gives none.
  version    text,
  updated_on date,
  stars      numeric(3, 2) check (stars between 0 and 5),
  downloads  text,
  first_seen date not null default (now() at time zone 'America/New_York')::date,
  read_on    date not null default (now() at time zone 'America/New_York')::date,
  unique (store, store_id),
  check (same_as is null or store = 'play')
);

-- While an app has no id, its name is what tells it from the others.
create unique index if not exists niche_apps_name_idx on public.niche_apps (store, lower(name)) where store_id is null;

comment on table public.niche_apps is
  'The apps found in the stores'' searches for our words: public facts from the stores, one row a store. Service role only.';

-- One row a search, a day --------------------------------------------------------------------------------------------

create table if not exists public.niche_looks (
  -- Edgar's day, in New York, as the page counts it.
  day       date not null,
  -- apple: Apple's own search feed. play: Google Play, from Monday's pictures. google: Google's web search, from our
  -- own Search Console.
  source    text not null check (source in ('apple', 'play', 'google')),
  -- Two small letters, as the stores write them. zz: every country together, as Search Console opens.
  country   text not null check (country ~ '^[a-z]{2}$'),
  term      text not null check (char_length(term) between 1 and 60),
  -- niche_apps.id in the store's own order, the first fifty. A name that could not be read in a picture holds its
  -- place as a null.
  apps      integer[] not null default '{}',
  -- How many ratings each had there that day, in the same order. Empty when they were not read.
  ratings   integer[] not null default '{}',
  -- google alone: our own average place.
  place     numeric(5, 1) check (place >= 1),
  looked_at timestamptz not null default now(),
  -- The same search asked twice in a day is one row.
  primary key (day, source, country, term),
  check (cardinality(apps) <= 50 and cardinality(ratings) in (0, cardinality(apps))),
  -- No answer is never kept, so a missing day can never be read as "not found".
  check (case when source = 'google' then place is not null and cardinality(apps) = 0
              else place is null and cardinality(apps) > 0 end)
);

comment on table public.niche_looks is
  'Each search of the leaderboard, once a day: the first fifty apps in the store''s order. Service role only.';

-- The server alone ---------------------------------------------------------------------------------------------------

-- No policy of any kind, on purpose. The server's own rights are written out: since October 30, 2026 Supabase can hand
-- a new table to nobody, our server included, unless its SQL says so.
alter table public.niche_apps enable row level security;
alter table public.niche_looks enable row level security;
revoke all on table public.niche_apps, public.niche_looks from anon, authenticated;
revoke all on sequence public.niche_apps_id_seq from anon, authenticated;
grant select, insert, update, delete on table public.niche_apps, public.niche_looks to service_role;
