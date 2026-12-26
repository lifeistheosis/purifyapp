#!/usr/bin/env bash
# Proves recording.sql on a throwaway Postgres of its own: it runs twice, it lets in only the server, it refuses what it
# should, and a year of it stays small. Nothing outside this machine is touched, and the database is gone at the end.
#
#   bash docs/plans/v2.1/leaderboard/prove.sh        (as root, with postgresql-16 on the machine)
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
BIN=/usr/lib/postgresql/16/bin
# Postgres refuses to run as root, so its folder stands where its own user can reach it.
ROOM="$(mktemp -d /var/lib/postgresql/niche-proof.XXXXXX)"
chown postgres "$ROOM"
as() { runuser -u postgres -- "$@"; }
gone() { as "$BIN/pg_ctl" -D "$ROOM/data" -m immediate stop >/dev/null 2>&1; rm -rf "$ROOM"; }
trap gone EXIT

as "$BIN/initdb" -D "$ROOM/data" -E UTF8 --locale=C.UTF-8 -A trust >/dev/null || exit 1
as "$BIN/pg_ctl" -D "$ROOM/data" -w -l "$ROOM/log" -o "-c listen_addresses='' -k $ROOM" start >/dev/null || exit 1

BAD=0
DB=postgres
sql() { as psql -h "$ROOM" -d "$DB" -X -q -A -t -v ON_ERROR_STOP=1 -c "$1" 2>&1; }
file() { as psql -h "$ROOM" -d "$DB" -X -q -v ON_ERROR_STOP=1 -1 < "$1" 2>&1 | grep -v "NOTICE\|^$"; return "${PIPESTATUS[0]}"; }
say() { if [ "$1" = ok ]; then echo "  ok   $2"; else BAD=$((BAD + 1)); echo "  NO   $2${3:+: $3}"; fi; }
is() { local got; got="$(sql "$2")"; if [ "$got" = "$3" ]; then say ok "$1"; else say no "$1" "$got"; fi; }
takes() { local out; if out="$(sql "$2")"; then say ok "$1"; else say no "$1" "$out"; fi; }
refuses() { local out; if out="$(sql "$2")"; then say no "$1" "it was let in"; elif grep -q "$3" <<<"$out"; then say ok "$1"; else say no "$1" "$out"; fi; }

echo "A database as Supabase makes one: its three roles, and its rights handed to all of them"
sql "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
     grant usage on schema public to anon, authenticated, service_role;
     alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
     alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;" >/dev/null

echo "It runs twice"
if out="$(file "$HERE/recording.sql")"; then say ok "the first time"; else say no "the first time" "$out"; exit 1; fi
APP="insert into public.niche_apps (store, store_id, name) values"
LOOK="insert into public.niche_looks (day, source, country, term, apps, ratings) values"
takes "the server writes two apps and a search" "set role service_role; $APP ('apple', '1234567890', 'App A'), ('apple', '2234567890', 'App B'); $LOOK ('2026-12-28', 'apple', 'us', 'orthodox', '{1,2}', '{10,20}');"
if out="$(file "$HERE/recording.sql")"; then say ok "the second time, with rows in it"; else say no "the second time" "$out"; fi
is "and the rows are as they were" "select (select count(*) from public.niche_apps) || ' ' || (select apps::text || ratings::text from public.niche_looks)" "2 {1,2}{10,20}"

echo "The server alone"
for who in anon authenticated; do
  for table in niche_apps niche_looks; do
    refuses "$who cannot read $table" "set role $who; select * from public.$table;" "permission denied"
  done
  refuses "$who cannot write" "set role $who; $APP ('apple', '3234567890', 'App C');" "permission denied"
  refuses "$who cannot touch the apps' counter" "set role $who; select nextval('public.niche_apps_id_seq');" "permission denied"
  is "$who sees nothing even if a right were handed back by mistake" "begin; grant select on public.niche_apps, public.niche_looks to $who; set local role $who; select (select count(*) from public.niche_apps) + (select count(*) from public.niche_looks); rollback;" "0"
done

echo "What must hold"
takes "the same search asked again that day" "set role service_role; $LOOK ('2026-12-28', 'apple', 'us', 'orthodox', '{2,1}', '{21,10}') on conflict (day, source, country, term) do update set apps = excluded.apps, ratings = excluded.ratings, looked_at = excluded.looked_at;"
is "is one row, the later one" "select count(*) || ' ' || max(apps::text) from public.niche_looks" "1 {2,1}"
refuses "a search with no answer" "$LOOK ('2026-12-28', 'apple', 'gb', 'orthodox', '{}', '{}');" "check constraint"
refuses "more than fifty apps" "insert into public.niche_looks (day, source, country, term, apps) select '2026-12-28', 'apple', 'gb', 'orthodox', array_agg(n) from generate_series(1, 51) n;" "check constraint"
refuses "ratings that do not match the apps" "$LOOK ('2026-12-28', 'apple', 'gb', 'orthodox', '{1,2}', '{10}');" "check constraint"
takes "a picture: no ratings, and a name that could not be read holds its place" "$LOOK ('2026-12-28', 'play', 'us', 'orthodox', '{1,null,2}', '{}');"
takes "Google's web search: our average place, no list" "insert into public.niche_looks (day, source, country, term, place) values ('2026-12-28', 'google', 'zz', 'orthodox', 24.3);"
refuses "Google's web search with no place" "insert into public.niche_looks (day, source, country, term) values ('2026-12-28', 'google', 'zz', 'orthodox bible');" "check constraint"
refuses "a place written beside a list" "insert into public.niche_looks (day, source, country, term, apps, place) values ('2026-12-28', 'apple', 'ca', 'orthodox', '{1}', 3);" "check constraint"
refuses "a source nobody named" "$LOOK ('2026-12-28', 'other', 'us', 'orthodox', '{1}', '{1}');" "check constraint"
refuses "the same id twice" "$APP ('apple', '1234567890', 'App A again');" "duplicate key"
refuses "an id that is not one" "$APP ('apple', 'id1234567890', 'App C');" "check constraint"
takes "an app known by its name alone" "$APP ('play', null, 'App A'), ('play', null, 'App B');"
refuses "the same name twice while neither has an id" "$APP ('play', null, 'APP a');" "duplicate key"
takes "its id, once it is known" "update public.niche_apps set store_id = 'org.example.app_a', same_as = 1 where store = 'play' and name = 'App A';"
refuses "one app on the App Store claimed by two on Google Play" "update public.niche_apps set same_as = 1 where store = 'play' and name = 'App B';" "duplicate key"
refuses "a pair made from the wrong side" "update public.niche_apps set same_as = 2 where id = 1;" "check constraint"

echo "A year of it: 64 searches a day, fifty apps in each, 900 apps in all"
sql "truncate public.niche_apps, public.niche_looks restart identity;
     insert into public.niche_apps (store, store_id, name, orthodox, version, updated_on, stars)
       select 'apple', (1000000000 + n)::text, 'An app with a name of usual length ' || n, n % 6 = 0, '4.12.' || n % 9, date '2026-12-01' - n % 300, 4.5 from generate_series(1, 900) n;
     insert into public.niche_looks (day, source, country, term, apps, ratings)
       select date '2026-12-28' + d, 'apple', c.code, 'orthodox word ' || w, l.apps, l.ratings
       from generate_series(0, 364) d, (values ('us', 10), ('gb', 10), ('ca', 10), ('au', 10), ('gr', 4), ('ro', 4), ('rs', 4), ('bg', 4), ('ge', 4), ('cy', 4)) c(code, words),
         generate_series(1, c.words) w,
         lateral (select array_agg(1 + (d * 7 + w * 31 + length(c.code) + p * 17) % 900) apps, array_agg(40 + p * 913 + d) ratings from generate_series(1, 50) p) l;" >/dev/null
sql "vacuum analyze public.niche_apps;" >/dev/null; sql "vacuum analyze public.niche_looks;" >/dev/null
is "the rows of a year" "select count(*) from public.niche_looks" "23360"
echo "       both tables with their indexes: $(sql "select pg_size_pretty(pg_total_relation_size('public.niche_looks') + pg_total_relation_size('public.niche_apps'))")"
MB="$(sql "select ceil((pg_total_relation_size('public.niche_looks') + pg_total_relation_size('public.niche_apps')) / 1048576.0)::int")"
if [ "$MB" -le 25 ]; then say ok "a year is under 25 MB"; else say no "a year is under 25 MB" "$MB"; fi
echo "The page's own reading, thirty-one days of places:"
as psql -h "$ROOM" -X -q -A -t -c "explain (analyze, buffers, costs off, timing off) select day, source, country, term, apps from public.niche_looks where day > date '2027-11-26' order by day;" | sed 's/^/       /'

echo "The way back"
takes "both tables out" "drop table if exists public.niche_looks, public.niche_apps;"
is "and nothing of them is left" "select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public'" "0"

echo "The same where a new table is handed to nobody, as Supabase does since October 30, 2026"
as "$BIN/createdb" -h "$ROOM" later && DB=later
sql "grant usage on schema public to anon, authenticated, service_role;" >/dev/null
sql "create table public.plain (n int);" >/dev/null
refuses "a table that says nothing is closed to the server itself" "set role service_role; select * from public.plain;" "permission denied"
if out="$(file "$HERE/recording.sql")"; then say ok "ours goes in"; else say no "ours goes in" "$out"; fi
takes "the server writes, reads, changes and removes" "set role service_role; $APP ('apple', '1234567890', 'App A'); $LOOK ('2026-12-28', 'apple', 'us', 'orthodox', '{1}', '{10}'); select * from public.niche_looks; update public.niche_apps set listed = false; delete from public.niche_looks; delete from public.niche_apps;"
for who in anon authenticated; do
  refuses "$who still cannot read" "set role $who; select * from public.niche_looks;" "permission denied"
done

echo
if [ "$BAD" = 0 ]; then echo "Every step holds."; else echo "$BAD do not hold."; exit 1; fi
