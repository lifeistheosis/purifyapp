-- Gives back what a member has paid for and their row does not hold (F-60, F-61, F-66). One statement, and it WRITES.
-- For Edgar alone: pasted by his own hand in Supabase's SQL editor, at his own yes, once the mends are live. How many it
-- will find is counted by the last rows of ../gift-days/what-the-stores-say.sql.
--
-- It moves a last day only later, and only to the day that the store's own last word names. Whoever was given their money
-- back, whose card failed or whose plan is over is passed by. A second time it finds nobody.
-- A plan that a store moved to another account is in no word we keep, so its old account can stand in the answer too.
--
-- It answers with a line for each member it has put right:
--   plan           what they had paid for and did not have
--   was, is        the last day on their row until now, and from now on
--   days_without   how long they went without it. No store gives those days again: they are theirs as a gift of as many
--                  days (to one who pays, only after the mend of F-53, or their store's next word takes it).
-- What it answers is never written into a file, a commit or a log.
with word as (
  select e.user_id, e.store, e.type, e.event_at, e.created_at, e.purchased_at as paid_from, e.expires_at as paid_to,
         lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])pro([^a-z]|$)' as pro, lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])plus([^a-z]|$)' as plus,
         e.type in ('EXPIRATION', 'BILLING_ISSUE') or coalesce(e.reason, '') in ('CUSTOMER_SUPPORT', 'BILLING_ERROR') or coalesce(e.price_usd, 0) < 0 as gone
    from public.plus_events e
   where e.environment is distinct from 'SANDBOX' and e.store in ('APP_STORE', 'MAC_APP_STORE', 'PLAY_STORE', 'RC_BILLING', 'STRIPE')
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
), owed as (
  -- One line for each member whose row says less. A Pro comes first: its store is where they manage what they have.
  select r.user_id, bool_or(r.pro) as pro, max(r.paid_to) as plus_to, max(r.paid_to) filter (where r.pro) as pro_to,
         (array_agg(case when r.store like '%APP_STORE' then 'apple' when r.store = 'PLAY_STORE' then 'google' else 'stripe' end order by r.pro desc))[1] as source,
         (array_agg(r.type <> 'CANCELLATION' order by r.pro desc))[1] as renews,
         max(now() - greatest(case when r.pro then t.pro_until else t.plus_until end, r.paid_from)) as without
    from runs r left join public.entitlements t using (user_id)
   where coalesce(case when r.pro then t.pro_until else t.plus_until end, '-infinity') < r.paid_to - interval '1 hour'
   group by r.user_id
), done as (
  insert into public.entitlements as t (user_id, plus_until, pro_until, plus_source, auto_renew)
  select user_id, plus_to, pro_to, source, renews from owed
  on conflict (user_id) do update
     set plus_until = greatest(t.plus_until, excluded.plus_until),
         pro_until = greatest(t.pro_until, excluded.pro_until),
         -- Under a Pro that runs, the name and the renewal on the row are that Pro's, and they stay.
         plus_source = case when excluded.pro_until is null and t.pro_until > now() then t.plus_source else excluded.plus_source end,
         auto_renew = case when excluded.pro_until is null and t.pro_until > now() then t.auto_renew else excluded.auto_renew end,
         updated_at = now()
  returning t.user_id, t.plus_until, t.pro_until
)
select o.user_id as member, case when o.pro then 'Pro' else 'Plus' end as plan,
       case when o.pro then w.pro_until else w.plus_until end as was, case when o.pro then d.pro_until else d.plus_until end as "is",
       greatest(0, round(extract(epoch from o.without) / 86400)) as days_without
  from done d join owed o using (user_id) left join public.entitlements w using (user_id)
 order by days_without desc;
