#!/bin/bash
# build.sh <repo>: compile the repo's widgets and their resources for the rig
set -e
R=$(cd "$(dirname "$0")" && pwd); A=${1:-/home/user/purifyapp}/android/app/src/main
ALL=$R/sdk/android-all-16-robolectric-13921718.jar
cd $R; rm -rf res cls gen; mkdir -p res cls gen
for d in layout drawable drawable-v31 drawable-nodpi font anim values values-v31; do
  [ -d $A/res/$d ] || continue; mkdir -p res/$d
  for f in $A/res/$d/*widget* $A/res/$d/mosaic*; do [ -f "$f" ] && cp "$f" res/$d/; done; done
cat > AndroidManifest.xml <<X
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="net.purifyapp.purify"><uses-sdk android:minSdkVersion="24" android:targetSdkVersion="36"/><application android:label="Purify"/></manifest>
X
dl/aapt2 compile --dir res -o gen/res.zip
mkdir -p assets
rm -rf assets/public; mkdir -p assets/public/saints; P=${1:-/home/user/purifyapp}/public; cp -r $P/today $P/art $P/widget-day-table.json assets/public/; cp -r $P/saints/icons assets/public/saints/
dl/aapt2 link -A assets -I $ALL --manifest AndroidManifest.xml --java gen --auto-add-overlay -o gen/app.apk gen/res.zip
W=$A/java/net/purifyapp/purify
javac -nowarn -d cls -cp "$ALL:lib/*" gen/net/purifyapp/purify/R.java src/net/purifyapp/purify/*.java src/net/purifyapp/purify/widget/*.java $W/DayWidgetProvider.java \
  $(ls $W/widget/*.java | grep -v "WidgetBridgePlugin") 2>&1 | grep -v "Picked up\|^Note" || true
mkdir -p cls/com/android/tools
cat > cls/com/android/tools/test_config.properties <<X
android_resource_apk=$R/gen/app.apk
android_merged_manifest=$R/AndroidManifest.xml
android_merged_assets=$R/assets
android_custom_package=net.purifyapp.purify
X
