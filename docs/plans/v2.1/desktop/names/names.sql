-- A reader without a name goes by their handle.
--
-- The website says the handle as it is on the day (lib/profile/readerName.ts), so no row keeps one: beside their words
-- stands "Reader", which the website turns into the handle as it reads it, and "Reader" is seen only where there is none.
--
-- Four things: a new account starts with the name given at sign-up or with none; a name no reader chose is emptied;
-- the same name kept beside their words becomes "Reader"; and a name holds sixty letters, which the page alone asked
-- for until now. A name a reader chose is never touched, whatever it is.
--
-- It goes with the code of names.patch and after it: the code reads both the old rows and the new ones.
-- It can run twice: a second time it finds nothing to do. Run it whole, as one piece.
-- look.sql, beside it, only reads, and says how many rows each step will touch.

-- Sixty letters, for what is written from now on. It comes first: it wants the table for itself for a moment, and asked
-- for later it could meet a reader saving their profile. If the table is busy it gives up after two seconds, and
-- nothing has changed: run the file again.
set local lock_timeout = '2s';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_display_name_length' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_display_name_length check (display_name is null or char_length(display_name) <= 60) not valid;
  end if;
end;
$$;

-- 1. A new account: the name typed at sign-up, cut to sixty, or none. Nothing is made up for it.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(btrim(left(btrim(coalesce(new.raw_user_meta_data->>'display_name', '')), 60)), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

-- The question the rest asks: is this kept name one its reader never chose? The same rule as lib/profile/readerName.ts.
-- It is taken away again at the end.
create or replace function public.names_never_chosen(kept text, reader uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  name text := btrim(coalesce(kept, ''));
  small text := lower(btrim(coalesce(kept, '')));
  chosen text;
  starts text[];
  masked text;
begin
  if name = '' then return false; end if;
  select btrim(coalesce(u.raw_user_meta_data->>'display_name', '')),
         array(select distinct lower(btrim(split_part(a, '@', 1)))
                 from unnest(array_append(array(select i.identity_data->>'email' from auth.identities i where i.user_id = u.id), u.email::text)) a
                where coalesce(btrim(split_part(a, '@', 1)), '') <> '')
    into chosen, starts
    from auth.users u where u.id = reader;
  if not found then return false; end if;
  -- As it may have been kept: cut to eighty or, by the form of a review in the shop, to twenty-four, and with a listed
  -- word masked by stars.
  masked := '^' || regexp_replace(regexp_replace(small, '([].^$|(){}\\+?[])', '\\\1', 'g'), '\*+', '.+', 'g') || '$';
  if chosen <> '' and (small in (lower(btrim(left(chosen, 80))), lower(btrim(left(chosen, 24)))) or (small like '%*%' and lower(left(chosen, 80)) ~ masked)) then return false; end if;
  -- An address is kept in small letters: a name with a capital in it was typed by its reader, and stands.
  if name = small and exists (select 1 from unnest(starts) s where small in (btrim(left(s, 80)), btrim(left(s, 24))) or (small like '%*%' and left(s, 80) ~ masked)) then return true; end if;
  -- One word in small letters, on an account that chose no name: its reader did not type it.
  return chosen = '' and name = small and name !~ '\s';
end;
$$;
revoke all on function public.names_never_chosen(text, uuid) from public, anon, authenticated, service_role;

-- 2. The profile's own name.
update public.profiles set display_name = null, updated_at = now()
 where public.names_never_chosen(display_name, id);

-- 3. The copies kept beside their words.
update public.community_posts set author_name = 'Reader' where public.names_never_chosen(author_name, user_id);
update public.community_post_replies set author_name = 'Reader' where public.names_never_chosen(author_name, user_id);
update public.trapeza_recipe_reviews set author_name = 'Reader' where public.names_never_chosen(author_name, author_id);
update public.prayer_campaigns set creator_name = 'Reader' where public.names_never_chosen(creator_name, creator_id);
update public.prayer_campaign_group_members set member_name = 'Reader' where public.names_never_chosen(member_name, user_id);
update public.community_blocks set blocked_name = 'Reader' where public.names_never_chosen(blocked_name, blocked_id);
update public.community_mutes set muted_name = 'Reader' where public.names_never_chosen(muted_name, muted_id);
-- A notice keeps no id, but the handle its reader had that day: once they have taken another, nobody can tell it is theirs.
update public.community_notifications n set actor_name = 'Reader'
  from public.profiles p where p.handle = n.actor_handle and public.names_never_chosen(n.actor_name, p.id);

-- A review in the shop shows the name its form sent with it, cut to twenty-four letters: nobody typed it there. One its
-- writer never chose is emptied, and the review reads "Anonymous". The team's own additions carry no order, and stay.
update public.shop_reviews set display_name = null where order_id is not null and public.names_never_chosen(display_name, user_id);
update public.shop_store_reviews set display_name = null where order_id is not null and public.names_never_chosen(display_name, user_id);

-- 4. The few letters over sixty in an old row are cut (its reader's account keeps the name whole), or that row could
-- never be changed again; then the sixty hold for all.
update public.profiles set display_name = btrim(left(display_name, 60)) where char_length(display_name) > 60;
alter table public.profiles validate constraint profiles_display_name_length;

drop function public.names_never_chosen(text, uuid);
