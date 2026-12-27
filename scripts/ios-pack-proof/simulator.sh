#!/usr/bin/env bash
# The second half of the packed bundle's proof: the app itself, built for Apple's simulator and started. Its web view
# is handed every file, many at a time, and compares each with the plain bundle; then four screens are photographed.
# On a Mac, after files.sh. Nothing here is signed, and nothing leaves the machine.
#   bash scripts/ios-pack-proof/simulator.sh <plain bundle> <folder for the pictures>
set -euo pipefail
PLAIN="$(cd "$1" && pwd)"; mkdir -p "$2"; SHOTS="$(cd "$2" && pwd)"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
APP_ID=net.purifyapp.purify
WORK="${RUNNER_TEMP:-$(mktemp -d)}/simulator"; mkdir -p "$WORK"

DEVICE="$(xcrun simctl list devices available -j | node -e '
  const all = JSON.parse(require("fs").readFileSync(0, "utf8")).devices;
  const phones = Object.entries(all).filter(([os]) => os.includes("iOS")).sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true }))
    .flatMap(([os, d]) => d.filter((x) => /^iPhone \d+( Pro)?$/.test(x.name)).map((x) => [x.udid, x.name, os.split(".").pop()]));
  const last = phones.pop(); if (!last) process.exit(1);
  console.error(`The phone: ${last[1]}, ${last[2]}`); console.log(last[0]);')"
xcrun simctl boot "$DEVICE" || true

xcodebuild -project "$ROOT/ios/App/App.xcodeproj" -scheme App -configuration Release \
  -destination "platform=iOS Simulator,id=$DEVICE" -derivedDataPath "$WORK/build" \
  -clonedSourcePackagesDirPath "$WORK/spm" -packageCachePath "$WORK/spm-cache" \
  CODE_SIGNING_ALLOWED=NO ONLY_ACTIVE_ARCH=YES build > "$WORK/xcodebuild.log" 2>&1 \
  || { grep -E "error:|BUILD FAILED" "$WORK/xcodebuild.log" | head -40; exit 1; }
APP="$WORK/build/Build/Products/Release-iphonesimulator/App.app"
echo "Built for the simulator: $(find "$APP/public" -name '*.br' | wc -l | tr -d ' ') packed texts in the app, $(du -sm "$APP/public" | cut -f1) MB of files."

xcrun simctl bootstatus "$DEVICE" -b
xcrun simctl ui "$DEVICE" appearance dark
xcrun simctl status_bar "$DEVICE" override --time 9:41 --batteryState charged --batteryLevel 100 || true
xcrun simctl install "$DEVICE" "$APP"
LIVE="$(xcrun simctl get_app_container "$DEVICE" "$APP_ID" app)/public"
cp "$LIVE/index.html" "$WORK/index.html"

# Every file of the plain bundle, with its size and a sum the page can work out too. Not the front door and Cordova's
# stub, which Capacitor answers its own way, nor sounds, which are never packed and come without a status to a fetch.
node -e '
  const fs = require("fs"), path = require("path"), [, dir, to] = process.argv;
  const files = fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(dir, f)).isFile());
  const list = files.filter((f) => path.extname(f) && f !== "index.html" && !/cordova|\.(mp3|m4a|aac|wav|mp4|mov)$/.test(f)).map((f) => {
    const b = fs.readFileSync(path.join(dir, f)); let h = 0x811c9dc5;
    for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 0x01000193);
    return ["/" + f.split("/").map(encodeURIComponent).join("/"), b.length, h >>> 0];
  });
  fs.writeFileSync(to, JSON.stringify(list));' "$PLAIN" "$LIVE/proof-files.json"

# $1 where the page goes. The app is closed first, so each is a cold start.
start() {
  xcrun simctl terminate "$DEVICE" "$APP_ID" 2>/dev/null || true
  node -e '
    const fs = require("fs"), [, page, js, to, go] = process.argv;
    const script = fs.readFileSync(js, "utf8").replace("__GO__", () => go);
    fs.writeFileSync(to, fs.readFileSync(page, "utf8").replace(/<head[^>]*>/, (h) => `${h}<script>${script}</script>`));' \
    "$WORK/index.html" "$ROOT/scripts/ios-pack-proof/page.js" "$LIVE/index.html" "$1"
  xcrun simctl launch "$DEVICE" "$APP_ID" > /dev/null
}
photo() {
  xcrun simctl io "$DEVICE" screenshot --type=png "$WORK/$1.png" > /dev/null 2>&1
  sips -s format jpeg -s formatOptions 80 --resampleWidth 780 "$WORK/$1.png" --out "$SHOTS/$1.jpg" > /dev/null
}

start "every file"
SAID=""
DATA="$(xcrun simctl get_app_container "$DEVICE" "$APP_ID" data)"
for _ in $(seq 1 60); do
  sleep 5
  SAID="$(python3 -c '
import os, re, sys
for at, _, names in os.walk(sys.argv[1]):
    for n in names:
        try: b = open(os.path.join(at, n), "rb").read()
        except OSError: continue
        for t in (b.decode("utf-16-le", "ignore"), b[1:].decode("utf-16-le", "ignore"), b.decode("latin-1")):
            m = re.search("PURIFY-PROOF (.*?) END", t, re.S)
            if m: print(m.group(1)); sys.exit()' "$DATA/Library")"
  if [ -n "$SAID" ]; then break; fi
done
photo every-file
echo "${SAID:-The web view said nothing in five minutes: look at every-file.jpg.}"

n=0
while read -r name to; do
  n=$((n + 1))
  start "$to"; sleep 14; photo "$n-$name"
done <<'LIST'
today /
john-1 /bible/john/1
saint /saints/nicholas-the-wonderworker
discover /discover
LIST
ls -la "$SHOTS"
case "$SAID" in *": 0 differ."*) ;; *) echo "::error::The web view did not get every file as it was."; exit 1 ;; esac
