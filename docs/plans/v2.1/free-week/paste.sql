do $$
begin
  create extension if not exists pg_cron with schema pg_catalog;
exception when others then
  raise notice 'pg_cron is not here: %', sqlerrm;
end;
$$;
create table if not exists public.plus_weeks (
  offer text not null check (offer ~ '^[a-z0-9-]{3,40}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('running', 'kept', 'added')),
  days smallint not null check (days between 1 and 31),
  starts_at timestamptz,
  ends_at timestamptz,
  had_row boolean not null,
  prior_plus_until timestamptz,
  prior_plus_source text,
  prior_auto_renew boolean,
  settled_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (offer, user_id)
);
create index if not exists plus_weeks_open on public.plus_weeks (user_id) where settled_at is null;
alter table public.plus_weeks enable row level security;
revoke all on public.plus_weeks from anon, authenticated;
grant select on public.plus_weeks to service_role;
create or replace function public.keep_plus_week()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_until timestamptz;
  v_days integer;
begin
  if new.plus_until > now() + interval '1 hour' or new.pro_until > now() + interval '1 hour' then
    if tg_op = 'UPDATE' and new.plus_source = 'comp' and old.plus_source is distinct from 'comp'
       and exists (select 1 from public.plus_weeks w where w.user_id = new.user_id and w.ends_at = new.plus_until) then
      new.auto_renew := null;
    end if;
    return new;
  end if;
  select max(w.ends_at) into v_until
    from public.plus_weeks w
   where w.user_id = new.user_id and w.kind <> 'added'
     and w.settled_at is null and w.ends_at > now();
  if v_until is null then
    select sum(w.days) into v_days
      from public.plus_weeks w
     where w.user_id = new.user_id and w.kind = 'kept'
       and w.settled_at is null and w.starts_at is null;
    if v_days is not null then
      v_until := now() + make_interval(days => v_days);
      update public.plus_weeks w
         set starts_at = now(), ends_at = v_until
       where w.user_id = new.user_id and w.kind = 'kept'
         and w.settled_at is null and w.starts_at is null;
    end if;
  end if;
  if v_until is not null then
    new.plus_until := v_until;
    new.plus_source := 'comp';
    new.auto_renew := null;
  end if;
  return new;
end;
$$;
drop trigger if exists entitlements_keep_plus_week on public.entitlements;
create trigger entitlements_keep_plus_week
  before insert or update on public.entitlements
  for each row execute function public.keep_plus_week();
create or replace function public.end_plus_weeks(p_offer text default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ended integer;
begin
  update public.plus_weeks w
     set settled_at = now()
   where w.settled_at is null
     and ((w.kind = 'running' and (w.ends_at <= now() or w.offer = p_offer))
       or (w.kind = 'kept' and w.starts_at is null and w.offer = p_offer));
  get diagnostics v_ended = row_count;
  if v_ended > 0 then
    delete from public.entitlements e
     using public.plus_weeks w
     where w.kind = 'running' and w.settled_at = now() and w.user_id = e.user_id
       and not w.had_row
       and e.plus_source = 'comp' and e.plus_until = w.ends_at
       and e.pro_until is null and not e.is_supporter and e.billing_issue_at is null;
    update public.entitlements e
       set plus_until = w.prior_plus_until,
           plus_source = w.prior_plus_source,
           auto_renew = w.prior_auto_renew,
           updated_at = now()
      from public.plus_weeks w
     where w.kind = 'running' and w.settled_at = now() and w.user_id = e.user_id
       and e.plus_source = 'comp' and e.plus_until = w.ends_at;
  end if;
  if not exists (select 1 from public.plus_weeks w where w.kind = 'running' and w.settled_at is null) then
    begin
      perform cron.unschedule('plus-week-end');
    exception when others then
      null;
    end;
  end if;
  return v_ended;
end;
$$;
create or replace function public.no_email_for_free_week()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_free boolean := false;
begin
  if new.kind in ('plus_ending', 'plus_ended', 'winback') and new.user_id is not null then
    begin
      select exists (
        select 1
          from public.plus_weeks w
          join public.entitlements e on e.user_id = w.user_id
         where w.user_id = new.user_id and w.kind = 'running'
           and e.plus_source = 'comp' and e.plus_until = w.ends_at
      ) into v_free;
    exception when others then
      v_free := false; -- whatever goes wrong here, an ordinary email still goes
    end;
    if v_free then
      raise exception 'Not sent: that Plus was the free week (%)', new.dedupe_key
        using errcode = 'unique_violation';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists email_sends_free_week on public.email_sends;
create trigger email_sends_free_week
  before insert on public.email_sends
  for each row execute function public.no_email_for_free_week();
drop function if exists public.start_plus_week(text, timestamptz, integer);
create or replace function public.start_plus_week(p_offer text, p_until timestamptz, p_days integer default 7)
returns table (
  free_week_on integer,
  kept_for_members integer,
  added_to_gifts integer,
  ends_in_new_york text,
  puts_itself_back text,
  database_size text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_timer text := 'no week is running';
  v_ran text;
begin
  perform pg_advisory_xact_lock(hashtext('plus_week'));
  if not exists (select 1 from public.plus_weeks w where w.offer = p_offer) then
    if p_until <= now() + interval '1 hour' or p_until > now() + interval '31 days' then
      raise exception 'The week must end between an hour and 31 days from now, not %', p_until;
    end if;
    if exists (select 1 from public.plus_weeks w where w.kind = 'running' and w.settled_at is null) then
      raise exception 'Another free week is still running';
    end if;
    lock table public.entitlements in share row exclusive mode;
    insert into public.plus_weeks
        (offer, user_id, kind, days, starts_at, ends_at,
         had_row, prior_plus_until, prior_plus_source, prior_auto_renew)
    select p_offer, a.id, a.kind, p_days,
           case when a.kind <> 'kept' then now() end,
           case a.kind when 'running' then p_until
                       when 'added' then a.access + make_interval(days => p_days) end,
           a.had_row, a.plus_until, a.plus_source, a.auto_renew
      from (
        select u.id, e.user_id is not null as had_row,
               e.plus_until, e.plus_source, e.auto_renew, x.access,
               case when x.access is null then 'running'
                    when coalesce(e.plus_source, '') in ('comp', 'gift', 'legacy', '') then 'added'
                    else 'kept' end as kind
          from auth.users u
          left join public.entitlements e on e.user_id = u.id
          cross join lateral (
            select greatest(case when e.plus_until > now() then e.plus_until end,
                            case when e.pro_until > now() then e.pro_until end) as access
          ) x
         where x.access is null or x.access < timestamptz '2090-01-01 00:00:00+00'
      ) a;
    insert into public.entitlements (user_id, is_supporter, plus_until, plus_source, auto_renew, updated_at)
    select w.user_id, false, w.ends_at, 'comp', null, now()
      from public.plus_weeks w
     where w.offer = p_offer and w.kind = 'running'
    on conflict (user_id) do update
       set plus_until = excluded.plus_until,
           plus_source = excluded.plus_source,
           auto_renew = null,
           updated_at = now();
    update public.entitlements e
       set plus_until = w.ends_at, updated_at = now()
      from public.plus_weeks w
     where w.offer = p_offer and w.kind = 'added' and w.user_id = e.user_id;
    update public.plus_weeks w
       set settled_at = now()
     where w.offer = p_offer and w.kind = 'added';
  end if;
  if exists (select 1 from public.plus_weeks w where w.kind = 'running' and w.settled_at is null) then
    begin
      perform cron.schedule('plus-week-end', '*/10 * * * *', 'select public.end_plus_weeks()');
      v_timer := 'yes, timer set';
    exception when others then
      v_timer := 'NO, tell the chat: ' || sqlerrm;
    end;
    if v_timer like 'yes%' then
      begin
        select to_char(max(d.start_time) at time zone 'America/New_York', 'Mon FMDD, FMHH12:MI AM')
          into v_ran
          from cron.job j
          join cron.job_run_details d on d.jobid = j.jobid and d.status = 'succeeded'
         where j.jobname = 'plus-week-end';
      exception when others then
        v_ran := null;
      end;
      v_timer := coalesce('yes, timer last ran ' || v_ran, v_timer);
    end if;
  end if;
  return query
    select (count(*) filter (where w.kind = 'running'))::integer,
           (count(*) filter (where w.kind = 'kept'))::integer,
           (count(*) filter (where w.kind = 'added'))::integer,
           to_char(max(w.ends_at) filter (where w.kind = 'running') at time zone 'America/New_York', 'FMMonth FMDD, FMHH12:MI AM'),
           v_timer,
           pg_size_pretty(pg_database_size(current_database()))
      from public.plus_weeks w
     where w.offer = p_offer;
end;
$$;
revoke execute on function public.keep_plus_week() from public;
revoke execute on function public.keep_plus_week() from anon;
revoke execute on function public.keep_plus_week() from authenticated;
revoke execute on function public.no_email_for_free_week() from public;
revoke execute on function public.no_email_for_free_week() from anon;
revoke execute on function public.no_email_for_free_week() from authenticated;
revoke execute on function public.end_plus_weeks(text) from public;
revoke execute on function public.end_plus_weeks(text) from anon;
revoke execute on function public.end_plus_weeks(text) from authenticated;
revoke execute on function public.start_plus_week(text, timestamptz, integer) from public;
revoke execute on function public.start_plus_week(text, timestamptz, integer) from anon;
revoke execute on function public.start_plus_week(text, timestamptz, integer) from authenticated;

select * from public.start_plus_week('christmas-2026', '2027-01-02 04:59:00+00');
