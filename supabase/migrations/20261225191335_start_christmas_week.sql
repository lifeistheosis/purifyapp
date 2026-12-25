-- The free week of Purify Plus for Christmas 2026 begins (his word, 2026-12-25:
-- "make the temporary Christmas free premium system live").
--
-- 20261225151427_plus_week.sql, which this push carries too, makes the table
-- and the functions and gives nothing by itself. This is the one line that
-- starts it: every account there is at that moment has Plus until January 1,
-- 11:59 PM in New York, and is then put back as it was; a member's own week
-- waits for the end of their plan.
--
-- Run again, it gives nothing twice. Once the week is over it does nothing at
-- all, so that a new database made later from this folder runs past it.
--
-- The way back, before the end: select public.end_plus_weeks('christmas-2026');

do $$
declare
  r record;
begin
  if now() < timestamptz '2027-01-02 03:59:00+00' then
    select * into r from public.start_plus_week('christmas-2026', '2027-01-02 04:59:00+00');
    raise notice 'christmas-2026: on for %, kept for % members, added to % gifts, ends %, back by itself: %, database %',
      r.free_week_on, r.kept_for_members, r.added_to_gifts, r.ends_in_new_york, r.puts_itself_back, r.database_size;
  end if;
end;
$$;
