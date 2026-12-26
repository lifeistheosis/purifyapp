-- Why members leave: the reason given to a member's reply, so that the reasons can be counted (his note 8, 2026-12-25).
-- The drawing and the reasons for it: docs/plans/v2.1/leave-reasons/README.md.
--
-- NOT SIGNED OFF. It waits here, beside its plan, for Edgar's yes. After it, this text is copied into
-- supabase/migrations/ under that day's own stamp and runs with a website push, at his "put it live".
--
-- What it does: makes one new table. It reads, changes and removes nothing that exists.
-- What is kept: for one request, one word ("too-expensive") and when it was chosen. No name, no address, nothing they wrote.
-- Who can use it: the server alone, let in by name. RLS is on with no policy, and the public keys have no rights. A
--   reader can read their own request (20260707000000_support_tickets.sql), so the reason stands apart from it.
-- Safe to run twice. Proved on Postgres 16 with prove.sh beside this file.
-- The way back: drop table if exists public.leaving_reasons;

create table if not exists public.leaving_reasons (
  -- The reply it belongs to. It goes when its request goes.
  ticket_id uuid primary key references public.support_tickets (id) on delete cascade,
  -- One of the five in lib/support/leaving.ts, which the server holds it to.
  reason    text not null check (char_length(reason) between 2 and 24),
  chosen_at timestamptz not null default now()
);

comment on table public.leaving_reasons is
  'Why a member leaves: one reason for one reply to the email that asks, chosen in Messages. Service role only.';

alter table public.leaving_reasons enable row level security;
revoke all on table public.leaving_reasons from public, anon, authenticated;
grant select, insert, update, delete on table public.leaving_reasons to service_role;
