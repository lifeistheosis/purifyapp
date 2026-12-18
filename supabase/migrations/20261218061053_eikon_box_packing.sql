-- The EIKON Box's shelf, packing kit and each person's box (docs/plans/shop/eikon-box-packing.md).
--
-- His word, 2026-12-18: "I want to be able to put the stock that we have ... easily assign the boxes, even the
-- packaging ... from the box to the tape, to the stuffing, to the other box that's also included", and "12 boxes owed
-- for every person that buys the yearly plan"; his yes to build it with this file: "Build it for real".
--
-- Admin only. Every table has row level security on and no policy: only the service role (the admin's routes)
-- reads or writes them. Readers and the apps never see any of it. Runs twice safely.

-- The shelf: every thing on hand, goods for the boxes and the packaging.
create table if not exists public.eikon_stock_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null check (kind in ('goods', 'packaging')),
  photo_url text check (photo_url is null or char_length(photo_url) <= 1000),
  product_id uuid references public.shop_products(id) on delete set null,
  on_hand int not null default 0 check (on_hand >= 0),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.eikon_stock_items enable row level security;

-- Every change to a count, so the shelf can be traced: an order in, a box packed, a box unpacked, a count set.
create table if not exists public.eikon_stock_moves (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.eikon_stock_items(id) on delete cascade,
  delta int not null,
  reason text not null check (reason in ('add', 'set', 'pack', 'unpack')),
  claim_id uuid references public.eikon_drop_claims(id) on delete set null,
  at timestamptz not null default now()
);
create index if not exists eikon_stock_moves_item_idx on public.eikon_stock_moves (item_id, at desc);
alter table public.eikon_stock_moves enable row level security;

-- The packing kit: what every box takes of each packaging item; `lasts` > 1 is a shared one (a roll of tape).
create table if not exists public.eikon_packing_kit (
  item_id uuid primary key references public.eikon_stock_items(id) on delete cascade,
  qty int not null default 1 check (qty >= 1),
  lasts int not null default 1 check (lasts >= 1)
);
alter table public.eikon_packing_kit enable row level security;

-- Each month's goods: with no claim, the month's box every member gets; with a claim, that member's own box.
create table if not exists public.eikon_box_items (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.eikon_drops(id) on delete cascade,
  claim_id uuid references public.eikon_drop_claims(id) on delete cascade,
  item_id uuid not null references public.eikon_stock_items(id) on delete cascade,
  qty int not null check (qty >= 1)
);
create unique index if not exists eikon_box_items_line_idx
  on public.eikon_box_items (drop_id, coalesce(claim_id, '00000000-0000-0000-0000-000000000000'::uuid), item_id);
alter table public.eikon_box_items enable row level security;

-- A member's own box (their goods are the rows with their claim) and what packing their box took off the shelf.
alter table public.eikon_drop_claims
  add column if not exists own_box boolean not null default false,
  add column if not exists packed_took jsonb;

-- The Pro plan's length, read from the purchase's own start and end (lib/eikonBox/contents.ts, planKind), and when
-- that purchase began, so "3 of 12 sent" counts from it. Kept by the RevenueCat webhook.
alter table public.entitlements
  add column if not exists pro_period text check (pro_period is null or pro_period in ('monthly', 'yearly')),
  add column if not exists pro_period_started_at timestamptz;
