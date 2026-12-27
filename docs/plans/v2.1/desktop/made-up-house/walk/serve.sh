#!/usr/bin/env bash
# serve.sh <folder> <port> [day]   starts a built website with the made-up house behind it
S="$(cd "$(dirname "$0")/.." && pwd)"; . "$S/env.sh"
export SUPABASE_SERVICE_ROLE_KEY=service-drawing ADMIN_EMAILS=owner@example.com CRON_SECRET=made-up
[ -n "${3:-}" ] && export WALK_NOW="$3" NODE_OPTIONS="--import ${TREE:-/home/user/round-1c}/scripts/lib/signed-in-stand-in.mjs"
cd "$1" && exec node node_modules/next/dist/bin/next start -p "$2"
