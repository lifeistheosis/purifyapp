-- ---------------------------------------------------------------------
-- The EIKON Box, sent and not claimed (2.0). The owner's words, 2026-11-30:
-- "It shouldn't be a claiming system ... they should have the ease to just get
-- it automatically", and "this is a better system with the guaranteed 12, so
-- we can actually budget". The plan: docs/plans/v2.0/eikon-box-12.md.
--
-- SIGNED OFF by the owner, 2026-11-30, with its Terms (his answer: "Yes, SQL and
-- Terms"), for the silent push of that day. Merging this to main runs it
-- against production.
--
-- WHAT THIS CHANGES
--   eikon_drop_claims   a box may now be 'owed': made for a Pro member who
--                       has no address saved, with no address yet. It ships
--                       with their next box once they save one (the routes
--                       fill it). Every other box still carries its address.
--   issue_eikon_boxes   makes this month's box for every active Pro member
--                       while a drop is open: with their saved address, or
--                       owed. Run when a drop opens, and each hour while it
--                       is open, so a member who joins mid-month has theirs.
--                       A member's box is made once (the unique index).
--   claim_eikon_box     a phone still on 1.9 claims as before; on a box
--                       already owed it fills in the address and answers
--                       'ok', and on any other box it answers 'already', so
--                       the old Claim button shows the box as claimed.
--
-- SAFE TO RUN TWICE: drop not null, drop and add the checks, create or
-- replace the functions, revoke and grant.
--
-- TO CHECK, with the public anon key (each must be refused, 401 / 42501):
--   POST $URL/rest/v1/rpc/issue_eikon_boxes {"p_drop_id":"00000000-0000-0000-0000-000000000000"}
-- And with the server key, on a drop that is open:
--   select * from public.issue_eikon_boxes('<drop id>');   -- (made, owed)
--   select status, count(*) from public.eikon_drop_claims where drop_id = '<drop id>' group by 1;
--
-- TO UNDO: delete the owed rows, then put back the not null and the old
-- status check, and the 20260731000000_eikon_box.sql version of
-- claim_eikon_box:
--   delete from public.eikon_drop_claims where status = 'owed';
--   alter table public.eikon_drop_claims drop constraint if exists eikon_drop_claims_address_check;
--   alter table public.eikon_drop_claims alter column shipping_address set not null;
--   drop function if exists public.issue_eikon_boxes(uuid);
-- ---------------------------------------------------------------------

alter table public.eikon_drop_claims alter column shipping_address drop not null;

alter table public.eikon_drop_claims drop constraint if exists eikon_drop_claims_status_check;
alter table public.eikon_drop_claims
  add constraint eikon_drop_claims_status_check
  check (status in ('owed', 'claimed', 'packed', 'shipped', 'delivered', 'cancelled'));

-- Only an owed box (or one cancelled before it had an address) has no address.
alter table public.eikon_drop_claims drop constraint if exists eikon_drop_claims_address_check;
alter table public.eikon_drop_claims
  add constraint eikon_drop_claims_address_check
  check (status in ('owed', 'cancelled') or shipping_address is not null);

create or replace function public.issue_eikon_boxes(p_drop_id uuid)
returns table (made integer, owed integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_made integer := 0;
  v_owed integer := 0;
begin
  if not exists (select 1 from public.eikon_drops d where d.id = p_drop_id and d.status = 'open') then
    return query select 0, 0;
    return;
  end if;
  with eligible as (
    select e.user_id, e.pro_until, a.address, u.email
      from public.entitlements e
      join auth.users u on u.id = e.user_id
      left join public.member_addresses a on a.user_id = e.user_id
     where e.pro_until > now()
  ), made as (
    insert into public.eikon_drop_claims
        (drop_id, user_id, shipping_address, email, status, pro_until_at_claim)
    select p_drop_id, el.user_id, el.address, el.email,
           case when el.address is null then 'owed' else 'claimed' end,
           el.pro_until
      from eligible el
    on conflict (drop_id, user_id) do nothing
    returning eikon_drop_claims.status
  )
  select count(*) filter (where made.status = 'claimed'),
         count(*) filter (where made.status = 'owed')
    into v_made, v_owed
    from made;
  return query select v_made, v_owed;
end;
$$;

revoke execute on function public.issue_eikon_boxes(uuid) from public;
revoke execute on function public.issue_eikon_boxes(uuid) from anon;
revoke execute on function public.issue_eikon_boxes(uuid) from authenticated;
grant execute on function public.issue_eikon_boxes(uuid) to service_role;

create or replace function public.claim_eikon_box(
  p_drop_id uuid,
  p_user_id uuid,
  p_address jsonb,
  p_email text
) returns table (result text, claim_id uuid, claimed_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pro_until timestamptz;
  v_id uuid;
  v_at timestamptz;
begin
  select e.pro_until into v_pro_until
    from public.entitlements e
   where e.user_id = p_user_id;

  if v_pro_until is null or v_pro_until <= now() then
    return query select 'not_pro'::text, null::uuid, null::timestamptz;
    return;
  end if;

  if not exists (
    select 1 from public.eikon_drops d
     where d.id = p_drop_id
       and d.status = 'open'
       and (d.claims_open_at is null or d.claims_open_at <= now())
       and (d.claims_close_at is null or d.claims_close_at > now())
  ) then
    return query select 'closed'::text, null::uuid, null::timestamptz;
    return;
  end if;

  -- A box already made and owed takes the address; any other box is left as it is.
  insert into public.eikon_drop_claims
      (drop_id, user_id, shipping_address, email, status, pro_until_at_claim)
  values (p_drop_id, p_user_id, p_address, p_email, 'claimed', v_pro_until)
  on conflict (drop_id, user_id) do update
     set shipping_address = excluded.shipping_address,
         email = coalesce(excluded.email, public.eikon_drop_claims.email),
         status = 'claimed',
         updated_at = now()
   where public.eikon_drop_claims.status = 'owed'
  returning eikon_drop_claims.id, eikon_drop_claims.claimed_at
  into v_id, v_at;

  if v_id is null then
    select c.id, c.claimed_at into v_id, v_at
      from public.eikon_drop_claims c
     where c.drop_id = p_drop_id and c.user_id = p_user_id;
    return query select 'already'::text, v_id, v_at;
    return;
  end if;

  return query select 'ok'::text, v_id, v_at;
end;
$$;

revoke execute on function public.claim_eikon_box(uuid, uuid, jsonb, text) from public;
revoke execute on function public.claim_eikon_box(uuid, uuid, jsonb, text) from anon;
revoke execute on function public.claim_eikon_box(uuid, uuid, jsonb, text) from authenticated;
grant execute on function public.claim_eikon_box(uuid, uuid, jsonb, text) to service_role;

notify pgrst, 'reload schema';
