#!/usr/bin/env bash
# The first half of the packed bundle's proof: our router, compiled with Capacitor's own, is asked for every file of
# the bundle, and each answer is compared with the plain bundle, byte for byte. On a Mac.
#   bash scripts/ios-pack-proof/files.sh <plain bundle> <packed bundle>
set -euo pipefail
PLAIN="$(cd "$1" && pwd)"; PACKED="$(cd "$2" && pwd)"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d)"
cd "$WORK"
swiftc -O -parse-as-library -emit-library -static -emit-module -module-name Capacitor \
  -o libCapacitor.a "$ROOT/node_modules/@capacitor/ios/Capacitor/Capacitor/Router.swift"
swiftc -O -I . -L . -lCapacitor -o proof "$ROOT/ios/App/App/PackedRouter.swift" "$ROOT/scripts/ios-pack-proof/main.swift"
# Asked from the root, where an iPhone's app stands too: an empty address is read against this folder, and a temporary
# folder's name ends in a dot and letters, which Capacitor's router takes for a file.
cd / && "$WORK/proof" "$PLAIN" "$PACKED"
