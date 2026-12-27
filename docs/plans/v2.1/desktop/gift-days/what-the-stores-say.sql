-- Do the stores' words look as the rule needs them? One select: it reads, changes nothing, and names nobody.
-- For Edgar alone, before the mend is built. What it answers is never written into a file, a commit or a log.
-- The rule stands on this: every word carries the period it speaks of, its start and its end.
-- The last row is a question of its own (F-60): members who pay for Pro and do not have it. It should say 0.
with word as (
  select e.user_id, e.store, e.type, e.reason, e.product_id, e.event_at, e.created_at, e.purchased_at as paid_from, e.expires_at as paid_to,
         lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])pro([^a-z]|$)' as pro, lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])plus([^a-z]|$)' as plus
    from public.plus_events e
   where e.environment is distinct from 'SANDBOX' and e.store is distinct from 'TEST_STORE'
), renewal as (
  select w.store, w.paid_from,
         (select max(b.paid_to) from word b where b.user_id = w.user_id and b.store = w.store and b.paid_from < w.paid_from - interval '1 hour' and b.event_at <= w.event_at) as last_end
    from word w where w.type = 'RENEWAL' and w.user_id is not null
), said as (
  select 1 as n, 'every kind of word' as asked, coalesce(store, '?') as store, type || coalesce(', ' || reason, '') as answer from word
  union all select 2, 'a word that lacks its start or its end', coalesce(store, '?'), type || case when paid_from is null then ', no start' else '' end || case when paid_to is null then ', no end' else '' end
    from word where paid_from is null or paid_to is null
  union all select 3, 'a renewal begins', store,
         case when last_end is null then 'with no period told before it'
              when paid_from < last_end - interval '1 hour' then 'before the last period ended'
              when paid_from <= last_end + interval '1 hour' then 'where the last period ended'
              when paid_from <= last_end + interval '40 days' then 'within 40 days of its end'
              else 'later than 40 days after' end
    from renewal
  union all select 4, 'a refund names', store, case when paid_to <= event_at + interval '1 hour' then 'the moment of the refund' else 'the end of the period' end
    from word where type = 'CANCELLATION' and reason = 'CUSTOMER_SUPPORT'
  union all select 5, 'a failed card names', store, case when paid_to <= event_at + interval '1 hour' then 'the end of the period' else 'a later day' end
    from word where type = 'BILLING_ISSUE'
  union all select 6, 'an expiry names', store, case when paid_to > event_at + interval '1 hour' then 'a later day' when paid_to < event_at - interval '1 day' then 'a day more than a day ago' else 'its own moment' end
    from word where type = 'EXPIRATION'
  union all select 7, 'the plan by the product''s name', store, coalesce(product_id, 'no name') || case when pro = plus then ': does not say' when pro then ': Pro' else ': Plus' end from word
  union all select 8, 'a word of the end names', w.store,
         case when exists (select 1 from word b where b.user_id = w.user_id and b.store = w.store and b.type in ('INITIAL_PURCHASE', 'RENEWAL')
                              and b.paid_from between w.paid_from - interval '1 hour' and w.paid_from + interval '1 hour') then 'a period told before' else 'a period not told before' end
    from word w where w.type in ('CANCELLATION', 'EXPIRATION', 'BILLING_ISSUE') and w.user_id is not null
  union all select 9, 'a word comes', store, case when created_at < event_at + interval '5 minutes' then 'within 5 minutes' when created_at < event_at + interval '2 hours' then 'within 2 hours' else 'later' end from word
), pro as (
  select distinct on (user_id) user_id, paid_to from word where pro and not plus and user_id is not null order by user_id, event_at desc, created_at desc
), missing as (
  select count(*) as times from pro p left join public.entitlements t using (user_id) where p.paid_to > now() and (t.pro_until is null or t.pro_until < now())
)
select asked, store, answer, times from (
  select n, asked, store, answer, count(*) as times from said group by n, asked, store, answer
  union all select 10, 'a paid Pro that the row does not hold', 'all', 'members', times from missing
) a order by n, store, times desc;
