#!/usr/bin/env bash
# photo.sh <App.app built for the simulator> <folder for the pictures>: on a Mac, every home screen face photographed by
# the phone's own SwiftUI. The widget's files are built into a small app beside the real one's bundle, whose letters, day
# table and pictures it reads. Nothing is signed for anyone, and nothing leaves the machine.
set -euo pipefail
APP="$(cd "$1" && pwd)"; mkdir -p "$2"; OUT="$(cd "$2" && pwd)"; HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../../../../../../.." && pwd)"
WORK="${RUNNER_TEMP:-$(mktemp -d)}/faces"; LOOK="$WORK/Look.app"; rm -rf "$WORK"; mkdir -p "$LOOK"; ID=net.purifyapp.look
# What the extension itself carries: its letters and the day table.
WIDGETS="$APP/PlugIns/PurifyWidgets.appex"; ls -la "$WIDGETS"
for f in DMSans-Regular.ttf DMSans-SemiBold.ttf widget-day-table.json; do cp "$WIDGETS/$f" "$LOOK/"; done
plutil -extract UIAppFonts json -o - "$WIDGETS/Info.plist"; echo
cd "$ROOT"; node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs "$HERE/photo.mjs" "$LOOK/shots.json"
cat > "$LOOK/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>$ID</string><key>CFBundleExecutable</key><string>Look</string><key>CFBundleName</key><string>Look</string>
<key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>1</string><key>CFBundleVersion</key><string>1</string>
<key>CFBundleSupportedPlatforms</key><array><string>iPhoneSimulator</string></array><key>MinimumOSVersion</key><string>17.0</string>
<key>LSRequiresIPhoneOS</key><true/><key>UIDeviceFamily</key><array><integer>1</integer></array><key>UILaunchScreen</key><dict/>
<key>UIAppFonts</key><array><string>DMSans-Regular.ttf</string><string>DMSans-SemiBold.ttf</string></array>
</dict></plist>
PLIST
W="$ROOT/ios/App/PurifyWidgets"
xcrun swiftc -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" -target "$(uname -m)-apple-ios17.0-simulator" -swift-version 5 -parse-as-library -O -o "$LOOK/Look" \
  "$W"/{HomeViews,WidgetLook,LockViews,WidgetTimeline,WidgetStore,WidgetMoment,WidgetPen,HomeFaces}.swift "$HERE/Photo.swift"
DEVICE="$(xcrun simctl list devices available -j | node -e '
  const all = JSON.parse(require("fs").readFileSync(0, "utf8")).devices;
  const phones = Object.entries(all).filter(([os]) => os.includes("iOS")).sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true }))
    .flatMap(([os, d]) => d.filter((x) => /^iPhone \d+( Pro)?$/.test(x.name)).map((x) => [x.udid, x.name, os.split(".").pop()]));
  const last = phones.pop(); if (!last) process.exit(1);
  console.error(`The phone: ${last[1]}, ${last[2]}`); console.log(last[0]);')"
xcrun simctl boot "$DEVICE" || true; xcrun simctl bootstatus "$DEVICE" -b
xcrun simctl install "$DEVICE" "$LOOK"
# The widget reads the pictures from the app it lies in, two folders up. This app lies in none, so they are put where it looks.
AT="$(dirname "$(dirname "$(xcrun simctl get_app_container "$DEVICE" "$ID" app)")")"; cp -R "$APP/public" "$AT/public"
xcrun simctl launch "$DEVICE" "$ID" > /dev/null; DATA="$(xcrun simctl get_app_container "$DEVICE" "$ID" data)/Documents"
for _ in $(seq 1 120); do [ -f "$DATA/said.txt" ] && break; sleep 2; done
rm -rf "$AT/public"; cp -R "$DATA/." "$OUT/"; cat "$OUT/said.txt" || { echo "::error::The little app said nothing in four minutes."; exit 1; }
if grep -q "NO PICTURE\|MISSING" "$OUT/said.txt"; then echo "::error::A face without its picture, or letters that are not there."; exit 1; fi
