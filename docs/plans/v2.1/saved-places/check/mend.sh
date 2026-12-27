#!/usr/bin/env bash
# mend.sh on|off|state   the builder's SQL in, out, or what stands, in this check's made-up database
HERE="$(cd "$(dirname "$0")" && pwd)"; P="runuser -u postgres -- psql -h ${HOUSE_ROOM:-/var/lib/postgresql/saved-places-check} -p ${HOUSE_PORT:-54432} -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 -At"
case "$1" in on) $P -f - < "${MEND:-$HERE/../saved-places.sql}" 2>/dev/null;; off) $P -f - < "$HERE/back.sql" 2>/dev/null;; esac
$P -c "select count(*) || ' triggers, function ' || (select count(*) from pg_proc where proname = 'saved_place_once') from pg_trigger where tgname = 'saved_place_once'"
