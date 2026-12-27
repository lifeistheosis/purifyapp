#!/usr/bin/env bash
# A throwaway Supabase for one made-up shop and its made-up readers: Postgres with the repository's own migrations, and PostgREST before it.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; TREE="${1:-${TREE:-/home/user/round-1c}}"; BIN=/usr/lib/postgresql/16/bin; ROOM="${HOUSE_ROOM:-/var/lib/postgresql/house}"; PORT="${HOUSE_PORT:-54332}"
# The room is wiped first, so it must be one of these houses, or not be there yet.
if [ -e "$ROOM" ] && [ ! -f "$ROOM/data/PG_VERSION" ]; then echo "not a house, so not wiped: $ROOM"; exit 1; fi
as() { runuser -u postgres -- "$@"; }
if [ -f "$ROOM/data/postmaster.pid" ]; then as $BIN/pg_ctl -D $ROOM/data -m immediate stop >/dev/null 2>&1; fi
rm -rf "$ROOM"; mkdir -p "$ROOM"; chown postgres "$ROOM"
as $BIN/initdb -D $ROOM/data -E UTF8 --locale=C.UTF-8 -A trust >/dev/null || exit 1
as $BIN/pg_ctl -D $ROOM/data -w -l $ROOM/log -o "-c listen_addresses='127.0.0.1' -p $PORT -k $ROOM -c wal_level=logical -c fsync=off" start >/dev/null || exit 1
P="psql -h $ROOM -p $PORT -U postgres -d postgres -X -q -v ON_ERROR_STOP=1"
as $P -f - < "$HERE/base.sql" || exit 1
bad=0
for f in "$TREE"/supabase/migrations/*.sql; do
  sed -E 's/^create extension if not exists pg_cron[^;]*;/-- pg_cron: a stand-in/I' "$f" > $ROOM/m.sql
  if ! as $P -1 -c "set search_path = public, extensions" -f $ROOM/m.sql > $ROOM/out 2>&1; then bad=$((bad+1)); echo "NO $(basename $f): $(grep -m1 ERROR $ROOM/out)"; fi
done
echo "migrations: $(ls "$TREE"/supabase/migrations/*.sql | wc -l), refused: $bad"
# The house's own two steps: its pictures stand at this site's own addresses, and the door reads the accounts itself.
as $P -c "alter table public.profiles drop constraint if exists profiles_avatar_url_shape, drop constraint if exists profiles_banner_url_format; grant all on all tables in schema auth to service_role; alter role authenticator with password null;" || exit 1
