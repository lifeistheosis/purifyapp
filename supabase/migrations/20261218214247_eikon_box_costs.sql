-- What an EIKON Box costs (docs/plans/shop/eikon-box-packing.md, part 5; his word, 2026-12-18: "he buys boxes,
-- packaging, tape and goods and doesn't know what a whole box costs. 1) Track each purchase (what, how many, what he
-- paid) so each thing's unit cost is known. 2) ... see its total cost live against what a member pays (about $20 a
-- box), with the margin ... 3) A shopping list for the month").
--
-- Two small additions to the packing tables of 20261218061053_eikon_box_packing.sql, nothing taken away:
--   1. A purchase is one more kind of stock move, 'buy': its count in delta, what was paid for all of it in
--      paid_cents. Each thing's unit cost is then all that was paid for it over all that came (lib/eikonBox/costs.ts).
--   2. One row of the box's own figures: what a member pays for a box, and the postage of one box.
--
-- Written to run twice: every statement checks before it acts. Admin only, the service role; no policy of any kind,
-- so the public key reads none of it.

alter table public.eikon_stock_moves
  add column if not exists paid_cents int check (paid_cents is null or paid_cents >= 0);

-- The reasons a move can have, 'buy' added. The column's own check is named by Postgres from the table and column.
alter table public.eikon_stock_moves drop constraint if exists eikon_stock_moves_reason_check;
alter table public.eikon_stock_moves
  add constraint eikon_stock_moves_reason_check check (reason in ('add', 'set', 'pack', 'unpack', 'buy'));

create index if not exists eikon_stock_moves_buys_idx
  on public.eikon_stock_moves (item_id) where reason = 'buy';

create table if not exists public.eikon_box_settings (
  -- One row only.
  id boolean primary key default true check (id),
  -- What a member pays for one box, in cents: his figure (about $20).
  box_price_cents int not null default 2000 check (box_price_cents >= 0),
  -- What sending one box costs, in cents: his figure; null until he sets it.
  postage_cents int check (postage_cents is null or postage_cents >= 0),
  updated_at timestamptz not null default now()
);

insert into public.eikon_box_settings (id) values (true) on conflict (id) do nothing;

alter table public.eikon_box_settings enable row level security;
