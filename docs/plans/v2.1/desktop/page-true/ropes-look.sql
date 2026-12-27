-- The ropes that reached accounts since the prayer rope came back. It only reads, and it names nobody.
-- For Edgar alone, in Supabase's SQL editor. What it answers is never written into a file, a commit or a log.
--   since_it_came_back   kept by mistake: ropes.sql takes these away
--   from_before_1_6      readers' own, from the old rope: they stay
select count(*) filter (where started_at >= timestamptz '2026-12-19 00:00:00+00') as since_it_came_back,
       count(*) filter (where started_at <  timestamptz '2026-12-19 00:00:00+00') as from_before_1_6
  from public.rope_sessions;
