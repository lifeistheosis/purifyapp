-- Do the stores' words look as the rule needs them? One select: it reads, changes nothing, and names nobody.
-- For Edgar alone, before the mend is built. What it answers is never written into a file, a commit or a log.
-- The rule stands on this: every word carries the period it speaks of, its start and its end.
-- The last seven rows are a question of their own: who has paid for more than their row holds, and how it came (F-60,
-- F-61, F-66). They count losses and name nobody, and each should say 0. Each is there also when it says 0.
with word as (
  select e.user_id, e.store, e.type, e.reason, e.product_id, e.event_at, e.created_at, e.purchased_at as paid_from, e.expires_at as paid_to,
         lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])pro([^a-z]|$)' as pro, lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])plus([^a-z]|$)' as plus,
         e.type in ('EXPIRATION', 'BILLING_ISSUE') or coalesce(e.reason, '') in ('CUSTOMER_SUPPORT', 'BILLING_ERROR') or coalesce(e.price_usd, 0) < 0 as gone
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
), runs as (
  -- The last word on each plan of theirs, in each store, where it is paid for beyond today: not over, not given back, its
  -- card not failed, and no Pro took the place of that Plus. (The App Store holds one plan at a time. A Pro that began
  -- before it is the one they stepped down from.) Of two, the longer.
  select distinct on (n.user_id, n.pro) n.* from (
    select distinct on (user_id, store, pro) * from word where pro <> plus and user_id is not null order by user_id, store, pro, event_at desc, created_at desc
  ) n
   where n.paid_to > now() + interval '1 hour' and not n.gone
     and not exists (select 1 from word w where n.plus and (n.store = 'APP_STORE' or n.type = 'PRODUCT_CHANGE')
                        and w.user_id = n.user_id and w.store = n.store and w.pro and not w.plus
                        and coalesce(w.paid_from, w.event_at) >= coalesce(n.paid_from, n.event_at) - interval '1 hour')
   order by n.user_id, n.pro, n.paid_to desc
), less as (
  select r.pro, case when exists (select 1 from public.gifts g where g.user_id = r.user_id and g.claimed_at between r.created_at - interval '1 minute' and r.created_at + interval '1 minute') then 'a gift was opened within a minute of it'
                     when not r.pro and t.pro_until > now() then 'under a Pro that still runs'
                     when not r.pro and t.pro_until is not null then 'under a Pro that is over'
                     else 'otherwise' end as how
    from runs r left join public.entitlements t using (user_id)
   where coalesce(case when r.pro then t.pro_until else t.plus_until end, '-infinity') < r.paid_to - interval '1 hour'
), past as (
  -- Days that are gone by: a Pro of theirs was over, their Plus had more than a day to go, and no word of it came before its end.
  -- (By the words alone, so it is true until the mends are live. After that it counts whoever they served as well.)
  select distinct b.user_id from word b join word x on x.user_id = b.user_id and x.pro and not x.plus and x.gone and x.event_at >= b.event_at
   where b.plus and not b.pro and not b.gone and b.paid_to <= now() + interval '1 hour' and x.paid_to > b.paid_from and x.paid_to < b.paid_to - interval '1 day'
     and not (b.store = 'APP_STORE' and x.store = 'APP_STORE')
     and not exists (select 1 from word c where c.user_id = b.user_id and c.plus and not c.pro and c.event_at > x.event_at and c.event_at < b.paid_to - interval '1 hour')
)
select asked, store, answer, times from (
  select n, asked, store, answer, count(*) as times from said group by n, asked, store, answer
  union all select 10, 'a paid Pro that the row does not hold', 'all', h.how, count(l.how) from (values ('a gift was opened within a minute of it'), ('otherwise')) h(how) left join less l on l.pro and l.how = h.how group by h.how
  union all select 11, 'a paid Plus that the row does not hold', 'all', h.how, count(l.how) from (values ('under a Pro that is over'), ('under a Pro that still runs'), ('a gift was opened within a minute of it'), ('otherwise')) h(how) left join less l on not l.pro and l.how = h.how group by h.how
  union all select 12, 'a paid Plus whose last days they did not have', 'all', 'a Pro on top of it was over first', count(*) from past
) a order by n, store, times desc, answer;
