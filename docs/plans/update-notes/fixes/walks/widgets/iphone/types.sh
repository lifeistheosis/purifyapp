#!/usr/bin/env bash
# types.sh: reads the iPhone's widgets with Swift's own compiler where there is no Mac. Apple's frameworks are stood in for by stubs/, which says only the names the widgets use.
# SWIFTC names the compiler (swift.org). Two lines are to be expected, both about CTFont and UIFont, which Apple's own compiler takes as one; any other is a mistake.
set -e; H=$(cd "$(dirname "$0")" && pwd); T=$(cd "$H/../../../../../../.." && pwd); O=${RIG:-/home/user/rig}/stubs-built; S=${SWIFTC:-swiftc}; rm -rf "$O"; mkdir -p "$O"; cd "$O"
for m in SwiftUI UIKit CoreText ImageIO WidgetKit; do "$S" -emit-module -swift-version 5 -parse-as-library -module-name $m -I "$O" -o "$O/$m.swiftmodule" "$H/stubs/$m.swift"; done
cd "$T/ios/App/PurifyWidgets"; "$S" -typecheck -swift-version 5 -parse-as-library -I "$O" $(ls *.swift | grep -v "LookIntents\|PurifyWidgets.swift") "$@" 2>&1 | grep "error:" | grep "^[A-Za-z/].*swift:" | sort -u || true
