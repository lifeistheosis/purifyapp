#!/usr/bin/env bash
# serve.sh <folder> <port> [clock file]   a built tree with the made-up house behind it, the push services' stand-in before it, and no way out
. /home/user/house/env.sh; R=/home/user/checker/rig
unset HTTPS_PROXY https_proxy HTTP_PROXY http_proxy ALL_PROXY all_proxy NODE_USE_ENV_PROXY GLOBAL_AGENT_HTTPS_PROXY
export SUPABASE_SERVICE_ROLE_KEY=service-drawing ADMIN_EMAILS=owner@example.com CRON_SECRET=made-up
export $(cat $R/vapid.env) VAPID_SUBJECT=mailto:nobody@example.com
export FCM_SERVICE_ACCOUNT_JSON="$(cat $R/fcm.json)" APNS_KEY_P8="$(cat $R/apns.p8)" APNS_KEY_ID=ABCDEFGHIJ APNS_TEAM_ID=KLMNOPQRST APNS_BUNDLE_ID=net.purifyapp.purify
export NODE_EXTRA_CA_CERTS=$R/ca.pem NODE_OPTIONS="--max-old-space-size=4096 --import $R/preload.mjs"
[ -n "$3" ] && export CLOCK_FILE="$3"
cd "$1" && exec node node_modules/next/dist/bin/next start -p "$2"
