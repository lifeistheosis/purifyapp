-- Whose gift has a store's word taken (F-53)? One select: it reads, and changes nothing.
-- For Edgar alone, in Supabase's SQL editor. What it answers is never written into a file, a commit or a log.
--
--   taken      "yes"    a word of their store came after they opened the gift, and wrote its own day over it
--              "maybe"  opened before the stores' words were kept (November 2026), so the first word is not known
--              "back"   taken since December 27, 2026, 15:00 UTC: the mend brings it back by itself, within the hour
--              "next"   not taken, but they pay. Until the mend is live the store's next word takes it
--              Once the mend is live, "yes" and "maybe" alone are lost.
--   days_left  what they had not used when that word came; empty when it can not be known. Of two gifts running one
--              after the other it can say too little.
with kept as (
  select min(created_at) as since from public.plus_events
), gift as (
  select g.user_id, g.tier, g.days, g.claimed_at as opened,
         case when g.order_id is not null then 'with an order'
              when exists (select 1 from public.gift_cards c where c.gift_id = g.id) then 'a year by email, paid for'
              when g.stripe_session_id is not null then 'a friend''s month, paid for'
              else 'from us' end as kind
    from public.gifts g
   where g.claimed_at is not null
), word as (
  -- Test money is left out. A word of Plus never touches a given Pro; a word of Pro touches both.
  select e.user_id, e.type, e.reason, e.store, e.created_at as came, e.purchased_at as paid_from, e.expires_at as paid_to,
         lower(coalesce(e.product_id, '')) ~ '(^|[^a-z])pro([^a-z]|$)' as pro
    from public.plus_events e
   where e.user_id is not null and e.expires_at is not null
     and e.environment is distinct from 'SANDBOX' and e.store is distinct from 'TEST_STORE'
), told as (
  select g.*, p.paid as paid_when_opened, w.type, w.reason, w.store, w.came,
         e.plus_source, e.auto_renew, e.plus_until, e.pro_until, kept.since
    from gift g
    cross join kept
    cross join lateral (
      select exists (select 1 from word w where w.user_id = g.user_id and (g.tier = 'plus' or w.pro) and w.paid_from <= g.opened and w.paid_to > g.opened) as paid
    ) p
    left join lateral (
      select w.* from word w where w.user_id = g.user_id and (g.tier = 'plus' or w.pro) and w.came > g.opened order by w.came limit 1
    ) w on true
    left join public.entitlements e on e.user_id = g.user_id
), answer as (
  select *,
         case when came is null then null
              when paid_when_opened then days::numeric
              when opened < since then null
              else round(greatest(0, days - extract(epoch from came - opened) / 86400)::numeric, 1) end as days_left,
         case when opened < since and (came is not null or plus_source in ('apple', 'google', 'stripe')) then 'maybe'
              -- The same moment as COUNTS_FROM in lib/gifts/days.server.ts.
              when came >= timestamptz '2026-12-27 15:00+00' then 'back'
              when came is not null then 'yes'
              when paid_when_opened or (plus_source = 'gift' and auto_renew) then 'next' end as taken
    from told
)
select taken, user_id as member, kind, tier, days, opened::date as opened, paid_when_opened,
       type || coalesce(', ' || reason, '') as first_word, store, came::date as came, days_left,
       plus_source as plan_now, plus_until::date as plus_until, pro_until::date as pro_until
  from answer
 where taken is not null and coalesce(days_left, days) > 0
 order by array_position(array['yes', 'maybe', 'back', 'next'], taken), kind, opened;
