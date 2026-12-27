-- A new bookmark reaches the account, also when the account holds some of the list already.
--
-- Edgar's yes: December 27, 2026, typed in the Overseer's chat, to the statements below as he was given them to read
-- (docs/plans/v2.1/saved-places/check/bookmarks-alone.sql). Why, the price and the check: README.md and check.md there.
--
-- WHY. A device sends its whole list of bookmarks, and believes that what the account has already is passed over
-- (lib/sync/bookmarks.ts). The database passes over a row whose id it knows, and these come without one. So the index
-- that keeps one row for each place refused the whole list for one place in it that was there, and nothing new went in.
--
-- WHAT IT DOES. Before a row goes into bookmarks, it is handed to the database's own "on conflict do nothing", which
-- knows every rule that keeps a row single: a place already there is passed over, the rest goes in. It names no field of
-- a place, so a change to an index needs none here. No row there today is read out, changed or removed.
--
-- BOOKMARKS ALONE. The function knows the table of highlights and notes too, and nothing calls it there: they follow
-- once the server remembers what was removed, in a file and at a yes of their own.
--
-- WHO MAY. Nobody more than before: it runs with the reader's own rights, and the table's rules hold as they stand.
--
-- KNOW THIS. The row goes in by the second way, so the first answers "no rows": `insert(...).select()` on bookmarks gives
-- an empty list, and "on conflict (id) do update" would update nothing. No build of the app and nothing on the website
-- does either (lib/sync/__tests__/savedPlaces.test.ts holds it). A generated column on the table would stop it.
--
-- May run twice. THE WAY BACK, which takes no row away:
--   drop trigger if exists saved_place_once on public.bookmarks; drop function if exists public.saved_place_once();

begin;
set local lock_timeout = '3s';

create or replace function public.saved_place_once() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  -- The second way in, and any other trigger's own insert, go as they are.
  if pg_trigger_depth() > 1 then
    return new;
  end if;
  if tg_table_name = 'bookmarks' then
    insert into public.bookmarks select new.* on conflict do nothing;
  else
    insert into public.annotations select new.* on conflict do nothing;
  end if;
  return null;
end $$;
revoke all on function public.saved_place_once() from public, anon, authenticated;

drop trigger if exists saved_place_once on public.bookmarks;
create trigger saved_place_once before insert on public.bookmarks for each row execute function public.saved_place_once();
commit;
