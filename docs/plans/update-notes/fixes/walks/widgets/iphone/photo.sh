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
PID="$(xcrun simctl launch "$DEVICE" "$ID" | sed 's/.*: //')"; echo "The little app: $PID"; DATA="$(xcrun simctl get_app_container "$DEVICE" "$ID" data)/Documents"
# It is a program of the Mac's own, so it is seen to stop: then the face it stood at, and what it said, are told at once.
for _ in $(seq 1 900); do [ -f "$DATA/said.txt" ] && break; if [[ "$PID" =~ ^[0-9]+$ ]] && ! kill -0 "$PID" 2> /dev/null; then sleep 10; break; fi; sleep 2; done
rm -rf "$AT/public"; cp -R "$DATA/." "$OUT/"
if [ ! -f "$OUT/said.txt" ]; then
  echo "::error::The little app stopped at: $(tail -1 "$OUT/so-far.txt")"
  cp "$HOME"/Library/Logs/DiagnosticReports/Look* "$OUT/" 2> /dev/null || true; grep -h "atal error\|\"termination\"" "$OUT"/Look*.ips 2> /dev/null | head -5 || true; exit 1
fi
rm -f "$OUT/so-far.txt"; cat "$OUT/said.txt"
if grep -q "NO PICTURE\|MISSING" "$OUT/said.txt"; then echo "::error::A face without its picture, or letters that are not there."; exit 1; fi
