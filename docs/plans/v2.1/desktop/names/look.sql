-- Reads, and changes nothing: how many rows names.sql will touch. Run it whole; it gives one line for each place, counts only.
with who as (
  select u.id, btrim(coalesce(u.raw_user_meta_data->>'display_name', '')) as chosen,
         array(select distinct lower(btrim(split_part(a, '@', 1)))
                 from unnest(array_append(array(select i.identity_data->>'email' from auth.identities i where i.user_id = u.id), u.email::text)) a
                where coalesce(btrim(split_part(a, '@', 1)), '') <> '') as starts,
         split_part(u.email, '@', 1) as own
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
), asked as (
  select k.place, btrim(coalesce(k.name, '')) as name, lower(btrim(coalesce(k.name, ''))) as small, w.chosen, w.starts,
         '^' || regexp_replace(regexp_replace(lower(btrim(coalesce(k.name, ''))), '([].^$|(){}\\+?[])', '\\\1', 'g'), '\*+', '.+', 'g') || '$' as masked
    from kept k join who w on w.id = k.reader
), judged as (
  select place, name <> '' and not (chosen <> '' and (small = lower(btrim(left(chosen, 80))) or (small like '%*%' and lower(left(chosen, 80)) ~ masked)))
         and exists (select 1 from unnest(starts) s where small = btrim(left(s, 80)) or (small like '%*%' and left(s, 80) ~ masked)) as from_address,
         name <> '' and chosen = '' and name = small and name !~ '\s' as one_word_never_chosen
    from asked
)
select place, count(*) as rows, count(*) filter (where from_address or one_word_never_chosen) as to_change,
       count(*) filter (where one_word_never_chosen and not from_address) as of_these_from_an_older_address
  from judged group by place
union all
select 'a shop reviews', count(*), count(*) filter (where w.chosen = '' and lower(r.display_name) = lower(left(w.own, 24))), 0
  from (select user_id, display_name from public.shop_reviews union all select user_id, display_name from public.shop_store_reviews) r join who w on w.id = r.user_id
union all
select 'b names over sixty letters', count(*), count(*) filter (where char_length(display_name) > 60), 0 from public.profiles
union all
select 'c addresses kept with a capital (expected: none)', count(*), count(*) filter (where email <> lower(email)), 0 from auth.users
union all
select 'd handles never picked, same as an address begins (expected: none)', count(*),
       count(*) filter (where p.handle_changed_at is null and w.chosen = '' and exists (select 1 from (select left(regexp_replace(s, '[^a-z0-9_.]+', '', 'g'), 18) as base from unnest(w.starts) s) b
         where char_length(base) >= 3 and base <> 'reader' and p.handle ~ ('^' || replace(base, '.', '\.') || '[0-9]*$'))), 0
  from public.profiles p join who w on w.id = p.id where p.handle is not null
order by 1;
