#!/usr/bin/env bash
# setup.sh [keys|apps|all] : what the walks lean on, made anew on this machine. Every key is made up and thrown away with it; none is kept in the repository.
#   ROOM   the checker's room (/home/user/checker)      TREE   a built tree, for its node_modules (/home/user/next)      REPO   the clone
set -euo pipefail; export ROOM=${ROOM:-/home/user/checker} TREE=${TREE:-/home/user/next}; REPO=${REPO:-/home/user/purifyapp}; HERE=$(cd "$(dirname "$0")" && pwd); what=${1:-all}
mkdir -p "$ROOM"/{rig/out,apps/rig,shots,letters}; cp "$HERE"/rig/* "$ROOM/rig/"; cp "$HERE"/apps/* "$ROOM/apps/rig/"
if [ "$what" != apps ]; then cd "$ROOM/rig"
  # Google's, Apple's, the browsers' and Stripe's addresses answer on this machine alone, with a certificate that only the walks' servers trust.
  openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.pem -days 30 -subj "/CN=made-up house" 2>/dev/null
  openssl req -newkey rsa:2048 -nodes -keyout leaf.key -out leaf.csr -subj "/CN=push.made-up.example" 2>/dev/null
  echo "subjectAltName=DNS:push.made-up.example,DNS:fcm.googleapis.com,DNS:oauth2.googleapis.com,DNS:accounts.google.com,DNS:api.push.apple.com,DNS:api.sandbox.push.apple.com,DNS:api.stripe.com,DNS:localhost" > san.txt
  openssl x509 -req -in leaf.csr -CA ca.pem -CAkey ca.key -CAcreateserial -days 30 -extfile san.txt -out leaf.pem 2>/dev/null; openssl verify -CAfile ca.pem leaf.pem
  openssl genrsa -out fcm.key 2048 2>/dev/null; openssl ecparam -name prime256v1 -genkey -noout | openssl pkcs8 -topk8 -nocrypt -out apns.p8
  node -e 'const fs = require("fs"), k = require(process.env.TREE + "/node_modules/web-push").generateVAPIDKeys();
    fs.writeFileSync("vapid.env", `VAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}\nNEXT_PUBLIC_VAPID_KEY=${k.publicKey}\n`);
    fs.writeFileSync("fcm.json", JSON.stringify({ type: "service_account", project_id: "made-up", private_key_id: "1", private_key: fs.readFileSync("fcm.key", "utf8"), client_email: "made-up@made-up.iam.gserviceaccount.com", client_id: "1", token_uri: "https://oauth2.googleapis.com/token" }));'
  echo "keys: made"
fi
if [ "$what" != keys ]; then cd "$ROOM/apps/rig"
  # What the apps in readers' hands run when they fetch a Bible, out of their own commits (data/release/live-apps.json), for r9-phone.mjs and r9-return.mjs.
  openssl req -newkey rsa:2048 -nodes -keyout site.key -out site.csr -subj "/CN=made up site" 2>/dev/null; printf 'subjectAltName=DNS:purifyapp.net,DNS:localhost\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n' > ext
  openssl x509 -req -in site.csr -CA ../../rig/ca.pem -CAkey ../../rig/ca.key -CAcreateserial -out site.pem -days 300 -extfile ext 2>/dev/null; openssl x509 -in site.pem -pubkey -noout | openssl pkey -pubin -outform der | openssl dgst -sha256 -binary | openssl enc -base64 > spki
  for v in 19:${APP19:-6700c2e6570dae62bb5b602a900fff7abfb613d7} 20:${APP20:-39cdaf15cc118d8f35146c1d66a11ca7a6beb930}; do n=${v%%:*}; d=$ROOM/apps/$n; mkdir -p "$d"; git -C "$REPO" archive "${v##*:}" lib data tsconfig.json package.json | tar -x -C "$d"; ln -sfn "$TREE/node_modules" "$d/node_modules"
    printf 'export { downloadBible, readBibleBook, savedBibles, removeBible, bibleDownload, cancelBibleDownload, resetBibleStoreForTests } from "@/lib/bible/downloads/store";\nexport { SITE_URL } from "@/lib/site";\n' > "$d/entry.ts"
    V=$n "$TREE/node_modules/.bin/rolldown" -c rolldown.config.mjs > /dev/null; echo "the app $n: $(wc -c < app-$n.js) letters of code"; done
fi
