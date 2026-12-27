#!/usr/bin/env bash
# site.sh <a tree with its finished build>   the website before this check's database, for walk.mjs. The build's Supabase address must be http://127.0.0.1:54321.
HERE="$(cd "$(dirname "$0")" && pwd)"; HOUSE="$HERE/../../desktop/made-up-house/house"; LOGS="${TMPDIR:-/tmp}/saved-places-check"
sed -e 's/"service-drawing"/"rehearsal"/g' -e 's/"drawing"/"dummy"/g' "$HOUSE/door.mjs" > "$HOUSE/door-site.mjs"; HOUSE_REST=http://127.0.0.1:54433 nohup node "$HOUSE/door-site.mjs" 54321 > "$LOGS/site-door.txt" 2>&1 & echo $! > "$LOGS/site-door.pid"
cd "$1" && env -u HTTPS_PROXY -u HTTP_PROXY -u https_proxy -u http_proxy NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy SUPABASE_SERVICE_ROLE_KEY=rehearsal NEXT_PUBLIC_SITE_URL=https://purifyapp.net CRON_SECRET=rehearsal nohup node node_modules/next/dist/bin/next start -p 3123 > "$LOGS/site.txt" 2>&1 & echo $! > "$LOGS/site.pid"
sleep 6; rm -f "$HOUSE/door-site.mjs"; echo "up: http://localhost:3123"
