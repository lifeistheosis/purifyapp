#!/usr/bin/env bash
# Proves reasons.sql on a throwaway Postgres of its own, on top of the requests' real table: it runs twice, it lets in
# only the server, and a reader who can read their own request cannot read its reason. Nothing outside this machine is
# touched, and the database is gone at the end.
#
#   bash docs/plans/v2.1/leave-reasons/prove.sh        (as root, with postgresql-16 on the machine)
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../../.." && pwd)"
BIN=/usr/lib/postgresql/16/bin
# Postgres refuses to run as root, so its folder stands where its own user can reach it.
ROOM="$(mktemp -d /var/lib/postgresql/reasons-proof.XXXXXX)"
chown postgres "$ROOM"
as() { runuser -u postgres -- "$@"; }
gone() { as "$BIN/pg_ctl" -D "$ROOM/data" -m immediate stop >/dev/null 2>&1; rm -rf "$ROOM"; }
trap gone EXIT

as "$BIN/initdb" -D "$ROOM/data" -E UTF8 --locale=C.UTF-8 -A trust >/dev/null || exit 1
as "$BIN/pg_ctl" -D "$ROOM/data" -w -l "$ROOM/log" -o "-c listen_addresses='' -k $ROOM" start >/dev/null || exit 1

BAD=0
sql() { as psql -h "$ROOM" -d postgres -X -q -A -t -v ON_ERROR_STOP=1 -c "$1" 2>&1; }
file() { as psql -h "$ROOM" -d postgres -X -q -v ON_ERROR_STOP=1 -1 < "$1" 2>&1 | grep -v "NOTICE\|^$"; return "${PIPESTATUS[0]}"; }
say() { if [ "$1" = ok ]; then echo "  ok   $2"; else BAD=$((BAD + 1)); echo "  NO   $2${3:+: $3}"; fi; }
is() { local got; got="$(sql "$2")"; if [ "$got" = "$3" ]; then say ok "$1"; else say no "$1" "$got"; fi; }
takes() { local out; if out="$(sql "$2")"; then say ok "$1"; else say no "$1" "$out"; fi; }
refuses() { local out; if out="$(sql "$2")"; then say no "$1" "it was let in"; elif grep -q "$3" <<<"$out"; then say ok "$1"; else say no "$1" "$out"; fi; }

echo "A database as Supabase makes one, with the requests' own table from its own file"
sql "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
     create schema auth; create table auth.users (id uuid primary key);
     create function auth.uid() returns uuid language sql stable as \$f\$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid \$f\$;
     create table public.shop_orders (id uuid primary key);
     grant usage on schema public, auth to anon, authenticated, service_role;
     alter default privileges in schema public grant all on tables to anon, authenticated, service_role;" >/dev/null
if out="$(file "$ROOT/supabase/migrations/20260707000000_support_tickets.sql")"; then say ok "support_tickets, as it is in production"; else say no "support_tickets" "$out"; exit 1; fi
READER=11111111-1111-4111-8111-111111111111; REPLY=7c41a9e2-0000-4000-8000-000000000001; OTHER=b8130f5a-0000-4000-8000-000000000002
sql "insert into auth.users values ('$READER');
     insert into public.support_tickets (id, user_id, email, subject) values ('$REPLY', '$READER', 'sample@example.com', 'Re: Would you tell us why?'), ('$OTHER', null, 'other@example.com', 'Re: Would you tell us why?');" >/dev/null

echo "It runs twice"
if out="$(file "$HERE/reasons.sql")"; then say ok "the first time"; else say no "the first time" "$out"; exit 1; fi
GIVE="insert into public.leaving_reasons (ticket_id, reason) values"
takes "the server gives a reply its reason" "set role service_role; $GIVE ('$REPLY', 'too-expensive');"
if out="$(file "$HERE/reasons.sql")"; then say ok "the second time, with a row in it"; else say no "the second time" "$out"; fi
is "and the row is as it was" "select count(*) || ' ' || max(reason) from public.leaving_reasons" "1 too-expensive"

echo "The server alone"
for who in anon authenticated; do
  refuses "$who cannot read a reason" "set role $who; select * from public.leaving_reasons;" "permission denied"
  refuses "$who cannot give one" "set role $who; $GIVE ('$OTHER', 'other');" "permission denied"
  is "$who sees nothing even if the right were handed back by mistake" "begin; grant select on public.leaving_reasons to $who; set local role $who; select (select count(*) from public.leaving_reasons);" "0"
done
is "a reader reads their own request" "set role authenticated; set request.jwt.claim.sub = '$READER'; select count(*) from public.support_tickets;" "1"
refuses "and not the reason it was given" "set role authenticated; set request.jwt.claim.sub = '$READER'; select reason from public.leaving_reasons;" "permission denied"

echo "What must hold"
takes "another reason in its place" "set role service_role; $GIVE ('$REPLY', 'missing') on conflict (ticket_id) do update set reason = excluded.reason, chosen_at = excluded.chosen_at;"
is "is one row, the later one" "select count(*) || ' ' || max(reason) from public.leaving_reasons" "1 missing"
refuses "two reasons for one reply" "$GIVE ('$REPLY', 'other');" "duplicate key"
refuses "an empty reason" "$GIVE ('$OTHER', '');" "check constraint"
refuses "a reason for a request that does not exist" "$GIVE ('99999999-0000-4000-8000-000000000009', 'other');" "foreign key"
takes "the server takes it back" "set role service_role; delete from public.leaving_reasons where ticket_id = '$REPLY';"
is "and none is left" "select count(*) from public.leaving_reasons" "0"
sql "$GIVE ('$REPLY', 'other'); delete from public.support_tickets where id = '$REPLY';" >/dev/null
is "a request that is removed takes its reason with it" "select count(*) from public.leaving_reasons" "0"

echo "The way back"
takes "the table out, and the requests stay" "drop table if exists public.leaving_reasons; select 1 / count(*) from public.support_tickets;"

if [ "$BAD" = 0 ]; then echo "Proved."; else echo "$BAD failed."; exit 1; fi
