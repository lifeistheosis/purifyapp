-- Takes away the ropes that were kept since the prayer rope came back, and nothing else. It WRITES.
-- For Edgar alone, at his own typed yes, a day or more after the website's second round is live: until then the website
-- still keeps new ones, and a page left open goes on for as long as it stays open.
--
-- The privacy page says that nothing new is recorded of the rope. The code holds to that from the second round on
-- (page-true.patch); this clears what came in between. Nobody ever saw these rows: no screen shows them and nothing
-- counts them. What readers kept before 1.6 stays. A second time it finds nobody.
with gone as (
  delete from public.rope_sessions where started_at >= timestamptz '2026-12-19 00:00:00+00' returning 1
)
select count(*) as cleared from gone;
