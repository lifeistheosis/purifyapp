#!/usr/bin/env bash
# start.sh [port]   the house as it stood, after a restart of the machine: Postgres, PostgREST and the door. POSTGREST names PostgREST's program.
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOM="${HOUSE_ROOM:-/var/lib/postgresql/house}"; PORT="${HOUSE_PORT:-54332}"; export HOUSE_REST="${HOUSE_REST:-http://127.0.0.1:54333}"; mkdir -p "$HERE/../logs"
CTL="runuser -u postgres -- /usr/lib/postgresql/16/bin/pg_ctl -D $ROOM/data"
$CTL status >/dev/null 2>&1 && echo "Postgres runs already" || $CTL -w -l "$ROOM/log" -o "-c listen_addresses='127.0.0.1' -p $PORT -k $ROOM -c wal_level=logical -c fsync=off" start | tail -1
PGRST_DB_URI="postgres://authenticator@127.0.0.1:$PORT/postgres" PGRST_SERVER_PORT="${HOUSE_REST##*:}" nohup "${POSTGREST:-postgrest}" "$HERE/pgrst.conf" > "$HERE/../logs/postgrest.log" 2>&1 & A=$!
nohup node "$HERE/door.mjs" "${1:-3199}" > "$HERE/../logs/door.log" 2>&1 & B=$!
sleep 2; curl -s -o /dev/null -w "the door answers %{http_code}\n" "http://127.0.0.1:${1:-3199}/auth/v1/health"
echo "to stop them: kill $A $B, and pg_ctl -D $ROOM/data stop as postgres"
