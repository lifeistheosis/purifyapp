#!/usr/bin/env bash
# Tries the saved-places mend on this machine alone: a throwaway Postgres made from the repository's own migrations, the true PostgREST before it,
# and the sync code of every version in readers' hands, each run from its own commit. No key of ours, no real reader.
#   POSTGREST=<the program> bash run.sh             every trial, about three minutes
#   POSTGREST=<the program> bash run.sh lives ids   some of them        ... run.sh keep   the house up, and left up (stop.sh takes it down)
# The program is in the image postgrest/postgrest (Docker Hub): v12.2.3 and v14.18 were tried. HOUSE_BIN=/usr/lib/postgresql/17/bin takes another Postgres.
# MEND=<a file> tries another SQL in its place, such as bookmarks-alone.sql.
# It wants a cloud chat's machine: root, Postgres 16, and the repository's node_modules.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../../../../.." && pwd)"; HOUSE="$REPO/docs/plans/v2.1/desktop/made-up-house/house"
export HOUSE_ROOM="${HOUSE_ROOM:-/var/lib/postgresql/saved-places-check}" HOUSE_PORT="${HOUSE_PORT:-54432}" DOOR="${DOOR:-http://127.0.0.1:3299}"
BIN="${HOUSE_BIN:-/usr/lib/postgresql/16/bin}"; REST=54433; LOGS="${TMPDIR:-/tmp}/saved-places-check"; mkdir -p "$LOGS"
[ -x "${POSTGREST:-}" ] || { echo "say where PostgREST is: POSTGREST=<the program> bash run.sh"; exit 2; }
bash "$HERE/stop.sh"
# The house's own way up, with the Postgres asked for.
sed "s#BIN=/usr/lib/postgresql/16/bin#BIN=$BIN#; s#^HERE=\"[^;]*;#HERE=\"$HOUSE\";#" "$HOUSE/up.sh" | bash -s "$REPO" || exit 1
PGRST_DB_URI="postgres://authenticator@127.0.0.1:$HOUSE_PORT/postgres" PGRST_SERVER_PORT=$REST PGRST_DB_POOL=20 nohup "$POSTGREST" "$HOUSE/pgrst.conf" > "$LOGS/postgrest.txt" 2>&1 & echo $! > "$LOGS/rest.pid"
HOUSE_REST=http://127.0.0.1:$REST nohup node "$HOUSE/door.mjs" "${DOOR##*:}" > "$LOGS/door.txt" 2>&1 & echo $! > "$LOGS/door.pid"
sleep 3; bad=0; cd "$HERE"; [ "${1:-}" = keep ] && { bash mend.sh on; echo "up: $DOOR"; exit 0; }
if [ $# = 0 ]; then echo "== first, as it is today: the third bookmark is refused"; node first.mjs; set -- first trial ids later corners lives price while racetime; fi
bash mend.sh on; for t in "$@"; do echo; echo "== $t"; node "$t.mjs" || bad=$((bad + 1)); done
bash "$HERE/stop.sh"; echo; [ $bad = 0 ] && echo "EVERY TRIAL RAN THROUGH" || echo "$bad trial(s) said no, or broke off"
