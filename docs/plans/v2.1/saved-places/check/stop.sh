#!/usr/bin/env bash
# Stops what run.sh and site.sh started, by the process numbers they wrote down. The room stays; the next run wipes it.
LOGS="${TMPDIR:-/tmp}/saved-places-check"; ROOM="${HOUSE_ROOM:-/var/lib/postgresql/saved-places-check}"; BIN="${HOUSE_BIN:-/usr/lib/postgresql/16/bin}"
for f in rest door site-door site; do [ -f "$LOGS/$f.pid" ] && { kill "$(cat "$LOGS/$f.pid")" 2>/dev/null; rm -f "$LOGS/$f.pid"; }; done
[ -f "$ROOM/data/postmaster.pid" ] && runuser -u postgres -- "$BIN/pg_ctl" -D "$ROOM/data" -m fast stop >/dev/null 2>&1
exit 0
