-- For Edgar, in Supabase: SQL Editor, a new query, paste all of it, press Run. It only reads, changes nothing, and names nobody.
-- It answers with one box of text. Copy that box into the Overseer's chat. What it says is never written into a file, a
-- commit or a log. Made by make.mjs beside it, from the files it names: change those, never this one.
select string_agg(line, E'\n' order by part, n) as copy_this from (
-- 1. the names: docs/plans/v2.1/desktop/names/look.sql
select 1 as part, row_number() over () as n, concat_ws(' | ', 'the names', place, rows, to_change, of_these_from_an_older_address) as line from (
with who as (
  select u.id, btrim(coalesce(u.raw_user_meta_data->>'display_name', '')) as chosen,
         array(select distinct lower(btrim(split_part(a, '@', 1)))
                 from unnest(array_append(array(select i.identity_data->>'email' from auth.identities i where i.user_id = u.id), u.email::text)) a
                where coalesce(btrim(split_part(a, '@', 1)), '') <> '') as starts
    from auth.users u
), kept as (
  select '1 profiles' as place, id as reader, display_name as name from public.profiles
  union all select '2 posts', user_id, author_name from public.community_posts
  union all select '3 replies and comments', user_id, author_name from public.community_post_replies
  union all select '4 kitchen reviews', author_id, author_name from public.trapeza_recipe_reviews
  union all select '5 campaigns', creator_id, creator_name from public.prayer_campaigns
  union all select '6 circles', user_id, member_name from public.prayer_campaign_group_members
  union all select '7 blocks', blocked_id, blocked_name from public.community_blocks
  union all select '8 mutes', muted_id, muted_name from public.community_mutes
  union all select '9 notices', p.id, n.actor_name from public.community_notifications n join public.profiles p on p.handle = n.actor_handle
  union all select 'a shop reviews with an order', user_id, display_name from public.shop_reviews where order_id is not null
  union all select 'a shop reviews with an order', user_id, display_name from public.shop_store_reviews where order_id is not null
), asked as (
  select k.place, btrim(coalesce(k.name, '')) as name, lower(btrim(coalesce(k.name, ''))) as small, w.chosen, w.starts,
         '^' || regexp_replace(regexp_replace(lower(btrim(coalesce(k.name, ''))), '([].^$|(){}\\+?[])', '\\\1', 'g'), '\*+', '.+', 'g') || '$' as masked
    from kept k join who w on w.id = k.reader
), judged as (
  select place, name <> '' and not (chosen <> '' and (small in (lower(btrim(left(chosen, 80))), lower(btrim(left(chosen, 24)))) or (small like '%*%' and lower(left(chosen, 80)) ~ masked)))
         and name = small and exists (select 1 from unnest(starts) s where small in (btrim(left(s, 80)), btrim(left(s, 24))) or (small like '%*%' and left(s, 80) ~ masked)) as from_address,
         name <> '' and chosen = '' and name = small and name !~ '\s' as one_word_never_chosen
    from asked
)
select place, count(*) as rows, count(*) filter (where from_address or one_word_never_chosen) as to_change,
       count(*) filter (where one_word_never_chosen and not from_address) as of_these_from_an_older_address
  from judged group by place
union all
select 'b names over sixty letters', count(*), count(*) filter (where char_length(display_name) > 60), 0 from public.profiles
union all
select 'c addresses kept with a capital (expected: none)', count(*), count(*) filter (where email <> lower(email)), 0 from auth.users
union all
select 'd handles never picked, same as an address begins (expected: none)', count(*),
       count(*) filter (where p.handle_changed_at is null and w.chosen = '' and exists (select 1 from (select left(regexp_replace(s, '[^a-z0-9_.]+', '', 'g'), 18) as base from unnest(w.starts) s) b
         where char_length(base) >= 3 and base <> 'reader' and p.handle ~ ('^' || replace(base, '.', '\.') || '[0-9]*$'))), 0
  from public.profiles p join who w on w.id = p.id where p.handle is not null
union all
-- An ambassador's code is made as lib/ambassadors/referral.ts makes one. names.sql leaves it: links with it are out.
select 'e ambassadors whose code begins as an address of theirs', count(*),
       count(*) filter (where exists (select 1 from (select rtrim(left(btrim(regexp_replace(s, '[^a-z0-9]+', '-', 'g'), '-'), 20), '-') as base from unnest(w.starts) s) b
         where base <> '' and a.code ~ ('^' || base || '(-purify)?(-[0-9]+)?$')
           and base <> rtrim(left(btrim(regexp_replace(lower(coalesce(a.display_name, '')), '[^a-z0-9]+', '-', 'g'), '-'), 20), '-'))), 0
  from public.ambassadors a join who w on w.id = a.user_id
order by 1
) part_1
union all
-- 2. the stores: docs/plans/v2.1/desktop/gift-days/what-the-stores-say.sql
select 2 as part, row_number() over () as n, concat_ws(' | ', 'the stores', asked, store, answer, times) as line from (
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
) a order by n, store, times desc, answer
) part_2
union all
-- 3. the ropes: docs/plans/v2.1/desktop/page-true/ropes-look.sql
select 3 as part, row_number() over () as n, concat_ws(' | ', 'the ropes', since_it_came_back, from_before_1_6) as line from (
select count(*) filter (where started_at >= timestamptz '2026-12-19 00:00:00+00') as since_it_came_back,
       count(*) filter (where started_at <  timestamptz '2026-12-19 00:00:00+00') as from_before_1_6
  from public.rope_sessions
) part_3
union all
-- 4. The gift's own door marks a gift itself (pro-beside-plus/gift-door.md). It must say true.
select 4, 1, concat_ws(' | ', 'the server may mark a gift', has_table_privilege('service_role', 'public.gifts', 'UPDATE')::text)
) everything;
