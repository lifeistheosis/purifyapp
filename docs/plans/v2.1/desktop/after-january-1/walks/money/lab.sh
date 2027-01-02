#!/usr/bin/env bash
# lab.sh <name> <tree> <db port>   a database of its own with a clock of its own (faketime), the tree's own migrations, PostgREST and the
#   made-up house's door. Always a new room and free ports: it stops nothing and takes nothing away.
#   db on <port>, PostgREST on <port+1>, door on <port+2>. The clock is the file /var/lib/postgresql/lab-<name>/clock.
set -uo pipefail
NAME=$1; TREE=$2; PORT=$3; BIN=/usr/lib/postgresql/16/bin; ROOM=/var/lib/postgresql/lab-$NAME; HOUSE=/home/user/house/house; OUT=${WORK:-/home/user/checker/money}/out
as() { runuser -u postgres -- "$@"; }
[ -e "$ROOM" ] && { echo "the room $ROOM is taken: give another name"; exit 1; }
for p in $PORT $((PORT+1)) $((PORT+2)); do (exec 3<>/dev/tcp/127.0.0.1/$p) 2>/dev/null && { echo "port $p is taken: give another"; exit 1; }; done
mkdir -p "$ROOM" "$OUT"; chown postgres "$ROOM"
as $BIN/initdb -D $ROOM/data -E UTF8 --locale=C.UTF-8 -A trust >/dev/null || exit 1
python3 -I -c "
import time,datetime
t=datetime.datetime(2026,11,1,tzinfo=datetime.timezone.utc).timestamp()
open('$ROOM/clock','w').write('%+.3f'%(t-time.time()))"
chmod 666 $ROOM/clock; chown postgres $ROOM/clock
runuser -u postgres -- env LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1 FAKETIME_TIMESTAMP_FILE=$ROOM/clock FAKETIME_NO_CACHE=1 FAKETIME_DONT_FAKE_MONOTONIC=1 $BIN/pg_ctl -D $ROOM/data -w -l $ROOM/log -o "-c listen_addresses='127.0.0.1' -p $PORT -k $ROOM -c fsync=off -c max_connections=120" start >/dev/null || { tail -3 $ROOM/log; exit 1; }
P="psql -h $ROOM -p $PORT -U postgres -d postgres -X -q -v ON_ERROR_STOP=1"
as $P -f - < $HOUSE/base.sql || exit 1
bad=0
for f in "$TREE"/supabase/migrations/*.sql; do
  case $f in *start_christmas_week*) continue;; esac
  sed -E 's/^create extension if not exists pg_cron[^;]*;/-- pg_cron: a stand-in/I' "$f" > $ROOM/m.sql
  as $P -1 -c "set search_path = public, extensions" -f $ROOM/m.sql > $ROOM/o 2>&1 || { bad=$((bad+1)); echo "NO $(basename $f): $(grep -m1 ERROR $ROOM/o)"; }
done
as $P -c "grant all on all tables in schema auth to service_role; alter role authenticator with password null;"
sed -E "s/54332/$PORT/; s/^server-port.*/server-port = $((PORT+1))/" $HOUSE/pgrst.conf > $ROOM/rest.conf
nohup /home/user/tools/postgrest/postgrest $ROOM/rest.conf > $OUT/rest-$NAME.log 2>&1 & echo $! > $ROOM/rest.pid
HOUSE_REST=http://127.0.0.1:$((PORT+1)) nohup node $HOUSE/door.mjs $((PORT+2)) > $OUT/door-$NAME.log 2>&1 & echo $! > $ROOM/door.pid
for i in $(seq 1 60); do curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$((PORT+2))/rest/v1/entitlements?limit=1" -H "authorization: Bearer service-drawing" -H "apikey: service-drawing" | grep -q 200 && break; sleep 0.25; done
echo "$NAME: $(as $P -At -c "select now()::timestamp(0)") on the database's clock, migrations refused $bad, door $((PORT+2))"
