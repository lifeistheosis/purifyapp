#!/bin/bash
# build.sh: the iPhone's faces as a program of this machine, $RIG/iphone/look. SWIFTC names the Swift compiler (swift.org, for Linux).
H=$(cd "$(dirname "$0")" && pwd); T=$(cd "$H/../../../../../../.." && pwd); R=${RIG:-/home/user/rig}/iphone; mkdir -p "$R"
S=${SWIFTC:-/home/user/swift/swift-6.0.3-RELEASE-ubuntu24.04/usr/bin/swiftc}; W="$T/ios/App/PurifyWidgets"
"$S" -swift-version 5 -parse-as-library -O -o "$R/look" "$W/WidgetStore.swift" "$W/WidgetMoment.swift" "$W/WidgetPen.swift" "$W/HomeFaces.swift" "$H/Look.swift" 2>&1 | grep -E "error|warning: (var|un)" ; test -x "$R/look"
